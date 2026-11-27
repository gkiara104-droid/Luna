import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Planet } from '../../components/Planet';
import { Button, Card, Screen } from '../../components/UI';
import {
  computeStreak,
  effectiveBedtime,
  greeting,
  hmToMinutes,
  pad,
} from '../../services/schedule';
import { useAppState } from '../../services/storage';
import { useNow } from '../../services/useNow';
import { colors, fonts } from '../../theme';

export default function Home() {
  const router = useRouter();
  const now = useNow(1000);
  const { settings, sessions } = useAppState();
  const streak = computeStreak(sessions, settings);
  const bed = effectiveBedtime(settings, now);

  const minsNow = now.getHours() * 60 + now.getMinutes();
  let toBed = hmToMinutes(bed) - minsNow;
  if (toBed < -240) toBed += 1440; // pasada la hora hace mucho: cuenta para mañana
  const late = toBed < 0;
  const hint = late
    ? `Llevas ${Math.abs(toBed)} min de retraso sobre tu hora (${bed}). ¡Aún estás a tiempo!`
    : toBed <= settings.windDownMin
      ? `Quedan ${toBed} min para dormir (${bed}). Es momento de desconectar.`
      : `Tu hora de dormir es a las ${bed}.`;

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: 10 }}>
        <Text style={[fonts.title, { fontSize: 20 }]}>{greeting(now)}, soñador</Text>
        <Text style={[fonts.big, { marginTop: 8 }]}>
          {pad(now.getHours())}:{pad(now.getMinutes())}
        </Text>
        <Pressable
          onPress={() => router.push('/alarm')}
          style={{
            marginTop: 8,
            backgroundColor: 'rgba(58,45,110,0.9)',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 999,
          }}
        >
          <Text style={{ color: colors.textDim, fontSize: 13 }}>
            🔔 {settings.alarmOn ? settings.wake : 'sin alarma'}
          </Text>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Planet width={300} flowers={streak.current} />
      </View>

      <Text style={[fonts.dim, { textAlign: 'center', marginTop: 4 }]}>{hint}</Text>

      <View style={{ marginTop: 18, alignItems: 'center' }}>
        <Button title="Empezar sueño" icon="▶" onPress={() => router.push('/sleep')} />
      </View>

      <Card style={{ marginTop: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10 }}>
          <Stat label="Racha" value={`${streak.current} 🔥`} />
          <Stat label="Mejor racha" value={`${streak.best}`} />
          <Stat label="Noches" value={`${sessions.length}`} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
        <Button kind="ghost" title="Despertador" icon="⏰" onPress={() => router.push('/alarm')} />
        <Button kind="ghost" title="Rutina" icon="✅" onPress={() => router.push('/routine')} />
        <Button kind="ghost" title="Respirar" icon="🫧" onPress={() => router.push('/breathing')} />
        <Button kind="ghost" title="Ajustes" icon="⚙️" onPress={() => router.push('/settings')} />
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '600' }}>{value}</Text>
      <Text style={fonts.dim}>{label}</Text>
    </View>
  );
}
