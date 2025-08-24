import { config } from '../config';
import { refreshToken } from './queries/refreshToken';

interface ApiRequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  accessToken?: string;
  body?: unknown;
  params?: URLSearchParams;
}

let onTokenRefresh: ((newToken: string) => void) | null = null;

export const setTokenRefreshCallback = (callback: (newToken: string) => void) => {
  onTokenRefresh = callback;
};

export const apiRequest = async <T>(endpoint: string, options: ApiRequestConfig): Promise<T> => {
  const { method, accessToken, body, params } = options;

  const url = params ? `${config.backendUrl}${endpoint}?${params}` : `${config.backendUrl}${endpoint}`;

  const makeRequest = async (token?: string): Promise<Response> => {
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const requestConfig: RequestInit = {
      method,
      headers,
      credentials: 'include',
    };

    if (body) {
      if (body instanceof FormData) {
        requestConfig.body = body;
      } else {
        requestConfig.body = JSON.stringify(body);
        headers['Content-Type'] = 'application/json';
      }
    }

    return fetch(url, requestConfig);
  };

  let response = await makeRequest(accessToken);

  if (!response.ok && response.status === 401 && endpoint !== '/users/login') {
    try {
      const refreshResponse = await refreshToken();

      if (onTokenRefresh) {
        onTokenRefresh(refreshResponse.accessToken);
      }

      response = await makeRequest(refreshResponse.accessToken);
    } catch (refreshError) {
      throw new Error(`Authentication failed: ${refreshError}`);
    }
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
};
