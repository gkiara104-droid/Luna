import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Text, Vibration, View } from 'react-native';
import { Button, Screen } from '../components/UI';
import { SoftAlarm } from '../services/audio';
import { pad } from '../services/schedule';
import { addSession, setSleepStart, getState, useAppState } from '../services/storage';
import { useNow } from '../services/useNow';
import { fonts } from '../theme';

export default function Ring() {
  useKeepAwake();
  const router = useRouter();
  const now = useNow(1000);
  const { settings: s } = useAppState();
  const alarm = useRef(new SoftAlarm());

  useEffect(() => {
    void alarm.current.start(s.melody, s.softWake ? 60 : 0);
    Vibration.vibrate([0, 600, 800], true);
    const a = alarm.current;
    return () => {
      a.stop();
      Vibration.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function wakeUp() {
    alarm.current.stop();
    Vibration.cancel();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const startIso = getState().sleepStart;
    if (startIso) {
      const dur = Date.now() - new Date(startIso).getTime();
      if (dur >= 30 * 60000) addSession({ start: startIso, end: new Date().toISOString(), source: 'app' });
      setSleepStart(null);
    }
    router.replace('/');
  }

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 56 }}>☀️</Text>
        <Text style={[fonts.big, { fontSize: 72, marginTop: 12 }]}>
          {pad(now.getHours())}:{pad(now.getMinutes())}
        </Text>
        <Text style={[fonts.title, { marginTop: 10 }]}>¡Buenos días!</Text>
        <View style={{ marginTop: 48 }}>
          <Button title="Estoy despierto" onPress={wakeUp} />
        </View>
      </View>
    </Screen>
  );
}
