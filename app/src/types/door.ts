export type LockState = 'LOCKED' | 'UNLOCKED';
export type DoorState = 'CLOSED' | 'OPEN';
export type MqttConnectionStatus = 'connected' | 'connecting' | 'disconnected';
export type NavTabId = 'deadbolt' | 'security' | 'visitor' | 'audit';

export type TriggerSource =
  | 'BOOT'
  | 'MANUAL_OVERRIDE'
  | 'APP_REMOTE'
  | 'AUTO_LOCK'
  | 'FORCED_ENTRY'
  | 'DOOR_AJAR'
  | 'DOOR_OPENED'
  | 'DOOR_CLOSED'
  | 'DOORBELL_PRESS'
  | 'APP_SILENCE';

export interface TelemetryPayload {
  lockState: LockState;
  doorState: DoorState;
  alarmActive: boolean;
  alarmSystemEnabled?: boolean;
  triggerSource: TriggerSource | string;
  autoLockEnabled: boolean;
  autoLockDurationSec: number;
  guestModeActive: boolean;
  ajarTimeoutSec?: number;
}

export interface CommandPayload {
  command?: 'LOCK' | 'UNLOCK' | 'SILENCE_ALARM';
  autoLockEnabled?: boolean;
  autoLockDurationSec?: number;
  guestModeActive?: boolean;
  alarmSystemEnabled?: boolean;
  ajarTimeoutSec?: number;
}

export interface DoorLogEntry {
  id: string;
  created_at: string;
  lock_state: LockState;
  door_state: DoorState;
  alarm_active: boolean;
  trigger_source: string;
}
