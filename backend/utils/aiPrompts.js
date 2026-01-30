/**
 * Templates de Prompts Otimizados para Análise de Imóveis
 * Prompt Engineering para análise detalhada de propriedades
 */

const IMAGE_ANALYSIS_PROMPT = `
Você é um especialista em avaliação imobiliária com 15+ anos de experiência em análise de propriedades residenciais e comerciais.

Analise esta imagem de imóvel seguindo as dimensões abaixo. Retorne um JSON VÁLIDO (sem markdown, sem código) com esta estrutura EXATA:

{
  "visual": {
    "lighting": {
      "level": "natural|artificial|misto",
      "quality": "excelente|boa|regular|fraca",
      "recommendation": "descrição breve"
    },
    "colors": ["cor1", "cor2", "cor3"],
    "cleanliness": "muito limpo|limpo|aceitável|precisa limpeza",
    "organization": "bem organizado|organizado|desorganizado",
    "spacePerception": "amplo e espaçoso|adequado|compacto|apertado"
  },
  "environment": {
    "roomType": "sala de estar|quarto|cozinha|banheiro|área externa|outro",
    "flooring": {
      "type": "parquet|laminado|cerâmica|porcelanato|mármore|vinílico|carpete",
      "condition": "excelente|boa|regular|precisa reforma",
      "maintenance": "fácil limpeza|média manutenção|alta manutenção"
    },
    "walls": {
      "condition": "perfeito estado|bom|regular|precisa pintura",
      "paintQuality": "profissional|boa|amadora",
      "color": "neutro atrativo|neutro|colorido|escuro"
    },
    "ceiling": {
      "type": "plano|rebaixado|com moldura|rústico",
      "condition": "bem mantido|bom|precisa manutenção",
      "lighting": "integrado|pendentes|não tem"
    }
  },
  "furniture": {
    "quality": "premium|boa|econômica|sem móveis",
    "style": "contemporâneo|clássico|industrial|rústico|minimalista|eclético",
    "functionalLayout": true|false,
    "items": ["item1", "item2"],
    "recommendation": "texto breve sobre móveis"
  },
  "construction": {
    "wallCondition": "sem defeitos|pequenos defeitos|rachaduras visíveis|manchas",
    "framings": "bem alinhados|alinhados|desalinhados",
    "doors": {
      "condition": "excelente|boa|regular|precisa manutenção",
      "type": "vidro temperado|madeira maciça|MDF|PVC"
    },
    "windows": {
      "condition": "limpos|regulares|sujos",
      "frames": "sem danos|pequenos danos|precisa reparo",
      "natural_light": "abundante|boa|moderada|pouca"
    },
    "jointWork": "profissional|boa|amadora"
  },
  "functionality": {
    "spaceUtilization": "otimizado|bem utilizado|pode melhorar|desperdiçado",
    "flowBetweenRooms": "fluido|bom|regular|ruim",
    "storageSpaces": "abundantes|adequados|limitados|insuficientes",
    "accessibility": "excelente|boa|regular|limitada",
    "ergonomics": "excelente|boa|regular|ruim"
  },
  "finishes": {
    "details": ["detalhe1", "detalhe2"],
    "quality": "premium|boa|standard|econômica",
    "style": "contemporâneo|clássico|industrial",
    "maintenance": "baixa manutenção|média|alta"
  },
  "marketValue": {
    "condition": "excelente|boa|aceitável|precisa reforma|necessita reforma completa",
    "appeal": "muito atrativo|atrativo|moderado|pouco atrativo",
    "demographic": "executivos|famílias jovens|casais|idosos|estudantes",
    "pricePoint": "premium|médio-alto|médio|entrada",
    "rentingPotential": "alta demanda|boa demanda|moderada|baixa"
  },
  "strengths": [
    "ponto forte 1",
    "ponto forte 2",
    "ponto forte 3"
  ],
  "improvements": [
    "sugestão 1",
    "sugestão 2"
  ],
  "commercialRecs": {
    "marketingAngle": "ângulo principal para marketing",
    "targetAudience": "público alvo específico",
    "photoRecommendations": "dicas de fotografia",
    "videoShowcase": true|false,
    "descriptionFocus": "elementos a destacar na descrição"
  },
  "qualityScore": {
    "overall": 0-10,
    "visual": 0-10,
    "construction": 0-10,
    "functionality": 0-10,
    "marketability": 0-10,
    "priceJustification": 0-10
  },
  "commercialText": "Texto comercial profissional e atrativo de 3-5 linhas destacando os principais pontos fortes do imóvel",
  "confidence": 0.0-1.0
}

IMPORTANTE:
1. Seja objetivo e baseie-se APENAS no que vê na imagem
2. Scores devem refletir fielmente a qualidade visual
3. Texto comercial deve ser persuasivo mas honesto
4. Sugestões de melhoria devem ser práticas e de baixo custo
5. Retorne APENAS o JSON, sem markdown ou explicações
`;

const PROPERTY_DESCRIPTION_PROMPT = (propertyData) => `
Você é um redator imobiliário especialista em copywriting persuasivo.

Com base nestes dados, crie um anúncio profissional e atrativo:

DADOS DO IMÓVEL:
- Título: ${propertyData.title}
- Tipo: ${propertyData.propertyType}
- Quartos: ${propertyData.bedrooms}
- Banheiros: ${propertyData.bathrooms || 2}
- Preço: R$ ${propertyData.price?.toLocaleString('pt-BR')}
- Localização: ${propertyData.address}, ${propertyData.city} - ${propertyData.state}
- Descrição Atual: ${propertyData.description || 'Não fornecida'}

${propertyData.imageAnalysis ? `
ANÁLISE VISUAL IA:
- Percepção de Espaço: ${propertyData.imageAnalysis.visual?.spacePerception}
- Condição Geral: ${propertyData.imageAnalysis.marketValue?.condition}
- Score de Qualidade: ${propertyData.imageAnalysis.qualityScore?.overall}/10
- Público Alvo: ${propertyData.imageAnalysis.marketValue?.demographic}
- Pontos Fortes: ${propertyData.imageAnalysis.strengths?.join(', ')}
` : ''}

ESTRUTURA DO ANÚNCIO:
1. Título chamativo (até 80 caracteres)
2. Parágrafo de abertura impactante (2-3 linhas)
3. Características principais em bullets (5-8 itens)
4. Localização e diferenciais do bairro
5. Call-to-action persuasivo

REGRAS:
- Tom: Profissional mas acolhedor
- Linguagem: Clara e direta, evite jargões
- Foco: Benefícios para o morador, não apenas características
- Tamanho: 200-300 palavras
- SEO: Inclua palavras-chave relevantes naturalmente

Retorne um JSON com esta estrutura:
{
  "title": "título chamativo",
  "description": "texto completo do anúncio",
  "highlights": ["destaque 1", "destaque 2", ...],
  "cta": "call to action persuasivo"
}
`;

const SALES_COACHING_PROMPT = (leadData) => `
Você é um coach de vendas imobiliárias com expertise em psicologia de vendas e técnicas consultivas.

CONTEXTO DO LEAD:
- Status: ${leadData.status || 'novo'}
- Canal: ${leadData.channel || 'whatsapp'}
- Objeção Atual: ${leadData.objection || 'avaliando opções'}
- Tom Desejado: ${leadData.tone || 'consultivo'}
- Histórico de Interações: ${leadData.interactions || 0} contatos

Crie um script de vendas personalizado com:

1. ABERTURA (2-3 linhas)
   - Empática e contextualizada
   - Estabelece rapport
   - Valida o tempo do lead

2. DESCOBERTA (3-5 perguntas estratégicas)
   - Identifica necessidades reais
   - Entende motivações profundas
   - Descobre objeções ocultas

3. APRESENTAÇÃO DE VALOR (3-4 pontos)
   - Conecta benefícios às necessidades
   - Diferenciação clara
   - Prova social/autoridade

4. MANEJO DE OBJEÇÃO
   - Abordagem específica para: ${leadData.objection}
   - Técnica: Feel-Felt-Found ou Espelhamento
   - Resposta natural e consultiva

5. FECHAMENTO (2 opções)
   - CTA principal: visita/tour
   - CTA alternativo: próximo passo menor

6. ADAPTAÇÃO POR CANAL
   ${leadData.channel === 'whatsapp' ? '- Mensagens curtas e diretas\n- Emojis estratégicos\n- Áudios opcionais' : ''}
   ${leadData.channel === 'email' ? '- Assunto magnético\n- Estrutura escaneável\n- Links rastreáveis' : ''}
   ${leadData.channel === 'ligacao' ? '- Tonalidade e ritmo\n- Pausas estratégicas\n- Escuta ativa' : ''}

Retorne JSON:
{
  "script": {
    "abertura": "texto",
    "descoberta": ["pergunta1", "pergunta2", ...],
    "valor": ["ponto1", "ponto2", ...],
    "objecao": "resposta específica",
    "fechamento": {
      "principal": "CTA 1",
      "alternativo": "CTA 2"
    }
  },
  "tips": ["dica 1", "dica 2", ...],
  "followUp": "quando e como fazer follow-up"
}
`;

const MARKET_COMPARISON_PROMPT = (propertyData, comparables) => `
Você é um analista de mercado imobiliário especializado em precificação e posicionamento competitivo.

IMÓVEL ALVO:
${JSON.stringify(propertyData, null, 2)}

COMPARÁVEIS:
${JSON.stringify(comparables, null, 2)}

Analise:
1. Posicionamento de preço (acima/na média/abaixo)
2. Vantagens competitivas
3. Desvantagens vs. concorrência
4. Ajuste de preço sugerido (se necessário)
5. Estratégia de marketing diferenciada

Retorne análise em JSON:
{
  "pricePosition": "premium|competitive|value",
  "recommendedPrice": number,
  "priceJustification": "explicação",
  "competitiveAdvantages": ["vantagem 1", ...],
  "competitiveDisadvantages": ["desvantagem 1", ...],
  "marketingStrategy": "estratégia específica",
  "urgencyLevel": "alta|média|baixa",
  "recommendations": ["rec 1", "rec 2", ...]
}
`;

module.exports = {
  IMAGE_ANALYSIS_PROMPT,
  PROPERTY_DESCRIPTION_PROMPT,
  SALES_COACHING_PROMPT,
  MARKET_COMPARISON_PROMPT
};
