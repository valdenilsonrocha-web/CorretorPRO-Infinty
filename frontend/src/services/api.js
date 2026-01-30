import { getApiBaseUrl } from '../config/api.config.js';

const API_BASE_URL = `${getApiBaseUrl()}/api`;

export const authService = {
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) throw new Error('Falha ao fazer login');
    return response.json();
  },

  register: async (name, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!response.ok) throw new Error('Falha ao registrar');
    return response.json();
  },

  getCurrentUser: async (token) => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao buscar usuário');
    return response.json();
  }
};

export const clientService = {
  getAll: async (token) => {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao buscar clientes');
    return response.json();
  },

  create: async (token, clientData) => {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(clientData)
    });
    if (!response.ok) throw new Error('Falha ao criar cliente');
    return response.json();
  },

  update: async (token, id, clientData) => {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(clientData)
    });
    if (!response.ok) throw new Error('Falha ao atualizar cliente');
    return response.json();
  },

  delete: async (token, id) => {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao deletar cliente');
    return response.json();
  }
};

export const propertyService = {
  getAll: async (token) => {
    const response = await fetch(`${API_BASE_URL}/properties`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao buscar imóveis');
    return response.json();
  },

  create: async (token, propertyData) => {
    const response = await fetch(`${API_BASE_URL}/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(propertyData)
    });
    if (!response.ok) throw new Error('Falha ao criar imóvel');
    return response.json();
  },

  update: async (token, id, propertyData) => {
    const response = await fetch(`${API_BASE_URL}/properties/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(propertyData)
    });
    if (!response.ok) throw new Error('Falha ao atualizar imóvel');
    return response.json();
  }
};

export const aiService = {
  generateDescription: async (token, propertyId) => {
    const response = await fetch(`${API_BASE_URL}/ai/generate-description/${propertyId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao gerar descrição');
    return response.json();
  },

  calculateLeadScore: async (token, clientId) => {
    const response = await fetch(`${API_BASE_URL}/predictive/lead-score/${clientId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Falha ao calcular score');
    return response.json();
  }
};
