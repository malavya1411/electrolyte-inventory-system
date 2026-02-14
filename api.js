const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  return response.json();
};

// Components API
export const componentsAPI = {
  getAll: () =>
    fetch(`${API_BASE}/components`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),

  getById: (id) =>
    fetch(`${API_BASE}/components/${id}`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),

  create: (data) =>
    fetch(`${API_BASE}/components`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  update: (id, data) =>
    fetch(`${API_BASE}/components/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  delete: (id) =>
    fetch(`${API_BASE}/components/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    }).then(handleResponse),

  exportToExcel: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/components/export?token=${token}`, '_blank');
  },

  importFromExcel: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE}/components/import`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    
    return handleResponse(response);
  },
};

// PCBs API
export const pcbsAPI = {
  getAll: () =>
    fetch(`${API_BASE}/pcbs`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),

  create: (data) =>
    fetch(`${API_BASE}/pcbs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// Productions API
export const productionsAPI = {
  getAll: () =>
    fetch(`${API_BASE}/productions`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),

  create: (data) =>
    fetch(`${API_BASE}/productions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// Procurement API
export const procurementAPI = {
  getAll: () =>
    fetch(`${API_BASE}/procurement-triggers`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),

  update: (id, data) =>
    fetch(`${API_BASE}/procurement-triggers/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),
};

// Consumption History API
export const consumptionAPI = {
  getAll: () =>
    fetch(`${API_BASE}/consumption-history`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),
};

// Analytics API
export const analyticsAPI = {
  getSummary: () =>
    fetch(`${API_BASE}/analytics/summary`, {
      headers: getAuthHeaders(),
    }).then(handleResponse),
};
