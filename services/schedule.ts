import type { Settings, SleepSession } from './types';

export const DAY_LABELS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

export function pad(n: number) {
  return n.toString().padStart(2, '0');
}

export function parseHM(hm: string): { h: number; m: number } {
  const [h, m] = hm.split(':').map(Number);
  return { h: h || 0, m: m || 0 };
}

export function toHM(h: number, m: number) {
  return `${pad(h)}:${pad(m)}`;
}

export function hmToMinutes(hm: string) {
  const { h, m } = parseHM(hm);
  return h * 60 + m;
}

export function minutesToHM(total: number) {
  const t = ((total % 1440) + 1440) % 1440;
  return toHM(Math.floor(t / 60), t % 60);
}

export function dateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatTime(iso: string | Date) {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDuration(ms: number) {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  return `${Math.floor(totalMin / 60)} h ${pad(totalMin % 60)} min`;
}

/** Diferencia mínima circular entre dos minutos del día (0-720). */
export function circularDiff(a: number, b: number) {
  const d = Math.abs(a - b) % 1440;
  return Math.min(d, 1440 - d);
}

export function minutesOfDay(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}

/** Hora objetivo de acostarse hoy, teniendo en cuenta el ajuste gradual. */
export function effectiveBedtime(s: Settings, now = new Date()): string {
  const g = s.gradual;
  if (!g.enabled || !g.startDate) return s.bedtime;
  const start = new Date(g.startDate + 'T00:00:00');
  const days = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000));
  const steps = Math.floor(days / Math.max(1, g.everyDays));
  const from = hmToMinutes(g.fromBedtime);
  const to = hmToMinutes(s.bedtime);
  // dirección más corta (por ejemplo 01:00 -> 23:00 es adelantar)
  let delta = ((to - from + 720 + 1440) % 1440) - 720;
  const moved = Math.min(Math.abs(delta), steps * g.stepMin);
  return minutesToHM(from + Math.sign(delta) * moved);
}

export function gradualFinished(s: Settings, now = new Date()) {
  return effectiveBedtime(s, now) === s.bedtime;
}

/** Duración objetivo en minutos entre acostarse y levantarse. */
export function targetDurationMin(bedtime: string, wake: string) {
  const diff = hmToMinutes(wake) - hmToMinutes(bedtime);
  return diff > 0 ? diff : diff + 1440;
}

export interface CycleSuggestion {
  cycles: number;
  bedtime: string;
  hours: number;
}

/** A qué hora acostarse para despertar al final de un ciclo de 90 min (+15 min para dormirse). */
export function cycleSuggestions(wake: string): CycleSuggestion[] {
  const w = hmToMinutes(wake);
  return [6, 5, 4].map((c) => ({
    cycles: c,
    bedtime: minutesToHM(w - c * 90 - 15),
    hours: (c * 90) / 60,
  }));
}

export function scoreSession(s: SleepSession, settings: Settings) {
  const start = new Date(s.start);
  const end = new Date(s.end);
  const durMin = (end.getTime() - start.getTime()) / 60000;
  const target = targetDurationMin(settings.bedtime, settings.wake);

  const durRatio = Math.min(durMin / target, 1);
  const overshoot = durMin > target + 90 ? Math.min((durMin - target - 90) / 120, 1) : 0;
  const durationPts = 40 * Math.max(0, durRatio - overshoot * 0.5);

  const bedDev = circularDiff(minutesOfDay(start), hmToMinutes(effectiveBedtime(settings, start)));
  const regularityPts = 40 * Math.max(0, 1 - bedDev / 120);

  let stagePts = 14;
  if (s.stages && s.stages.length) {
    let deep = 0;
    let total = 0;
    for (const st of s.stages) {
      const d = new Date(st.end).getTime() - new Date(st.start).getTime();
      if (st.stage === 'awake' || st.stage === 'out') continue;
      total += d;
      if (st.stage === 'deep' || st.stage === 'rem') deep += d;
    }
    const frac = total > 0 ? deep / total : 0;
    stagePts = 20 * Math.min(frac / 0.35, 1);
  }
  return Math.round(durationPts + regularityPts + stagePts);
}

export interface Streak {
  current: number;
  best: number;
}

/** Noches seguidas con hora de dormir dentro de ±30 min del objetivo. */
export function computeStreak(sessions: SleepSession[], settings: Settings): Streak {
  const byDay = new Map<string, SleepSession>();
  for (const s of sessions) byDay.set(dateKey(new Date(s.end)), s);
  const ok = (s?: SleepSession) =>
    !!s &&
    circularDiff(
      minutesOfDay(new Date(s.start)),
      hmToMinutes(effectiveBedtime(settings, new Date(s.start))),
    ) <= 30;

  let best = 0;
  let run = 0;
  const days = [...byDay.keys()].sort();
  if (days.length) {
    const first = new Date(days[0] + 'T00:00:00');
    const last = new Date(days[days.length - 1] + 'T00:00:00');
    for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
      if (ok(byDay.get(dateKey(d)))) {
        run += 1;
        best = Math.max(best, run);
      } else run = 0;
    }
  }

  let current = 0;
  const d = new Date();
  if (!byDay.has(dateKey(d))) d.setDate(d.getDate() - 1);
  while (ok(byDay.get(dateKey(d)))) {
    current += 1;
    d.setDate(d.getDate() - 1);
  }
  return { current, best };
}

export interface WeeklyReport {
  nights: number;
  avgDurationMin: number;
  avgBedDeviationMin: number;
  avgScore: number;
  bestDay?: string;
}

export function weeklyReport(sessions: SleepSession[], settings: Settings): WeeklyReport {
  const since = Date.now() - 7 * 86400000;
  const recent = sessions.filter((s) => new Date(s.end).getTime() >= since);
  if (!recent.length) return { nights: 0, avgDurationMin: 0, avgBedDeviationMin: 0, avgScore: 0 };
  let dur = 0;
  let dev = 0;
  let score = 0;
  let best: SleepSession = recent[0];
  for (const s of recent) {
    dur += (new Date(s.end).getTime() - new Date(s.start).getTime()) / 60000;
    dev += circularDiff(
      minutesOfDay(new Date(s.start)),
      hmToMinutes(effectiveBedtime(settings, new Date(s.start))),
    );
    score += s.score;
    if (s.score > best.score) best = s;
  }
  const n = recent.length;
  return {
    nights: n,
    avgDurationMin: Math.round(dur / n),
    avgBedDeviationMin: Math.round(dev / n),
    avgScore: Math.round(score / n),
    bestDay: dateKey(new Date(best.end)),
  };
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h >= 6 && h < 13) return 'Buenos días';
  if (h >= 13 && h < 21) return 'Buenas tardes';
  return 'Buenas noches';
}
