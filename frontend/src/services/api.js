import { useAuth } from '../context/AuthContext';

const API_BASE = '/api';

export async function apiRequest(path, { method = 'GET', body, token }) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || 'Request failed');
  }

  return res.json();
}

// Hook pratique pour les composants
export function useApi() {
  const { token } = useAuth();

  return {
    get: (path) => apiRequest(path, { method: 'GET', token }),
    post: (path, body) => apiRequest(path, { method: 'POST', body, token }),
  };
}
