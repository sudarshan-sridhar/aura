// Symbion orchestrator contract. One FastAPI laptop orchestrator fronts both
// robots (Noma + Nyx) and the dual-LLM brain (Claude + Gemini). All paths go
// through the shared `api` fetch wrapper, which prepends the configured server
// URL from piStore.

import { api } from './client';

export type RobotId = 'noma' | 'nyx';
export type LlmId = 'claude' | 'gemini' | 'both' | 'compete';
export type ModeId = 'rescue' | 'sign' | 'compete' | 'free';

// ---- /health -------------------------------------------------------------

export interface NomaAgent {
  robot?: string;
  ok?: boolean;
  camera?: boolean;
  battery_mv?: number;
  deviation?: Record<string, number>;
}

export interface RobotHealth {
  reachable: boolean;
  base?: string | null;
  agent?: NomaAgent | null;
}

export interface HealthResponse {
  ok: boolean;
  service?: string;
  mode: string;
  llm: string;
  features: {
    claude?: boolean;
    gemini?: boolean;
    router?: boolean;
    voice?: boolean;
    camera_noma?: boolean;
  };
  robots: {
    noma?: RobotHealth;
    nyx?: RobotHealth;
  };
}

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return api<HealthResponse>('/health', { timeoutMs: 5000, signal });
}

// ---- /api/modes ----------------------------------------------------------

export interface ModesResponse {
  modes: ModeId[];
  active: ModeId | string;
}

// POST returns only the new active value: { ok, mode }.
export interface SetModeResponse {
  ok: boolean;
  mode: string;
}

export function getModes(signal?: AbortSignal): Promise<ModesResponse> {
  return api<ModesResponse>('/api/modes', { timeoutMs: 5000, signal });
}

export function setMode(name: ModeId | string): Promise<SetModeResponse> {
  return api<SetModeResponse>(`/api/mode/${encodeURIComponent(name)}`, { method: 'POST' });
}

// ---- /api/llm ------------------------------------------------------------

export interface LlmResponse {
  llms: LlmId[];
  active: LlmId | string;
}

// POST returns only the new active value: { ok, llm }.
export interface SetLlmResponse {
  ok: boolean;
  llm: string;
}

export function getLlm(signal?: AbortSignal): Promise<LlmResponse> {
  return api<LlmResponse>('/api/llm', { timeoutMs: 5000, signal });
}

export function setLlm(name: LlmId | string): Promise<SetLlmResponse> {
  return api<SetLlmResponse>(`/api/llm/${encodeURIComponent(name)}`, { method: 'POST' });
}

// ---- /api/command --------------------------------------------------------

export interface CommandPlan {
  reasoning?: string;
  robot?: string;
  action?: string;
  params?: Record<string, unknown>;
  speech?: string;
  _provider?: string;
  _model?: string;
}

export interface CommandResult {
  mode?: string;
  plan?: CommandPlan;
  candidates?: CommandPlan[];
}

export interface CommandResponse {
  ok?: boolean;
  received?: string;
  mode?: string;
  llm?: string;
  result?: CommandResult;
}

export function sendCommand(text: string, context?: Record<string, unknown>): Promise<CommandResponse> {
  return api<CommandResponse>('/api/command', {
    method: 'POST',
    body: { text, context: context ?? {} },
    timeoutMs: 45000,
  });
}

// ---- motion / arm / gripper / estop -------------------------------------

function q(robot: RobotId, extra?: Record<string, string>): string {
  const params = new URLSearchParams({ robot, ...(extra ?? {}) });
  return params.toString();
}

export interface DriveBody {
  velocity?: number;
  direction?: number;
  angular_rate?: number;
  duration?: number;
}

export function drive(robot: RobotId, body: DriveBody): Promise<unknown> {
  return api<unknown>(`/api/drive?${q(robot)}`, { method: 'POST', body: { ...body } });
}

export function stop(robot: RobotId): Promise<unknown> {
  return api<unknown>(`/api/stop?${q(robot)}`, { method: 'POST' });
}

export function estop(): Promise<unknown> {
  return api<unknown>('/api/estop', { method: 'POST' });
}

export function armHome(robot: RobotId): Promise<unknown> {
  return api<unknown>(`/api/arm/home?${q(robot)}`, { method: 'POST' });
}

export function arm(robot: RobotId, servos: Record<string, number>, time = 1000): Promise<unknown> {
  return api<unknown>(`/api/arm?${q(robot)}`, { method: 'POST', body: { servos, time } });
}

export function gripper(robot: RobotId, state: 'open' | 'close'): Promise<unknown> {
  return api<unknown>(`/api/gripper?${q(robot)}`, { method: 'POST', body: { state } });
}

// Move the arm tip to an absolute reach (cm) + wrist pitch via inverse
// kinematics. Used by the manual ARM pad to position for a pickup.
export function armIk(
  robot: RobotId, x: number, y: number, z: number, pitch: number, time = 800,
): Promise<unknown> {
  return api<unknown>(`/api/arm/ik?${q(robot)}`, { method: 'POST', body: { x, y, z, pitch, time } });
}

// Current servo pulses { "1": 1500, "3": ... } so per-joint sliders start in sync.
export function getServoState(robot: RobotId): Promise<Record<string, number>> {
  return api<Record<string, number>>(`/api/servo/state?${q(robot)}`, { method: 'GET' });
}

// ---- greeting / voice ----------------------------------------------------

// Friendly wave. Noma waves servo3/4 + gripper; Nyxie waves its front-right
// leg + head + buzzer. The orchestrator picks the right routine per robot.
export function sayHi(robot: RobotId): Promise<unknown> {
  return api<unknown>(`/api/robot/hi?${q(robot)}`, { method: 'POST', timeoutMs: 20000 });
}

// Joy / happy. Noma rocks back and forth on its wheels; Nyxie does a cheerful
// buzzer pattern. The orchestrator picks the right routine per robot.
export function sayHappy(robot: RobotId): Promise<unknown> {
  return api<unknown>(`/api/robot/happy?${q(robot)}`, { method: 'POST', timeoutMs: 20000 });
}

// Speak arbitrary text through the orchestrator (ElevenLabs on the laptop).
export function voiceSay(text: string): Promise<unknown> {
  return api<unknown>('/api/voice/say', { method: 'POST', body: { text }, timeoutMs: 30000 });
}

// ---- vision --------------------------------------------------------------

export function visionDuck(robot: RobotId, method: 'opencv' | 'robotics' = 'opencv'): Promise<unknown> {
  return api<unknown>(`/api/vision/duck?${q(robot, { method })}`, { timeoutMs: 20000 });
}

export function visionSign(robot: RobotId, provider?: string): Promise<unknown> {
  return api<unknown>(`/api/vision/sign?${q(robot, provider ? { provider } : undefined)}`, { timeoutMs: 20000 });
}
