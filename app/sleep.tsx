import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Chip, Screen } from '../components/UI';
import { mixer } from '../services/audio';
import { hmToMinutes, pad } from '../services/schedule';
import { addSession, setSleepStart, updateSettings, useAppState } from '../services/storage';
import { SOUNDS } from '../services/types';
import { useNow } from '../services/useNow';
import { colors, fonts } from '../theme';

const TIMERS = [0, 15, 30, 60];

export default function SleepMode() {
  useKeepAwake();
  const router = useRouter();
  const now = useNow(1000);
  const { settings: s, sleepStart } = useAppState();
  const [active, setActive] = useState<string[]>(mixer.active());
  const startedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Al entrar: marca el inicio del sueño y arranca el sonido elegido.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (!sleepStart) setSleepStart(new Date().toISOString());
    if (mixer.active().length === 0) void mixer.add(s.melody, 0.6);
    return mixer.subscribe(() => setActive(mixer.active()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Temporizador de apagado de sonidos (se reinicia al cambiarlo).
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (s.sleepTimerMin > 0) {
      timerRef.current = setTimeout(() => mixer.fadeOutAndStop(30000), s.sleepTimerMin * 60000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [s.sleepTimerMin]);

  // Si llega la hora de la alarma con la app abierta, suena aquí.
  useEffect(() => {
    if (!s.alarmOn) return;
    const dayIdx = (now.getDay() + 6) % 7; // 0 = lunes
    if (!s.alarmDays[dayIdx]) return;
    const target = hmToMinutes(s.wake);
    const cur = now.getHours() * 60 + now.getMinutes();
    if (cur === target && now.getSeconds() < 5) {
      mixer.stopAll();
      router.replace('/ring');
    }
  }, [now, s.alarmOn, s.alarmDays, s.wake, router]);

  function stop() {
    mixer.stopAll();
    const startIso = sleepStart ?? new Date().toISOString();
    const dur = Date.now() - new Date(startIso).getTime();
    // Menos de 30 min: no se guarda como noche
    if (dur >= 30 * 60000) {
      addSession({ start: startIso, end: new Date().toISOString(), source: 'app' });
    }
    setSleepStart(null);
    router.replace('/');
  }

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={[fonts.big, { fontSize: 64 }]}>
          {pad(now.getHours())}:{pad(now.getMinutes())}
        </Text>
        <Text style={[fonts.dim, { marginTop: 6 }]}>
          🔔 {s.alarmOn ? s.wake : 'sin alarma'}
        </Text>

        <Pressable
          onPress={() => (active.length ? mixer.stopAll() : void mixer.add(s.melody, 0.6))}
          style={{
            marginTop: 36,
            width: 150,
            height: 150,
            borderRadius: 75,
            borderWidth: 2,
            borderColor: colors.accentSoft,
            backgroundColor: 'rgba(43,32,88,0.8)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 44, color: colors.accent }}>{active.length ? '⏸' : '▶'}</Text>
        </Pressable>
        <Text style={[fonts.dim, { marginTop: 14 }]}>
          {active.length
            ? active.map((id) => SOUNDS.find((x) => x.id === id)?.name).join(' + ')
            : 'Sonido apagado'}
        </Text>

        <Text style={[fonts.dim, { marginTop: 28, marginBottom: 8 }]}>Apagar sonido en</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {TIMERS.map((m) => (
            <Chip
              key={m}
              label={m === 0 ? 'Nunca' : `${m} min`}
              active={s.sleepTimerMin === m}
              onPress={() => updateSettings({ sleepTimerMin: m })}
            />
          ))}
        </View>

        <View style={{ marginTop: 44 }}>
          <Button kind="ghost" title="Parar sueño" icon="☀️" onPress={stop} />
        </View>
        <Text style={[fonts.dim, { marginTop: 14, textAlign: 'center' }]}>
          Deja Luna abierta con la pantalla bloqueada o atenuada. Te dormiste a las{' '}
          {sleepStart ? `${pad(new Date(sleepStart).getHours())}:${pad(new Date(sleepStart).getMinutes())}` : '--:--'}.
        </Text>
      </View>
    </Screen>
  );
}
