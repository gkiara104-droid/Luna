import { Platform } from 'react-native';
import {
  SdkAvailabilityStatus,
  SleepStageType,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
} from 'react-native-health-connect';
import type { SleepStage, StageName } from './types';

export type HcStatus = 'unsupported' | 'unavailable' | 'update' | 'ready';

export interface ImportedSession {
  id: string;
  start: string;
  end: string;
  source: 'health_connect';
  stages?: SleepStage[];
}

const STAGE_MAP: Record<number, StageName> = {
  [SleepStageType.UNKNOWN]: 'unknown',
  [SleepStageType.AWAKE]: 'awake',
  [SleepStageType.SLEEPING]: 'sleeping',
  [SleepStageType.OUT_OF_BED]: 'out',
  [SleepStageType.LIGHT]: 'light',
  [SleepStageType.DEEP]: 'deep',
  [SleepStageType.REM]: 'rem',
};

export async function checkStatus(): Promise<HcStatus> {
  if (Platform.OS !== 'android') return 'unsupported';
  try {
    const status = await getSdkStatus();
    if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'ready';
    if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'update';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export async function connect(): Promise<boolean> {
  const ok = await initialize();
  if (!ok) return false;
  const granted = await requestPermission([{ accessType: 'read', recordType: 'SleepSession' }]);
  return granted.some((p) => p.recordType === 'SleepSession');
}

/** Lee las sesiones de sueño de los últimos `days` días (por defecto 30). */
export async function readSleep(days = 30): Promise<ImportedSession[]> {
  const ok = await initialize();
  if (!ok) throw new Error('Health Connect no se pudo iniciar');

  const end = new Date();
  const start = new Date(end.getTime() - days * 86400000);
  const result: ImportedSession[] = [];
  let pageToken: string | undefined;

  do {
    const res = await readRecords('SleepSession', {
      timeRangeFilter: {
        operator: 'between',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
      pageSize: 200,
      pageToken,
    });
    for (const r of res.records) {
      const stages = (r.stages ?? []).map((s) => ({
        stage: STAGE_MAP[s.stage] ?? 'unknown',
        start: s.startTime,
        end: s.endTime,
      }));
      result.push({
        id: `hc-${new Date(r.startTime).getTime()}`,
        start: r.startTime,
        end: r.endTime,
        source: 'health_connect',
        stages: stages.length ? stages : undefined,
      });
    }
    pageToken = res.pageToken;
  } while (pageToken);

  // Descarta siestas muy cortas (menos de 90 min)
  return result.filter(
    (s) => new Date(s.end).getTime() - new Date(s.start).getTime() >= 90 * 60000,
  );
}

export function openSettings() {
  try {
    openHealthConnectSettings();
  } catch {
    // ignorar
  }
}
