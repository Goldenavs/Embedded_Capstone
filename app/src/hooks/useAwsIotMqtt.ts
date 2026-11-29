import { useCallback, useState } from 'react';
import type {
  CommandPayload,
  MqttConnectionStatus,
  TelemetryPayload,
} from '../types/door';

const DEFAULT_TELEMETRY: TelemetryPayload = {
  lockState: 'LOCKED',
  doorState: 'CLOSED',
  alarmActive: false,
  triggerSource: 'BOOT',
  autoLockDurationSec: 10,
  guestModeActive: false,
};

export function useAwsIotMqtt() {
  const [connectionStatus] = useState<MqttConnectionStatus>('disconnected');
  const [telemetry, setTelemetry] = useState<TelemetryPayload>(DEFAULT_TELEMETRY);

  const sendCommand = useCallback((payload: CommandPayload) => {
    // Skeleton stub: will publish JSON payload to devices/<YOUR_THING_NAME>/commands
    setTelemetry((prev) => ({
      ...prev,
      ...(payload.command === 'LOCK' ? { lockState: 'LOCKED', triggerSource: 'APP_REMOTE' } : {}),
      ...(payload.command === 'UNLOCK' ? { lockState: 'UNLOCKED', triggerSource: 'APP_REMOTE' } : {}),
      ...(payload.command === 'SILENCE_ALARM' ? { alarmActive: false, triggerSource: 'APP_SILENCE' } : {}),
      ...(payload.autoLockDurationSec !== undefined
        ? { autoLockDurationSec: payload.autoLockDurationSec }
        : {}),
      ...(payload.guestModeActive !== undefined
        ? { guestModeActive: payload.guestModeActive }
        : {}),
      ...(payload.ajarTimeoutSec !== undefined
        ? { ajarTimeoutSec: payload.ajarTimeoutSec }
        : {}),
    }));
  }, []);

  return {
    connectionStatus,
    telemetry,
    sendCommand,
  };
}
