import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, type Settings, type SleepSession } from './types';
import { scoreSession } from './schedule';

export interface AppState {
  loaded: boolean;
  settings: Settings;
  sessions: SleepSession[];
  factors: Record<string, string[]>; // yyyy-mm-dd -> ids
  routine: Record<string, string[]>; // yyyy-mm-dd -> ids
  favorites: string[]; // ids de sonidos favoritos
  sleepStart: string | null; // ISO si el modo sueño está activo
}

let state: AppState = {
  loaded: false,
  settings: DEFAULT_SETTINGS,
  sessions: [],
  factors: {},
  routine: {},
  favorites: [],
  sleepStart: null,
};

const listeners = new Set<() => void>();
const KEY = 'luna:v1';

function emit() {
  listeners.forEach((l) => l());
}

async function persist() {
  const { loaded, ...rest } = state;
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(rest));
  } catch {
    // sin espacio o sin permisos: la app sigue funcionando en memoria
  }
}

function set(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  emit();
  void persist();
}

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state = {
        ...state,
        ...saved,
        settings: {
          ...DEFAULT_SETTINGS,
          ...saved.settings,
          gradual: { ...DEFAULT_SETTINGS.gradual, ...(saved.settings?.gradual ?? {}) },
        },
      };
    }
  } catch {
    // datos corruptos: se empieza de cero
  }
  state = { ...state, loaded: true };
  emit();
}

export function getState() {
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export function updateSettings(patch: Partial<Settings>) {
  set({ settings: { ...state.settings, ...patch } });
}

export function addSession(input: Omit<SleepSession, 'score' | 'id'> & { id?: string }) {
  const id = input.id ?? `${input.source}-${new Date(input.start).getTime()}`;
  const base = { ...input, id, score: 0 } as SleepSession;
  base.score = scoreSession(base, state.settings);
  const others = state.sessions.filter((s) => s.id !== id);
  const sessions = [...others, base].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
  set({ sessions });
  return base;
}

export function addSessions(list: Omit<SleepSession, 'score'>[]) {
  const map = new Map(state.sessions.map((s) => [s.id, s]));
  for (const item of list) {
    const s = { ...item, score: 0 } as SleepSession;
    s.score = scoreSession(s, state.settings);
    map.set(s.id, s);
  }
  const sessions = [...map.values()].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
  set({ sessions });
}

export function deleteSession(id: string) {
  set({ sessions: state.sessions.filter((s) => s.id !== id) });
}

export function toggleInDay(kind: 'factors' | 'routine', day: string, id: string) {
  const current = state[kind][day] ?? [];
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  set({ [kind]: { ...state[kind], [day]: next } } as Partial<AppState>);
}

export function toggleFavorite(id: string) {
  const favorites = state.favorites.includes(id)
    ? state.favorites.filter((x) => x !== id)
    : [...state.favorites, id];
  set({ favorites });
}

export function setSleepStart(iso: string | null) {
  set({ sleepStart: iso });
}

export function exportCsv(): string {
  const rows = ['inicio,fin,duracion_min,puntuacion,fuente'];
  for (const s of state.sessions) {
    const dur = Math.round((new Date(s.end).getTime() - new Date(s.start).getTime()) / 60000);
    rows.push(`${s.start},${s.end},${dur},${s.score},${s.source}`);
  }
  return rows.join('\n');
}

export async function clearAll() {
  await AsyncStorage.removeItem(KEY);
  state = {
    loaded: true,
    settings: DEFAULT_SETTINGS,
    sessions: [],
    factors: {},
    routine: {},
    favorites: [],
    sleepStart: null,
  };
  emit();
}
