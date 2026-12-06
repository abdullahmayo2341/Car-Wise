import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { colors, radius } from '../theme';
import { Bar, Card, Header, T } from '../components/UI';
import { getCar } from '../data/cars';
import { useStore } from '../store';

const DOCS = ['Match chassis number with registration document', 'Verify vehicle registration details'];
const CONDITION = ['Check for signs of odometer rollback', 'Inspect pillars and seals', 'Perform a cold engine start check'];

// S15 Buying Checklist (ticks are saved per car on the phone)
export default function Checklist({ navigation, route }) {
  const { checksFor, toggleCheck, L } = useStore();
  const id = route.params?.id ?? 'alto21';
  const car = getCar(id);
  const checks = checksFor(id);
  const done = checks.filter(Boolean).length;
  const Row = ({ label, i }) => (
    <Pressable onPress={() => toggleCheck(id, i)} accessibilityRole="checkbox" accessibilityState={{ checked: checks[i] }}
      style={({ pressed }) => [s.row, checks[i] && s.rowOn, pressed && { opacity: 0.85 }]}>
      <View style={[s.box, checks[i] && s.boxOn]}>{checks[i] ? <T v="bodySemi" color={colors.white} style={{ fontSize: 16 }}>✓</T> : null}</View>
      <T v="body" style={{ flex: 1 }}>{label}</T>
    </Pressable>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Buying Checklist" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Card><T v="h1" style={{ fontSize: 22 }}>{car.name} {car.year}</T></Card>
        <T v="body" style={{ marginBottom: 8 }}>Checks completed: <T v="bodySemi">{done} / 5</T> · <T v="bodySemi">{done * 20}%</T> complete</T>
        <Bar value={done} max={5} />
        <T v="h2" style={{ marginTop: 20, marginBottom: 10 }}>{L('Document checks', 'دستاویزات')}</T>
        {DOCS.map((d, i) => <Row key={d} label={d} i={i} />)}
        <T v="h2" style={{ marginTop: 20, marginBottom: 10 }}>{L('Vehicle condition checks', 'گاڑی کی حالت')}</T>
        {CONDITION.map((d, i) => <Row key={d} label={d} i={i + 2} />)}
        <Card style={{ marginTop: 8 }}><T v="caption">Tick each item after you check it yourself. Your ticks don't verify the car.</T></Card>
        {done === 5 ? <T v="bodySemi" color={colors.success} style={{ marginTop: 4 }}>✓ All checks done. You're ready to talk price with the seller.</T> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: 14, marginBottom: 10 },
  rowOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.fieldBorder, alignItems: 'center', justifyContent: 'center', marginRight: 14, backgroundColor: colors.white },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
