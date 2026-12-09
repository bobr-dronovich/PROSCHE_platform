// API клиент для взаимодействия с backend REST API
const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('proshche_token');
export const setAuthToken = (token) => localStorage.setItem('proshche_token', token);

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('proshche_token');
  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || 'Ошибка выполнения запроса');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
};
