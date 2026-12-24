// The backend paths the website calls (Company Backend session log, Part D).
export const API_PATHS = {
  login: '/api/v1/auth/login',
  refresh: '/api/v1/auth/refresh',
  logout: '/api/v1/auth/logout',
  creditUnions: '/api/v1/credit-unions',
  provisioningJobs: '/api/v1/provisioning-jobs',
  creditUnion: (id: string) => `/api/v1/credit-unions/${id}`,
  devices: (id: string) => `/api/v1/credit-unions/${id}/devices`,
  status: (id: string) => `/api/v1/credit-unions/${id}/status`,
  setupCodes: (id: string) => `/api/v1/credit-unions/${id}/setup-codes`,
  attempts: (jobId: string) => `/api/v1/provisioning-jobs/${jobId}/attempts`,
  deviceStatus: (deviceId: string) => `/api/v1/devices/${deviceId}/status`,
} as const
