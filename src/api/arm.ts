import { api } from './client';

export type Joint = 'base' | 'shoulder' | 'elbow' | 'wrist';

export interface JointState {
  name: string;
  angle_deg: number;
  pulse_us: number;
}

export interface ArmState {
  mode: 'hardware' | 'simulator';
  joints: Record<Joint, JointState>;
  gripper_ratio: number;
  estopped: boolean;
  last_error: string | null;
}

export interface StateResponse {
  mode: string;
  arm: ArmState;
}

export function getState(): Promise<StateResponse> {
  return api<StateResponse>('/api/state', { timeoutMs: 5000 });
}

export function jog(joint: Joint, angleDeg: number): Promise<StateResponse> {
  return api<StateResponse>('/api/jog', {
    method: 'POST',
    body: { joint, angle_deg: angleDeg },
  });
}

export function home(): Promise<StateResponse> {
  return api<StateResponse>('/api/home', { method: 'POST' });
}

export function gripperOpen(): Promise<StateResponse> {
  return api<StateResponse>('/api/gripper/open', { method: 'POST' });
}

export function gripperClose(): Promise<StateResponse> {
  return api<StateResponse>('/api/gripper/close', { method: 'POST' });
}

export function estop(): Promise<StateResponse> {
  return api<StateResponse>('/api/estop', { method: 'POST' });
}

export function clearEstop(): Promise<StateResponse> {
  return api<StateResponse>('/api/clear_estop', { method: 'POST' });
}
