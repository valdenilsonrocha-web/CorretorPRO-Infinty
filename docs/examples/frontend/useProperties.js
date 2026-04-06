/**
 * frontend/src/hooks/useProperties.js
 *
 * Hook customizado para gestão de imóveis.
 * Segue SRP: apenas lógica de dados de imóveis.
 * Integra com API e cache local para melhor UX.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { apiCache } from '../utils/performance';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

/**
 * @typedef {Object} PropertyFilters
 * @property {string} [type] - Tipo do imóvel
 * @property {string} [transaction] - 'venda' | 'locacao'
 * @property {number} [minPrice]
 * @property {number} [maxPrice]
 * @property {number} [minArea]
 * @property {string} [city]
 * @property {string} [neighborhood]
 * @property {number} [bedrooms]
 */

/**
 * Hook para listagem e gerenciamento de imóveis.
 * @param {PropertyFilters} [initialFilters={}]
 */
export function useProperties(initialFilters = {}) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(initialFilters);
  const abortRef = useRef(null);

  const fetchProperties = useCallback(
    async (currentFilters = filters, currentPage = page) => {
      // Cancelar request anterior
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      const cacheKey = `properties:${JSON.stringify(currentFilters)}:page${currentPage}`;
      const cached = apiCache.get(cacheKey);
      if (cached) {
        setProperties(cached.data);
        setTotal(cached.total);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          ...currentFilters,
          page: currentPage,
          limit: 20,
        });

        const token = localStorage.getItem('accessToken');
        const res = await fetch(`${API_BASE}/api/properties?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: abortRef.current.signal,
        });

        if (!res.ok) throw new Error(`Erro ${res.status}: ${res.statusText}`);

        const json = await res.json();
        setProperties(json.data || json.properties || json);
        setTotal(json.total || 0);

        apiCache.set(cacheKey, json, CACHE_TTL);
      } catch (err) {
        if (err.name === 'AbortError') return; // requisição cancelada — ignorar
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [filters, page],
  );

  useEffect(() => {
    fetchProperties();
    return () => abortRef.current?.abort();
  }, [fetchProperties]);

  const applyFilters = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  const deleteProperty = useCallback(async (propertyId) => {
    const token = localStorage.getItem('accessToken');
    await fetch(`${API_BASE}/api/properties/${propertyId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    // Invalidar cache e recarregar
    apiCache.clear();
    fetchProperties();
  }, [fetchProperties]);

  return {
    properties,
    loading,
    error,
    total,
    page,
    filters,
    setPage,
    applyFilters,
    resetFilters,
    deleteProperty,
    refetch: fetchProperties,
  };
}

/**
 * Hook para detalhes de um único imóvel.
 * @param {string} propertyId
 */
export function useProperty(propertyId) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!propertyId) return;

    const cacheKey = `property:${propertyId}`;
    const cached = apiCache.get(cacheKey);
    if (cached) {
      setProperty(cached);
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('accessToken');
    setLoading(true);

    fetch(`${API_BASE}/api/properties/${propertyId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`Imóvel não encontrado (${r.status})`);
        return r.json();
      })
      .then((data) => {
        setProperty(data);
        apiCache.set(cacheKey, data, CACHE_TTL);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propertyId]);

  return { property, loading, error };
}
