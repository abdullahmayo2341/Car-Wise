import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors, radius } from '../theme';
import { Button, Header, Slider, T } from '../components/UI';
import { PRIORITY_LABELS, activeWeights, findMatches, weightsFromPriorities } from '../scoring';
import { useStore } from '../store';

const LEVEL = ['Off', 'Low', 'Medium', 'High'];

// S10 What-If Adjuster: change how much each priority counts and see the ranking move live
export default function WhatIf({ navigation }) {
  const { prefs, setPrefs, showToast } = useStore();
  const start = activeWeights(prefs);
  const [w, setW] = useState(start);
  const before = useMemo(() => findMatches(prefs, prefs.budget, start).map((m) => m.car.id), [prefs]);
  const after = useMemo(() => findMatches(prefs, prefs.budget, w), [prefs, w]);
  const allOff = Object.values(w).every((v) => v === 0);

  const apply = () => {
    setPrefs((p) => ({ ...p, weights: w }));
    showToast({ message: 'Rankings updated with your new weights.' });
    navigation.goBack();
  };
  const reset = () => setW(weightsFromPriorities(prefs.priorities.length ? prefs.priorities : ['fuel', 'maint', 'resale']));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="What-if Adjuster" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <T v="h2">Adjust weights to see rank shifts</T>
        <T v="caption" style={{ marginBottom: 12 }}>Drag a slider. The list below updates straight away.</T>
        {Object.keys(PRIORITY_LABELS).map((k) => (
          <View key={k} style={{ marginBottom: 8 }}>
            <View style={s.line}><T v="body">{PRIORITY_LABELS[k]}</T><T v="bodySemi" color={colors.primary}>{LEVEL[w[k]]}</T></View>
            <Slider label={`${PRIORITY_LABELS[k]} weight`} value={w[k]} min={0} max={3} onChange={(v) => setW((o) => ({ ...o, [k]: v }))} />
          </View>
        ))}
        <T v="h2" style={{ marginTop: 8, marginBottom: 8 }}>Live rank preview</T>
        <View style={s.box}>
          {allOff ? <T v="caption" style={{ padding: 12 }}>Turn at least one priority on to rank the cars.</T> : null}
          {!allOff && after.slice(0, 3).map(({ car, score }, i) => {
            const old = before.indexOf(car.id);
            const change = old === -1 ? 'New' : old - i;
            const up = change === 'New' || change > 0;
            return (
              <View key={car.id} style={[s.rankRow, i < 2 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                <T v="bodySemi" style={{ width: 28 }}>{i + 1}</T>
                <T v="bodySemi" style={{ flex: 1 }}>{car.short} {car.year}</T>
                <View style={[s.pill, change === 0 ? { backgroundColor: colors.bgSoft } : up ? null : { backgroundColor: colors.dangerBg }]}>
                  <T v="bodySemi" color={change === 0 ? colors.slate : up ? colors.success : colors.danger}>
                    {change === 0 ? '—' : change === 'New' ? 'New' : up ? `▲ +${change}` : `▼ ${change}`}
                  </T>
                </View>
                <T v="bodySemi" color={colors.primary} style={{ width: 56, textAlign: 'right' }}>{score.percent}%</T>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={s.footer}>
        <Button variant="secondary" label="Reset" onPress={reset} style={{ flex: 1, marginRight: 12 }} />
        <Button label="Apply rankings" onPress={apply} disabled={allOff} style={{ flex: 1 }} />
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  box: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card },
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, minHeight: 56 },
  pill: { backgroundColor: colors.successBg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2, marginRight: 8 },
  footer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: colors.border },
});
