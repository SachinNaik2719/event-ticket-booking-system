import apiClient from './client';

export async function register(name: string, email: string, password: string) {
  const { data } = await apiClient.post('/auth/register', { name, email, password });
  return data;
}

export async function login(email: string, password: string) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data as { token: string };
}
