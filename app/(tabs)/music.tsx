import Slider from '@react-native-community/slider';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Screen } from '../../components/UI';
import { mixer } from '../../services/audio';
import { toggleFavorite, useAppState } from '../../services/storage';
import { SOUNDS } from '../../services/types';
import { colors, fonts, radius } from '../../theme';

export default function Music() {
  const { favorites } = useAppState();
  const [active, setActive] = useState<string[]>(mixer.active());
  const [, bump] = useState(0);

  useEffect(
    () =>
      mixer.subscribe(() => {
        setActive(mixer.active());
        bump((n) => n + 1);
      }),
    [],
  );

  return (
    <Screen title="Sonidos">
      <Text style={[fonts.body, { textAlign: 'center', marginBottom: 16 }]}>
        Compón tu propia melodía mezclando sonidos
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        {SOUNDS.map((s) => {
          const on = active.includes(s.id);
          const fav = favorites.includes(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => void mixer.toggle(s.id)}
              style={{
                width: '30%',
                aspectRatio: 0.82,
                borderRadius: radius.m,
                backgroundColor: on ? colors.accentSoft : 'rgba(43,32,88,0.9)',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Pressable
                onPress={() => toggleFavorite(s.id)}
                hitSlop={8}
                style={{ position: 'absolute', top: 8, right: 10 }}
              >
                <Text style={{ color: fav ? colors.warn : colors.textDim, fontSize: 16 }}>
                  {fav ? '★' : '☆'}
                </Text>
              </Pressable>
              <Text style={{ fontSize: 30 }}>{s.icon}</Text>
              <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {active.length > 0 && (
        <View
          style={{
            marginTop: 24,
            backgroundColor: 'rgba(58,45,110,0.95)',
            borderRadius: radius.m,
            padding: 16,
            gap: 8,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[fonts.body, { fontWeight: '700' }]}>Tu melodía</Text>
            <Pressable onPress={() => mixer.stopAll()}>
              <Text style={{ color: colors.accent }}>⏸ Parar todo</Text>
            </Pressable>
          </View>
          {active.map((id) => {
            const def = SOUNDS.find((x) => x.id === id);
            return (
              <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ width: 90, color: colors.text }}>
                  {def?.icon} {def?.name}
                </Text>
                <Slider
                  style={{ flex: 1, height: 36 }}
                  minimumValue={0.05}
                  maximumValue={1}
                  value={mixer.volumeOf(id)}
                  onValueChange={(v) => mixer.setVolume(id, v)}
                  minimumTrackTintColor={colors.accent}
                  maximumTrackTintColor={colors.cardSoft}
                  thumbTintColor={colors.accent}
                />
              </View>
            );
          })}
        </View>
      )}

      {favorites.length > 0 && (
        <Pressable
          onPress={async () => {
            mixer.stopAll();
            for (const id of favorites) await mixer.add(id, 0.6);
          }}
          style={{ marginTop: 18, alignItems: 'center' }}
        >
          <Text style={{ color: colors.accent }}>★ Reproducir mis favoritos juntos</Text>
        </Pressable>
      )}
    </Screen>
  );
}
