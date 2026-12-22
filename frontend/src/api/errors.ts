import { isAxiosError } from 'axios';

export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError(error)) {
    if (error.response?.status === 429) return 'Too many attempts. Please wait a few minutes and try again.';
    const data = error.response?.data;
    if (data && typeof data === 'object') {
      const validation = Object.values(data.errors ?? {}).flat().find(value => typeof value === 'string');
      if (typeof validation === 'string') return validation;
      for (const key of ['email', 'password', 'message', 'error']) {
        // Laravel's generic 500 text tells a visitor nothing useful.
        if (typeof data[key] === 'string' && data[key] !== 'Server Error') return data[key];
      }
    }
  }
  return fallback;
}
