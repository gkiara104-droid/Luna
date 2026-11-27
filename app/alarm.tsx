import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, Chip, Row, Screen, SectionTitle, SwitchRow, TimeField } from '../components/UI';
import { Alert } from 'react-native';
import {
  cycleSuggestions,
  DAY_LABELS,
  dateKey,
  effectiveBedtime,
  gradualFinished,
} from '../services/schedule';
import { updateSettings, useAppState } from '../services/storage';
import { SOUNDS } from '../services/types';
import { colors, fonts } from '../theme';

export default function AlarmScreen() {
  const router = useRouter();
  const { settings: s } = useAppState();
  const cycles = cycleSuggestions(s.wake);
  const today = effectiveBedtime(s);
  const [newBed, setNewBed] = useState(s.bedtime);

  function startGradual() {
    if (newBed === today) {
      Alert.alert('Elige otra hora', 'La nueva hora objetivo tiene que ser distinta de la actual.');
      return;
    }
    // Parte de la hora que tienes hoy y se acerca a la nueva en pasos
    updateSettings({
      bedtime: newBed,
      gradual: { ...s.gradual, enabled: true, fromBedtime: today, startDate: dateKey(new Date()) },
    });
  }

  return (
    <Screen title="Despertador" back>
      <Card>
        <SwitchRow label="Activar alarma" value={s.alarmOn} onChange={(v) => updateSettings({ alarmOn: v })} />
        <Row label="Hora de despertar">
          <TimeField value={s.wake} onChange={(wake) => updateSettings({ wake })} />
        </Row>
        <Row label="Melodía" value={SOUNDS.find((x) => x.id === s.melody)?.name} last />
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {SOUNDS.map((x) => (
          <Chip
            key={x.id}
            label={`${x.icon} ${x.name}`}
            active={s.melody === x.id}
            onPress={() => updateSettings({ melody: x.id })}
          />
        ))}
      </View>

      <SectionTitle>Días</SectionTitle>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {DAY_LABELS.map((d, i) => (
          <Pressable
            key={d}
            onPress={() => {
              const alarmDays = [...s.alarmDays];
              alarmDays[i] = !alarmDays[i];
              updateSettings({ alarmDays });
            }}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: s.alarmDays[i] ? colors.accent : 'rgba(58,45,110,0.9)',
            }}
          >
            <Text style={{ color: s.alarmDays[i] ? colors.bgDeep : colors.textDim, fontSize: 12, fontWeight: '600' }}>
              {d}
            </Text>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: 16 }}>
        <SwitchRow
          label="Despertar suave (volumen sube poco a poco)"
          value={s.softWake}
          onChange={(v) => updateSettings({ softWake: v })}
          last
        />
      </Card>
      <Text style={[fonts.dim, { marginTop: 8 }]}>
        La alarma te avisa con una notificación a tu hora. Si Luna está abierta en "Modo sueño", suena la
        melodía elegida con subida gradual. Para máxima fiabilidad, deja también una alarma del reloj del móvil
        de respaldo.
      </Text>

      <SectionTitle>Tu hora de dormir</SectionTitle>
      <Card>
        <Row label="Hora objetivo de acostarte">
          <TimeField value={s.bedtime} onChange={(bedtime) => updateSettings({ bedtime, gradual: { ...s.gradual, enabled: false } })} />
        </Row>
        <SwitchRow label="Aviso para desconectar" value={s.windDownOn} onChange={(v) => updateSettings({ windDownOn: v })} />
        <Row label="Minutos de antelación" value={`${s.windDownMin} min`} onPress={() => updateSettings({ windDownMin: s.windDownMin >= 90 ? 15 : s.windDownMin + 15 })} />
        <SwitchRow label="Aviso a la hora de dormir" value={s.bedtimeReminderOn} onChange={(v) => updateSettings({ bedtimeReminderOn: v })} last />
      </Card>

      <SectionTitle>Cambiar de horario poco a poco</SectionTitle>
      <Card style={{ paddingVertical: 12 }}>
        {s.gradual.enabled && !gradualFinished(s) ? (
          <>
            <Text style={fonts.body}>
              Hoy te toca acostarte a las {today}. Objetivo final: {s.bedtime} (de {s.gradual.fromBedtime}, {s.gradual.stepMin} min cada {s.gradual.everyDays} días).
            </Text>
            <View style={{ marginTop: 10 }}>
              <Button kind="ghost" title="Cancelar ajuste gradual" onPress={() => updateSettings({ bedtime: today, gradual: { ...s.gradual, enabled: false } })} />
            </View>
          </>
        ) : (
          <>
            <Text style={fonts.dim}>
              Luna mueve tu hora de dormir {s.gradual.stepMin} min cada {s.gradual.everyDays} días hasta llegar a la nueva.
            </Text>
            <Row label="Nueva hora objetivo" last>
              <TimeField value={newBed} onChange={setNewBed} />
            </Row>
            <View style={{ marginTop: 4 }}>
              <Button kind="ghost" title="Empezar ajuste gradual" onPress={startGradual} />
            </View>
          </>
        )}
      </Card>

      <SectionTitle>Calculadora de ciclos</SectionTitle>
      <Card style={{ paddingVertical: 8 }}>
        <Text style={[fonts.dim, { paddingVertical: 8 }]}>
          Para despertar a las {s.wake} al final de un ciclo de 90 min (contando 15 min para dormirte):
        </Text>
        {cycles.map((c, i) => (
          <Row
            key={c.cycles}
            label={`${c.cycles} ciclos · ${c.hours} h de sueño`}
            value={`acuéstate a las ${c.bedtime}`}
            last={i === cycles.length - 1}
          />
        ))}
      </Card>
      <View style={{ marginTop: 18 }}>
        <Button title="Listo" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
