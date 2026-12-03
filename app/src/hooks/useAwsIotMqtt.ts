import { useCallback, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type {
  CommandPayload,
  MqttConnectionStatus,
  TelemetryPayload,
} from '../types/door';

const DEFAULT_TELEMETRY: TelemetryPayload = {
  lockState: 'LOCKED',
  doorState: 'CLOSED',
  alarmActive: false,
  alarmSystemEnabled: true,
  triggerSource: 'BOOT',
  autoLockEnabled: true,
  autoLockDurationSec: 10,
  guestModeActive: false,
};

export function useAwsIotMqtt() {
  const [connectionStatus, setConnectionStatus] =
    useState<MqttConnectionStatus>(
      isSupabaseConfigured ? 'connecting' : 'disconnected',
    );
  const [telemetry, setTelemetry] =
    useState<TelemetryPayload>(DEFAULT_TELEMETRY);
  const [pendingCommand, setPendingCommand] = useState<'LOCK' | 'UNLOCK' | null>(null);
  const [unlockedAt, setUnlockedAt] = useState<number | null>(null);
  const [doorOpenedAt, setDoorOpenedAt] = useState<number | null>(null);
  const [ajarDismissedForOpen, setAjarDismissedForOpen] = useState(false);
  const [visitorPromptActive, setVisitorPromptActive] = useState(false);
  const telemetryRef = useRef(telemetry);
  useEffect(() => {
    telemetryRef.current = telemetry;
  }, [telemetry]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;

    // Fetch latest door_logs row on mount
    client
      .from('door_logs')
      .select('created_at, lock_state, door_state, alarm_active, trigger_source')
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data && data.length > 0) {
          const latest = data[0];
          const ts = new Date(latest.created_at).getTime();
          if (latest.lock_state === 'UNLOCKED') setUnlockedAt(ts);
          if (latest.door_state === 'OPEN') setDoorOpenedAt(ts);
          if (latest.alarm_active) setAjarDismissedForOpen(true);
          if (latest.trigger_source === 'DOORBELL_PRESS') setVisitorPromptActive(true);

          setTelemetry((prev) => ({
            ...prev,
            lockState: latest.lock_state,
            doorState: latest.door_state,
            alarmActive: latest.alarm_active,
            triggerSource: latest.trigger_source,
          }));
        }
      });

    // Restore persisted settings (auto-lock, guest mode, alarm system / ajar timeout)
    client
      .from('door_commands')
      .select('auto_lock_duration_sec, guest_mode_active, ajar_timeout_sec')
      .order('created_at', { ascending: false })
      .limit(25)
      .then(({ data, error }) => {
        if (!active || error || !data) return;

        let autoLockSec: number | undefined;
        let guestMode: boolean | undefined;
        let ajarSec: number | undefined;

        for (const row of data) {
          if (autoLockSec === undefined && row.auto_lock_duration_sec !== null) {
            autoLockSec = row.auto_lock_duration_sec;
          }
          if (guestMode === undefined && row.guest_mode_active !== null) {
            guestMode = row.guest_mode_active;
          }
          if (ajarSec === undefined && row.ajar_timeout_sec !== null) {
            ajarSec = row.ajar_timeout_sec;
          }
        }

        setTelemetry((prev) => ({
          ...prev,
          ...(autoLockSec !== undefined
            ? autoLockSec === 0
              ? { autoLockEnabled: false }
              : { autoLockEnabled: true, autoLockDurationSec: autoLockSec }
            : {}),
          ...(guestMode !== undefined ? { guestModeActive: guestMode } : {}),
          ...(ajarSec !== undefined
            ? ajarSec === 0
              ? { alarmSystemEnabled: false }
              : { alarmSystemEnabled: true, ajarTimeoutSec: ajarSec }
            : {}),
        }));
      });

    // Subscribe to live INSERTs on door_logs via Supabase Realtime
    const channel = client
      .channel('door_logs_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'door_logs' },
        (payload) => {
          const row = payload.new as {
            lock_state?: TelemetryPayload['lockState'];
            door_state?: TelemetryPayload['doorState'];
            alarm_active?: boolean;
            trigger_source?: string;
          };
          const prev = telemetryRef.current;
          const nextLock = row.lock_state ?? prev.lockState;
          const nextDoor = row.door_state ?? prev.doorState;
          const nextAlarm = row.alarm_active ?? prev.alarmActive;

          if (nextLock === 'UNLOCKED' && prev.lockState !== 'UNLOCKED') {
            setUnlockedAt(Date.now());
          } else if (nextLock === 'LOCKED') {
            setUnlockedAt(null);
          }

          if (nextDoor === 'OPEN' && prev.doorState !== 'OPEN') {
            setDoorOpenedAt(Date.now());
            setAjarDismissedForOpen(false);
          } else if (nextDoor === 'CLOSED') {
            setDoorOpenedAt(null);
            setAjarDismissedForOpen(false);
          }

          if (nextAlarm) {
            setAjarDismissedForOpen(true);
          }

          if (row.trigger_source === 'DOORBELL_PRESS') {
            setVisitorPromptActive(true);
          } else if (nextLock === 'UNLOCKED' || nextDoor === 'OPEN') {
            setVisitorPromptActive(false);
          }

          setTelemetry((curr) => ({
            ...curr,
            ...(row.lock_state ? { lockState: row.lock_state } : {}),
            ...(row.door_state ? { doorState: row.door_state } : {}),
            ...(row.alarm_active !== undefined
              ? { alarmActive: row.alarm_active }
              : {}),
            ...(row.trigger_source ? { triggerSource: row.trigger_source } : {}),
          }));
          if (row.lock_state) {
            setPendingCommand(null);
          }
        },
      )
      .subscribe((status) => {
        if (!active) return;
        if (status === 'SUBSCRIBED') setConnectionStatus('connected');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setConnectionStatus('disconnected');
        }
      });

    return () => {
      active = false;
      client.removeChannel(channel);
    };
  }, []);

  const sendCommand = useCallback((payload: CommandPayload) => {
    if (payload.command === 'SILENCE_ALARM') {
      setAjarDismissedForOpen(true);
    }
    if (payload.autoLockEnabled === true || payload.autoLockDurationSec !== undefined) {
      if (telemetryRef.current.lockState === 'UNLOCKED') {
        setUnlockedAt(Date.now());
      }
    }
    if (payload.command === 'LOCK' || payload.command === 'UNLOCK') {
      if (supabase) {
        setPendingCommand(payload.command);
      } else {
        setTelemetry((prev) => ({
          ...prev,
          lockState: payload.command === 'LOCK' ? 'LOCKED' : 'UNLOCKED',
          triggerSource: 'APP_REMOTE',
        }));
      }
    }

    setTelemetry((prev) => ({
      ...prev,
      ...(payload.command === 'SILENCE_ALARM'
        ? { alarmActive: false, triggerSource: 'APP_SILENCE' }
        : {}),
      ...(payload.autoLockEnabled !== undefined
        ? { autoLockEnabled: payload.autoLockEnabled }
        : {}),
      ...(payload.autoLockDurationSec !== undefined
        ? { autoLockDurationSec: payload.autoLockDurationSec }
        : {}),
      ...(payload.guestModeActive !== undefined
        ? { guestModeActive: payload.guestModeActive }
        : {}),
      ...(payload.alarmSystemEnabled !== undefined
        ? {
            alarmSystemEnabled: payload.alarmSystemEnabled,
            ...(payload.alarmSystemEnabled ? {} : { alarmActive: false }),
          }
        : {}),
      ...(payload.ajarTimeoutSec !== undefined
        ? { ajarTimeoutSec: payload.ajarTimeoutSec }
        : {}),
    }));

    if (supabase) {
      const row: Record<string, unknown> = {};
      if (payload.command !== undefined) row.command = payload.command;
      if (payload.autoLockEnabled !== undefined) {
        row.auto_lock_duration_sec = payload.autoLockEnabled
          ? payload.autoLockDurationSec ?? telemetryRef.current.autoLockDurationSec
          : 0;
      } else if (payload.autoLockDurationSec !== undefined) {
        row.auto_lock_duration_sec = payload.autoLockDurationSec;
      }
      if (payload.guestModeActive !== undefined) {
        row.guest_mode_active = payload.guestModeActive;
      }
      if (payload.alarmSystemEnabled !== undefined) {
        row.ajar_timeout_sec = payload.alarmSystemEnabled
          ? payload.ajarTimeoutSec ?? telemetryRef.current.ajarTimeoutSec ?? 30
          : 0;
      } else if (payload.ajarTimeoutSec !== undefined) {
        row.ajar_timeout_sec = payload.ajarTimeoutSec;
      }

      supabase
        .from('door_commands')
        .insert(row)
        .then(({ error }) => {
          if (error) {
            console.warn('door_commands insert failed:', error.message);
          }
        });
    }
  }, []);

  const dismissVisitorPrompt = useCallback(() => {
    setVisitorPromptActive(false);
  }, []);

  return {
    connectionStatus,
    telemetry,
    pendingCommand,
    unlockedAt,
    doorOpenedAt,
    ajarDismissedForOpen,
    visitorPromptActive,
    dismissVisitorPrompt,
    sendCommand,
  };
}
