import axios from 'axios';
import { API_BASE_URL } from '../utils/format';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => {
    const contentType = String(response.headers?.['content-type'] || '');
    if (contentType.includes('text/html') && typeof response.data === 'string') {
      return Promise.reject(
        new Error(
          'Spring Boot backend API is unavailable (received HTML instead of JSON). Start the Java backend or Docker stack.'
        )
      );
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export function ensureArray<T>(data: unknown, resourceName = 'records'): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }
  throw new Error(
    `Unable to load ${resourceName}: backend returned an unexpected response format.`
  );
}

export default api;
