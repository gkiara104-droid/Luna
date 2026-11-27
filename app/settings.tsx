import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { Button, Card, Row, Screen, SectionTitle } from '../components/UI';
import * as HC from '../services/healthConnect';
import { clearAll, useAppState } from '../services/storage';
import { fonts } from '../theme';

const STATUS_TEXT: Record<HC.HcStatus, string> = {
  ready: 'Disponible',
  update: 'Hay que actualizarlo',
  unavailable: 'No instalado',
  unsupported: 'Solo en Android',
};

export default function Settings() {
  const router = useRouter();
  const { sessions } = useAppState();
  const [status, setStatus] = useState<HC.HcStatus | null>(null);

  useEffect(() => {
    void HC.checkStatus().then(setStatus);
  }, []);

  return (
    <Screen title="Ajustes" back>
      <SectionTitle>Mi Band · Health Connect</SectionTitle>
      <Card>
        <Row label="Health Connect" value={status ? STATUS_TEXT[status] : '…'} />
        <Row label="Noches guardadas" value={`${sessions.length}`} last />
      </Card>
      <Text style={[fonts.dim, { marginTop: 8 }]}>
        Flujo: Mi Band → Zepp Life → Health Connect → Luna. En Zepp Life activa la sincronización con
        Health Connect y luego pulsa "Importar" en la pestaña Registros.
      </Text>
      <Button
        kind="ghost"
        title="Abrir Health Connect"
        icon="⌚"
        style={{ marginTop: 12 }}
        onPress={() => HC.openSettings()}
      />

      <SectionTitle>Horario</SectionTitle>
      <Button kind="ghost" title="Despertador y hora de dormir" icon="⏰" onPress={() => router.push('/alarm')} />

      <SectionTitle>Datos</SectionTitle>
      <Text style={fonts.dim}>
        Todo se guarda solo en tu móvil. Luna no usa servidores ni cuentas.
      </Text>
      <Button
        kind="ghost"
        title="Borrar todos los datos"
        icon="🗑️"
        style={{ marginTop: 12 }}
        onPress={() =>
          Alert.alert('Borrar todo', 'Se eliminarán noches, hábitos y ajustes. No se puede deshacer.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Borrar', style: 'destructive', onPress: () => void clearAll() },
          ])
        }
      />
      <Text style={[fonts.dim, { marginTop: 24, textAlign: 'center' }]}>
        Luna 1.0 · Hecha para dormir mejor. No es un dispositivo médico.
      </Text>
    </Screen>
  );
}
