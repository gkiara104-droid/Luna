import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { Button, Screen } from '../components/UI';
import { colors, fonts } from '../theme';

type Phase = 'inhala' | 'sostén' | 'exhala';
const PHASES: { name: Phase; seconds: number; text: string }[] = [
  { name: 'inhala', seconds: 4, text: 'Inhala por la nariz' },
  { name: 'sostén', seconds: 7, text: 'Sostén el aire' },
  { name: 'exhala', seconds: 8, text: 'Exhala despacio por la boca' },
];
const CYCLES = 4;

export default function Breathing() {
  const scale = useRef(new Animated.Value(0.55)).current;
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const p = PHASES[phase];
    setLeft(p.seconds);
    void Haptics.selectionAsync();
    const target = p.name === 'inhala' ? 1 : p.name === 'exhala' ? 0.55 : 1;
    Animated.timing(scale, {
      toValue: target,
      duration: p.name === 'sostén' ? 0 : p.seconds * 1000,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();

    const tick = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    const next = setTimeout(() => {
      if (phase === PHASES.length - 1) {
        if (cycle >= CYCLES) {
          setRunning(false);
          setDone(true);
          setPhase(0);
          return;
        }
        setCycle((c) => c + 1);
        setPhase(0);
      } else {
        setPhase(phase + 1);
      }
    }, p.seconds * 1000);
    return () => {
      clearInterval(tick);
      clearTimeout(next);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, cycle]);

  function start() {
    setDone(false);
    setCycle(1);
    setPhase(0);
    scale.setValue(0.55);
    setRunning(true);
  }

  return (
    <Screen title="Respiración 4-7-8" back>
      <View style={{ alignItems: 'center', marginTop: 20 }}>
        <View style={{ width: 280, height: 280, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={{
              width: 260,
              height: 260,
              borderRadius: 130,
              backgroundColor: colors.accentSoft,
              opacity: 0.85,
              transform: [{ scale }],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <Text style={{ fontSize: 48 }}>🌙</Text>
            {running && <Text style={[fonts.big, { fontSize: 44 }]}>{left}</Text>}
          </View>
        </View>

        <Text style={[fonts.title, { marginTop: 18, textAlign: 'center' }]}>
          {running ? PHASES[phase].text : done ? 'Muy bien. Respira con calma.' : 'Cuatro rondas para soltar la tensión'}
        </Text>
        {running && (
          <Text style={[fonts.dim, { marginTop: 6 }]}>
            Ronda {cycle} de {CYCLES}
          </Text>
        )}

        <View style={{ marginTop: 32 }}>
          {running ? (
            <Button kind="ghost" title="Parar" onPress={() => setRunning(false)} />
          ) : (
            <Button title={done ? 'Repetir' : 'Empezar'} onPress={start} />
          )}
        </View>
        <Text style={[fonts.dim, { marginTop: 22, textAlign: 'center' }]}>
          Inhala 4 s · sostén 7 s · exhala 8 s. Si te mareas, para y respira normal.
        </Text>
      </View>
    </Screen>
  );
}
