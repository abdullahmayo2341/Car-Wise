import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors, radius } from '../theme';
import { Bar, Button, Header, T } from '../components/UI';
import { getCar } from '../data/cars';
import { scoreWeighted, activeWeights } from '../scoring';
import { useStore } from '../store';

// S9 Match Breakdown
export default function Breakdown({ navigation, route }) {
  const { prefs } = useStore();
  const car = getCar(route.params.id);
  // if the user came from Browse without choosing priorities, a balanced default set is used
  const sc = scoreWeighted(car, activeWeights(prefs));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Match Breakdown" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <T v="h2">Why {car.short} {car.year} scored {sc.percent}%</T>
        <View style={s.ring} accessibilityLabel={`${sc.percent} percent match`}><T v="h1" style={{ fontSize: 28 }}>{sc.percent}%</T></View>
        <T v="bodySemi" color={colors.primary} style={{ marginBottom: 10 }}>Score breakdown</T>
        {sc.rows.map((r) => (
          <View key={r.key} style={{ marginBottom: 20 }}>
            <View style={s.line}>
              <T v="body">{r.label}</T>
              <T v="body">{r.rating}/5 × {r.weight} = {r.points} pt</T>
            </View>
            <Bar value={r.rating} />
          </View>
        ))}
        <View style={s.box}>
          <T v="bodySemi" color={colors.primary}>Total points: {sc.total}/{sc.max} = {sc.percent}% match</T>
          <T v="caption" style={{ marginTop: 4 }}>Formula: sum of (weight × rating). Ratings are 1–5 sample ratings.</T>
          <Button label="Open car details →" onPress={() => navigation.navigate('Details', { id: car.id, percent: sc.percent })} style={{ marginTop: 14 }} />
          <Button variant="text" label="Adjust weights (What-if)" onPress={() => navigation.navigate('WhatIf')} style={{ marginTop: 4 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  ring: { width: 130, height: 130, borderRadius: 65, borderWidth: 10, borderColor: colors.primary, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 22 },
  line: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 6 },
  box: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 16, marginTop: 10 },
});
