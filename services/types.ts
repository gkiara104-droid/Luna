export type StageName = 'awake' | 'out' | 'sleeping' | 'light' | 'deep' | 'rem' | 'unknown';

export interface SleepStage {
  stage: StageName;
  start: string;
  end: string;
}

export interface SleepSession {
  id: string;
  start: string; // ISO
  end: string; // ISO
  source: 'manual' | 'app' | 'health_connect';
  stages?: SleepStage[];
  score: number; // 0-100
}

export interface GradualPlan {
  enabled: boolean;
  fromBedtime: string; // HH:MM
  startDate: string; // yyyy-mm-dd
  stepMin: number;
  everyDays: number;
}

export interface Settings {
  bedtime: string; // HH:MM objetivo
  wake: string; // HH:MM objetivo
  alarmOn: boolean;
  alarmDays: boolean[]; // lun..dom
  melody: string; // id de sonido
  softWake: boolean;
  windDownMin: number; // aviso previo
  windDownOn: boolean;
  bedtimeReminderOn: boolean;
  sleepTimerMin: number; // apagado de sonidos
  gradual: GradualPlan;
}

export const DEFAULT_SETTINGS: Settings = {
  bedtime: '23:00',
  wake: '07:00',
  alarmOn: false,
  alarmDays: [true, true, true, true, true, true, true],
  melody: 'rain',
  softWake: true,
  windDownMin: 45,
  windDownOn: true,
  bedtimeReminderOn: true,
  sleepTimerMin: 30,
  gradual: { enabled: false, fromBedtime: '23:00', startDate: '', stepMin: 15, everyDays: 3 },
};

export interface SoundDef {
  id: string;
  name: string;
  icon: string;
}

export const SOUNDS: SoundDef[] = [
  { id: 'rain', name: 'Lluvia', icon: '🌧️' },
  { id: 'storm', name: 'Tormenta', icon: '⛈️' },
  { id: 'snow', name: 'Nieve', icon: '❄️' },
  { id: 'leaves', name: 'Hojas', icon: '🍃' },
  { id: 'drops', name: 'Gotas', icon: '💧' },
  { id: 'wind', name: 'Viento', icon: '🌬️' },
  { id: 'sea', name: 'Mar', icon: '🌊' },
  { id: 'waterfall', name: 'Cascada', icon: '🏞️' },
  { id: 'river', name: 'Río', icon: '🛶' },
];

export const FACTORS = [
  { id: 'coffee', name: 'Café', icon: '☕' },
  { id: 'exercise', name: 'Ejercicio', icon: '🏃' },
  { id: 'screens', name: 'Pantallas tarde', icon: '📱' },
  { id: 'stress', name: 'Estrés', icon: '😣' },
  { id: 'alcohol', name: 'Alcohol', icon: '🍷' },
  { id: 'lateDinner', name: 'Cena tardía', icon: '🍽️' },
  { id: 'nap', name: 'Siesta', icon: '😴' },
  { id: 'reading', name: 'Lectura', icon: '📖' },
];

export const ROUTINE_TASKS = [
  { id: 'phone', name: 'Dejar el móvil lejos de la cama' },
  { id: 'lights', name: 'Luces tenues' },
  { id: 'stretch', name: 'Estirar 5 minutos' },
  { id: 'read', name: 'Leer unas páginas' },
  { id: 'breathe', name: 'Respiración 4-7-8' },
  { id: 'water', name: 'Preparar agua y ropa de mañana' },
];
