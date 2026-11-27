import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Hypnogram } from '../../components/Hypnogram';
import { Button, Card, Row, Screen, SectionTitle, TimeField } from '../../components/UI';
import {
  computeStreak,
  dateKey,
  formatDuration,
  formatTime,
  hmToMinutes,
  weeklyReport,
} from '../../services/schedule';
import { addSession, addSessions, deleteSession, exportCsv, useAppState } from '../../services/storage';
import * as HC from '../../services/healthConnect';
import { colors, fonts } from '../../theme';

function scoreColor(score: number) {
  if (score >= 75) return colors.good;
  if (score >= 50) return colors.warn;
  return colors.bad;
}

export default function Charts() {
  const { sessions, settings } = useAppState();
  const { width } = useWindowDimensions();
  const [busy, setBusy] = useState(false);
  const [bed, setBed] = useState('23:30');
  const [wake, setWake] = useState('07:15');
  const [showManual, setShowManual] = useState(false);

  const sorted = useMemo(() => [...sessions].reverse(), [sessions]);
  const last = sorted[0];
  const report = weeklyReport(sessions, settings);
  const streak = computeStreak(sessions, settings);

  const days = useMemo(() => {
    const byDay = new Map(sessions.map((s) => [dateKey(new Date(s.end)), s]));
    return Array.from({ length: 28 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - i));
      return { key: dateKey(d), n: d.getDate(), s: byDay.get(dateKey(d)) };
    });
  }, [sessions]);

  async function importHC() {
    setBusy(true);
    try {
      const status = await HC.checkStatus();
      if (status === 'unsupported') return Alert.alert('Health Connect', 'Solo disponible en Android.');
      if (status === 'unavailable')
        return Alert.alert(
          'Health Connect no disponible',
          'En Android 13 o inferior instala la app "Health Connect" desde Google Play.',
        );
      if (status === 'update')
        return Alert.alert('Actualiza Health Connect', 'Hay que actualizar la app Health Connect en Google Play.');
      const ok = await HC.connect();
      if (!ok) return Alert.alert('Permiso denegado', 'Luna necesita permiso para leer el sueño.');
      const list = await HC.readSleep(30);
      if (!list.length)
        return Alert.alert(
          'Sin datos de sueño',
          'No hay noches en Health Connect. Comprueba en Zepp Life que la sincronización con Health Connect está activada y que la pulsera ha sincronizado.',
        );
      addSessions(list);
      Alert.alert('Listo', `Se importaron ${list.length} noches de tu pulsera.`);
    } catch (e) {
      Alert.alert('No se pudo importar', String(e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
    }
  }

  function saveManual() {
    const now = new Date();
    const end = new Date(now);
    const w = hmToMinutes(wake);
    end.setHours(Math.floor(w / 60), w % 60, 0, 0);
    if (end.getTime() > now.getTime()) end.setDate(end.getDate() - 1);
    const b = hmToMinutes(bed);
    const start = new Date(end);
    start.setHours(Math.floor(b / 60), b % 60, 0, 0);
    if (start.getTime() >= end.getTime()) start.setDate(start.getDate() - 1);
    addSession({ start: start.toISOString(), end: end.toISOString(), source: 'manual' });
    setShowManual(false);
  }

  async function share() {
    try {
      const file = new File(Paths.cache, 'luna-sueno.csv');
      file.create({ overwrite: true });
      await file.write(exportCsv());
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' });
    } catch (e) {
      Alert.alert('No se pudo exportar', String(e instanceof Error ? e.message : e));
    }
  }

  return (
    <Screen title="Registros">
      {last ? (
        <Card style={{ paddingVertical: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={fonts.dim}>
              {new Date(last.end).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })} · última noche
            </Text>
            <Text style={{ color: scoreColor(last.score), fontSize: 28, fontWeight: '300' }}>
              {(last.score / 10).toFixed(1)}
              <Text style={{ fontSize: 14, color: colors.textDim }}> /10</Text>
            </Text>
          </View>
          <View style={{ marginVertical: 8, alignItems: 'center' }}>
            <Hypnogram session={last} width={Math.min(width - 72, 340)} />
          </View>
          <Row label="Duración" value={formatDuration(new Date(last.end).getTime() - new Date(last.start).getTime())} />
          <Row label="Te dormiste a las" value={formatTime(last.start)} />
          <Row label="Despertaste a las" value={formatTime(last.end)} last />
        </Card>
      ) : (
        <Card style={{ paddingVertical: 18 }}>
          <Text style={[fonts.body, { textAlign: 'center' }]}>
            Aún no hay noches registradas. Usa "Empezar sueño", añade una noche a mano o importa de tu pulsera.
          </Text>
        </Card>
      )}

      <SectionTitle>Últimos 28 días</SectionTitle>
      <Card style={{ paddingVertical: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {days.map((d) => (
            <View
              key={d.key}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: d.s ? scoreColor(d.s.score) : 'rgba(58,45,110,0.7)',
                opacity: d.s ? 0.9 : 1,
              }}
            >
              <Text style={{ color: d.s ? colors.bgDeep : colors.textDim, fontSize: 11 }}>{d.n}</Text>
            </View>
          ))}
        </View>
      </Card>

      <SectionTitle>Informe semanal</SectionTitle>
      <Card>
        {report.nights === 0 ? (
          <Row label="Sin noches esta semana" last />
        ) : (
          <>
            <Row label="Noches registradas" value={`${report.nights}`} />
            <Row label="Duración media" value={formatDuration(report.avgDurationMin * 60000)} />
            <Row label="Desvío medio de tu hora" value={`${report.avgBedDeviationMin} min`} />
            <Row label="Puntuación media" value={`${(report.avgScore / 10).toFixed(1)} / 10`} />
            <Row label="Racha actual" value={`${streak.current} noches`} last />
          </>
        )}
      </Card>

      <SectionTitle>Añadir datos</SectionTitle>
      <View style={{ gap: 10 }}>
        <Button
          kind="ghost"
          icon="⌚"
          title={busy ? 'Importando…' : 'Importar de Mi Band (Health Connect)'}
          onPress={() => void importHC()}
        />
        <Button kind="ghost" icon="✍️" title="Añadir noche a mano" onPress={() => setShowManual((v) => !v)} />
      </View>

      {showManual && (
        <Card style={{ marginTop: 12 }}>
          <Row label="Me acosté a las">
            <TimeField value={bed} onChange={setBed} />
          </Row>
          <Row label="Me desperté a las" last>
            <TimeField value={wake} onChange={setWake} />
          </Row>
          <View style={{ paddingBottom: 12 }}>
            <Button title="Guardar noche" onPress={saveManual} />
          </View>
        </Card>
      )}

      {sorted.length > 0 && (
        <>
          <SectionTitle>Historial</SectionTitle>
          <Card>
            {sorted.slice(0, 20).map((s, i, arr) => (
              <Pressable
                key={s.id}
                onLongPress={() =>
                  Alert.alert('Borrar noche', '¿Eliminar este registro?', [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Eliminar', style: 'destructive', onPress: () => deleteSession(s.id) },
                  ])
                }
              >
                <Row
                  label={`${new Date(s.end).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })} · ${formatTime(s.start)}→${formatTime(s.end)}`}
                  value={(s.score / 10).toFixed(1)}
                  last={i === arr.length - 1}
                />
              </Pressable>
            ))}
          </Card>
          <Text style={[fonts.dim, { marginTop: 8, textAlign: 'center' }]}>
            Mantén pulsada una noche para borrarla
          </Text>
          <View style={{ marginTop: 16 }}>
            <Button kind="ghost" icon="📤" title="Exportar CSV" onPress={() => void share()} />
          </View>
        </>
      )}
    </Screen>
  );
}
