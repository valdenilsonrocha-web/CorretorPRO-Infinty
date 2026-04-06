/**
 * backend/integrations/PortalSyncService.js
 *
 * Serviço de sincronização de imóveis com portais ZAP e VivaReal.
 * Demonstra: OCP (Strategy Pattern), retry com backoff e idempotência.
 *
 * Arquivo de script: scripts/sync-portals.js (cron diário)
 */

import Property from '../models/property.js';

// --- Contrato de adaptador de portal (OCP) ---
class IPortalAdapter {
  get name() { return 'unknown'; }
  async publish(property) { throw new Error('Não implementado'); }
  async unpublish(externalId) { throw new Error('Não implementado'); }
  async update(externalId, property) { throw new Error('Não implementado'); }
  formatPayload(property) { throw new Error('Não implementado'); }
}

// --- Adaptador ZAP Imóveis ---
export class ZapAdapter extends IPortalAdapter {
  #baseUrl = 'https://api.zapimoveis.com.br/v1';
  #apiKey;

  constructor(apiKey) {
    super();
    this.#apiKey = apiKey;
  }

  get name() { return 'zap'; }

  async publish(property) {
    const payload = this.formatPayload(property);
    const res = await this.#request('POST', '/listings', payload);
    return res.id; // ID externo do portal
  }

  async unpublish(externalId) {
    await this.#request('DELETE', `/listings/${externalId}`);
  }

  async update(externalId, property) {
    const payload = this.formatPayload(property);
    await this.#request('PUT', `/listings/${externalId}`, payload);
  }

  formatPayload(property) {
    return {
      titulo: property.title,
      descricao: property.description,
      tipo_imovel: this.#mapType(property.type),
      tipo_transacao: property.transaction === 'venda' ? 'VENDA' : 'ALUGUEL',
      preco: property.price,
      area_util: property.area,
      quartos: property.bedrooms,
      banheiros: property.bathrooms,
      vagas_garagem: property.parkingSpots,
      endereco: {
        cidade: property.address?.city,
        bairro: property.address?.neighborhood,
        cep: property.address?.zipCode,
      },
      fotos: (property.photos || []).map((p) => ({ url: p.url })),
      codigo_externo: String(property._id),
    };
  }

  #mapType(type) {
    const map = { apartamento: 'APARTAMENTO', casa: 'CASA', terreno: 'TERRENO', comercial: 'COMERCIAL' };
    return map[type] || 'OUTROS';
  }

  async #request(method, path, body) {
    const res = await fetch(`${this.#baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.#apiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`ZAP API error ${res.status}: ${err}`);
    }
    return res.json().catch(() => null);
  }
}

// --- Adaptador VivaReal (estrutura diferente — extensão sem modificação) ---
export class VivaRealAdapter extends IPortalAdapter {
  #baseUrl = 'https://api.vivareal.com.br/v2';
  #apiKey;

  constructor(apiKey) {
    super();
    this.#apiKey = apiKey;
  }

  get name() { return 'vivareal'; }

  async publish(property) {
    const payload = this.formatPayload(property);
    const res = await fetch(`${this.#baseUrl}/properties`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.#apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return data.listingId;
  }

  async unpublish(externalId) {
    await fetch(`${this.#baseUrl}/properties/${externalId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${this.#apiKey}` },
    });
  }

  async update(externalId, property) {
    await fetch(`${this.#baseUrl}/properties/${externalId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${this.#apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(this.formatPayload(property)),
    });
  }

  formatPayload(property) {
    return {
      title: property.title,
      description: property.description,
      usableArea: property.area,
      totalAreas: [{ area: property.area, unitType: 'SQUARE_METRES' }],
      listingType: property.transaction === 'venda' ? 'USED' : 'RENTAL',
      pricingInfos: [{
        businessType: property.transaction === 'venda' ? 'SALE' : 'RENTAL',
        price: String(property.price),
      }],
      address: {
        city: property.address?.city,
        neighborhood: property.address?.neighborhood,
        zipCode: property.address?.zipCode,
      },
      externalId: String(property._id),
    };
  }
}

// --- Serviço principal de sincronização ---
export class PortalSyncService {
  #adapters = new Map();

  register(adapter) {
    this.#adapters.set(adapter.name, adapter);
  }

  /**
   * Sincroniza todos os imóveis ativos com todos os portais registrados.
   * Chamado pelo cron job diário.
   */
  async syncAll() {
    console.log('🔄 Iniciando sincronização com portais...');
    const properties = await Property.find({ status: 'disponivel' }).lean();
    console.log(`📦 ${properties.length} imóveis a sincronizar`);

    const results = { success: 0, errors: 0 };

    for (const property of properties) {
      for (const [portalName, adapter] of this.#adapters) {
        try {
          await this.#syncProperty(property, portalName, adapter);
          results.success++;
        } catch (err) {
          console.error(`❌ Erro ao sincronizar imóvel ${property._id} no ${portalName}:`, err.message);
          results.errors++;
        }
      }
    }

    console.log(`✅ Sincronização concluída: ${results.success} sucesso, ${results.errors} erros`);
    return results;
  }

  async #syncProperty(property, portalName, adapter) {
    const externalId = property.portalIds?.[portalName];

    if (externalId) {
      // Já está publicado — atualizar
      await this.#withRetry(() => adapter.update(externalId, property), 3);
    } else {
      // Publicar pela primeira vez
      const newExternalId = await this.#withRetry(() => adapter.publish(property), 3);
      await Property.findByIdAndUpdate(property._id, {
        [`portalIds.${portalName}`]: newExternalId,
        [`publishedAt.${portalName}`]: new Date(),
      });
    }
  }

  async #withRetry(fn, maxAttempts) {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 1000 * attempt)); // backoff exponencial
        }
      }
    }
    throw lastError;
  }
}

// --- Factory: cria serviço com adaptadores configurados ---
export function createPortalSyncService() {
  const service = new PortalSyncService();

  if (process.env.ZAP_API_KEY) {
    service.register(new ZapAdapter(process.env.ZAP_API_KEY));
  }
  if (process.env.VIVAREAL_API_KEY) {
    service.register(new VivaRealAdapter(process.env.VIVAREAL_API_KEY));
  }

  return service;
}
