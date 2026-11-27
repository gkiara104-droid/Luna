import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Chip, Screen, SectionTitle } from '../../components/UI';
import { dateKey } from '../../services/schedule';
import { toggleInDay, useAppState } from '../../services/storage';
import { FACTORS } from '../../services/types';
import { colors, fonts } from '../../theme';

export default function Factors() {
  const router = useRouter();
  const { factors, sessions } = useAppState();
  const today = dateKey(new Date());
  const todays = factors[today] ?? [];

  // Efecto de cada factor: media de puntuación en noches posteriores a días con el factor vs. sin él.
  const effects = useMemo(() => {
    const rows: { id: string; name: string; icon: string; diff: number; n: number }[] = [];
    for (const f of FACTORS) {
      const withF: number[] = [];
      const without: number[] = [];
      for (const s of sessions) {
        // el factor se anota el día en que te acuestas
        const day = dateKey(new Date(s.start));
        const list = factors[day];
        if (!list) continue; // sin anotación ese día: no cuenta
        (list.includes(f.id) ? withF : without).push(s.score);
      }
      if (withF.length >= 3 && without.length >= 3) {
        const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
        rows.push({ ...f, diff: (avg(withF) - avg(without)) / 10, n: withF.length });
      }
    }
    return rows.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
  }, [factors, sessions]);

  return (
    <Screen title="Hábitos">
      <Text style={[fonts.body, { textAlign: 'center', marginBottom: 14 }]}>
        ¿Qué ha pasado hoy? Anótalo y verás cómo afecta a tu sueño.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {FACTORS.map((f) => (
          <Chip
            key={f.id}
            label={`${f.icon} ${f.name}`}
            active={todays.includes(f.id)}
            onPress={() => toggleInDay('factors', today, f.id)}
          />
        ))}
      </View>

      <SectionTitle>Qué te afecta</SectionTitle>
      <Card style={{ paddingVertical: 12 }}>
        {effects.length === 0 ? (
          <Text style={[fonts.dim, { paddingVertical: 8 }]}>
            Hacen falta al menos 3 noches con y 3 sin un factor para calcular su efecto. Sigue anotando.
          </Text>
        ) : (
          effects.map((e) => (
            <View key={e.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
              <Text style={fonts.body}>
                {e.icon} {e.name}
              </Text>
              <Text style={{ color: e.diff >= 0 ? colors.good : colors.bad, fontWeight: '600' }}>
                {e.diff >= 0 ? '+' : ''}
                {e.diff.toFixed(1)} pts
              </Text>
            </View>
          ))
        )}
      </Card>
      {effects.length > 0 && (
        <Text style={[fonts.dim, { marginTop: 8 }]}>
          Puntos sobre 10 de diferencia en tu puntuación de sueño. Es una correlación, no una prueba de causa.
        </Text>
      )}

      <SectionTitle>Antes de dormir</SectionTitle>
      <View style={{ gap: 10 }}>
        <Button kind="ghost" icon="✅" title="Rutina nocturna" onPress={() => router.push('/routine')} />
        <Button kind="ghost" icon="🫧" title="Respiración 4-7-8" onPress={() => router.push('/breathing')} />
      </View>
    </Screen>
  );
}
