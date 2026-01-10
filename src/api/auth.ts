import apiClient from './apiClient';

export async function login(email: string, password: string) {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
}

export async function logout() {
  const res = await apiClient.post('/auth/logout');
  return res.data;
}
