import { api } from './client';

export interface HealthResponse {
  status: string;
  mode: string;
  version: string;
  camera: boolean;
  workspace: boolean;
  kinematics: boolean;
  claude: boolean;
  granite: boolean;
  router: boolean;
}

export interface ModesResponse {
  available: string[];
  active: string | null;
}

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return api<HealthResponse>('/health', { timeoutMs: 5000, signal });
}

export function getModes(signal?: AbortSignal): Promise<ModesResponse> {
  return api<ModesResponse>('/api/modes', { timeoutMs: 5000, signal });
}

export function setMode(name: string): Promise<ModesResponse> {
  return api<ModesResponse>(`/api/mode/${encodeURIComponent(name)}`, { method: 'POST' });
}

export function recalibrate(): Promise<unknown> {
  return api<unknown>('/api/calibrate_all', { method: 'POST', timeoutMs: 30000 });
}
