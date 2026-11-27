import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius } from '../theme';
import { parseHM, toHM } from '../services/schedule';
import { Stars } from './Stars';

export function Screen({
  children,
  scroll = true,
  title,
  back = false,
  right,
  stars = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  title?: string;
  back?: boolean;
  right?: React.ReactNode;
  stars?: boolean;
}) {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {stars && <Stars />}
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {(title || back) && (
          <View style={styles.header}>
            {back ? (
              <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
                <Text style={{ color: colors.text, fontSize: 20 }}>←</Text>
              </Pressable>
            ) : (
              <View style={styles.backBtn} />
            )}
            <Text style={[fonts.title, { fontSize: 18 }]}>{title}</Text>
            <View style={styles.backBtn}>{right}</View>
          </View>
        )}
        {scroll ? (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Row({
  label,
  value,
  onPress,
  children,
  last,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  children?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.row, !last && styles.rowBorder]}
    >
      <Text style={{ color: colors.textDim, fontSize: 14, flex: 1 }}>{label}</Text>
      {value ? <Text style={{ color: colors.text, fontSize: 15 }}>{value}{onPress ? '  ›' : ''}</Text> : null}
      {children}
    </Pressable>
  );
}

export function SwitchRow({
  label,
  value,
  onChange,
  last,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <Row label={label} last={last}>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.accentSoft, false: colors.cardSoft }}
        thumbColor={value ? colors.accent : colors.textDim}
      />
    </Row>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost';
  icon?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = kind === 'primary';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        primary ? styles.btnPrimary : styles.btnGhost,
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      <Text style={{ color: primary ? colors.bgDeep : colors.text, fontWeight: '700', fontSize: 15 }}>
        {icon ? `${icon}  ` : ''}
        {title}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.accent, borderColor: colors.accent }]}
    >
      <Text style={{ color: active ? colors.bgDeep : colors.text, fontSize: 13, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text style={[fonts.dim, { marginTop: 22, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }]}>
      {children}
    </Text>
  );
}

/** Selector de hora (diálogo nativo de Android). */
export function TimeField({
  value,
  onChange,
  big,
}: {
  value: string;
  onChange: (hm: string) => void;
  big?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { h, m } = parseHM(value);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  return (
    <>
      <Pressable onPress={() => setOpen(true)}>
        <Text style={{ color: colors.text, fontSize: big ? 40 : 16, fontWeight: big ? '300' : '600' }}>
          {value}
        </Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={date}
          mode="time"
          is24Hour
          onChange={(e, d) => {
            setOpen(false);
            if (e.type === 'set' && d) onChange(toHM(d.getHours(), d.getMinutes()));
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingBottom: 60 },
  card: {
    backgroundColor: 'rgba(43,32,88,0.85)',
    borderRadius: radius.m,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 10 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(183,156,232,0.25)' },
  btn: { borderRadius: 999, paddingVertical: 15, paddingHorizontal: 26, alignItems: 'center' },
  btnPrimary: { backgroundColor: '#F4EEFF' },
  btnGhost: { backgroundColor: 'rgba(58,45,110,0.9)' },
  chip: {
    borderWidth: 1,
    borderColor: colors.accentSoft,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
});
