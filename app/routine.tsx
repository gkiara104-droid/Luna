import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, Screen } from '../components/UI';
import { dateKey } from '../services/schedule';
import { toggleInDay, useAppState } from '../services/storage';
import { ROUTINE_TASKS } from '../services/types';
import { colors, fonts } from '../theme';

export default function Routine() {
  const { routine } = useAppState();
  const today = dateKey(new Date());
  const done = routine[today] ?? [];
  const pct = Math.round((done.length / ROUTINE_TASKS.length) * 100);

  return (
    <Screen title="Rutina nocturna" back>
      <Text style={[fonts.body, { textAlign: 'center', marginBottom: 14 }]}>
        Pequeños gestos antes de dormir. Hoy: {done.length}/{ROUTINE_TASKS.length}
      </Text>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.cardSoft, marginBottom: 18 }}>
        <View style={{ width: `${pct}%`, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
      </View>
      <Card>
        {ROUTINE_TASKS.map((t, i) => {
          const on = done.includes(t.id);
          return (
            <Pressable
              key={t.id}
              onPress={() => toggleInDay('routine', today, t.id)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 16,
                borderBottomWidth: i === ROUTINE_TASKS.length - 1 ? 0 : 0.5,
                borderBottomColor: 'rgba(183,156,232,0.25)',
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  borderWidth: 2,
                  borderColor: colors.accent,
                  backgroundColor: on ? colors.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {on && <Text style={{ color: colors.bgDeep, fontWeight: '800' }}>✓</Text>}
              </View>
              <Text style={[fonts.body, on && { color: colors.textDim, textDecorationLine: 'line-through' }]}>
                {t.name}
              </Text>
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}
