import apiClient from './apiClient';

export const authAPI = {
  login: (email: string, password: string) => {
    // Some backends expect username/password in body and Basic Auth header.
    // Use `email` as `username` per request and send Basic <base64(username:password)> in headers.
    // `btoa` is available in the browser environment; fall back to Buffer for Node if needed.
    const creds = `${email}:${password}`;
    const basic = typeof window !== 'undefined' && typeof window.btoa === 'function'
      ? window.btoa(creds)
      : Buffer.from(creds).toString('base64');

    return apiClient.post(
      '/UserLogin/login',
      { username: email, password },
      { headers: { Authorization: `Basic ${basic}` } }
    );
  },
};

export const tenantAPI = {
  getTenants: () => apiClient.get('/admin/tenants'),
  getTenant: (id: string) => apiClient.get(`/admin/tenants/${id}`),
  createTenant: (data: any) => apiClient.post('/admin/tenants', data),
  updateTenant: (id: string, data: any) => apiClient.put(`/admin/tenants/${id}`, data),
  deleteTenant: (id: string) => apiClient.delete(`/admin/tenants/${id}`),
};

export const featureAPI = {
  getFeatures: (tenantId: string) => apiClient.get(`/admin/tenants/${tenantId}/features`),
  updateFeatures: (tenantId: string, data: any) => 
    apiClient.post(`/admin/tenants/${tenantId}/features`, data),
};

export const policyAPI = {
  getPolicy: (tenantId: string, decisionType: string) =>
    apiClient.get(`/admin/tenants/${tenantId}/policies/${decisionType}`),
  updatePolicy: (tenantId: string, decisionType: string, data: any) =>
    apiClient.put(`/admin/tenants/${tenantId}/policies/${decisionType}`, data),
};

export const auditAPI = {
  getAuditLogs: (params: { tenantId?: string; decisionType?: string }) =>
    apiClient.get('/admin/audit', { params }),
};