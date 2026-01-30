const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`
});

export const clientService = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      headers: getHeaders()
    });
    return await response.json();
  },

  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      headers: getHeaders()
    });
    return await response.json();
  },

  create: async (clientData) => {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(clientData)
    });
    return await response.json();
  },

  update: async (id, clientData) => {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(clientData)
    });
    return await response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return await response.json();
  }
};
