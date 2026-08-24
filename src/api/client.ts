const isLocalEnv = window.location.hostname.includes('localhost') || window.location.hostname === '127.0.0.1';
const BASE_URL = import.meta.env.VITE_API_URL || (isLocalEnv 
  ? 'http://localhost:3000/api' 
  : 'https://api.addsubtitles.info/api');

export const apiClient = {
  async fetch(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'API Request Failed');
    }

    return response.json();
  }
};
