import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { CarCard, Empty, Header, LoadState, Slider, T } from '../components/UI';
import CompareTray from '../components/CompareTray';
import { findMatches } from '../scoring';
import { useStore } from '../store';
import { useLoad } from '../api';

// S8 Result Dashboard (Top 5 Matches)
export default function Results({ navigation }) {
  const { prefs, setPrefs, compare, toggleCompare, showDialog } = useStore();
  const [budget, setBudget] = useState(prefs.budget);
  const { status, retry } = useLoad();
  const matches = useMemo(() => findMatches(prefs, budget), [prefs, budget]);

  const tick = (id) => {
    if (!toggleCompare(id)) showDialog({ title: 'Compare tray is full', message: 'You can compare up to 4 cars. Remove one from the tray first.', confirmLabel: 'OK' });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Top 5 Matches" onBack={() => navigation.goBack()}
        right={<Pressable onPress={() => navigation.navigate('Browse')} style={s.hdrLink} accessibilityRole="button"><T v="bodySemi" color={colors.primary}>Browse</T></Pressable>} />
      {status !== 'ok' ? <LoadState status={status} retry={retry} navigation={navigation} loadingText="Finding your best matches…" /> : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.tweak}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T v="bodySemi">Live tweak (updates instantly)</T>
              <Pressable onPress={() => navigation.navigate('WhatIf')} style={s.chip} accessibilityRole="button">
                <T v="bodySemi">Adjust weights ▾</T>
              </Pressable>
            </View>
            <T v="h2" style={{ marginTop: 6 }}>Budget: PKR {budget} lacs</T>
            <Slider label="Budget in lacs" value={budget} min={10} max={50} onChange={(v) => { setBudget(v); setPrefs((p) => ({ ...p, budget: v })); }} />
          </View>
          {matches.length === 0 ? (
            <Empty title="No cars match yet" text="Try a higher budget with the slider above, or go back and relax the seats or transmission."
              actionLabel="Change my answers" onAction={() => navigation.navigate('Step1')} />
          ) : (
            matches.map(({ car, score }) => (
              <CarCard key={car.id} car={car} percent={score.percent}
                onOpen={() => navigation.navigate('Details', { id: car.id, percent: score.percent })}
                onWhy={() => navigation.navigate('Breakdown', { id: car.id })}
                compared={compare.includes(car.id)} onCompare={() => tick(car.id)} />
            ))
          )}
        </ScrollView>
      )}
      {status === 'ok' ? <CompareTray ids={compare} onRemove={toggleCompare} onCompare={() => navigation.navigate('Compare')} /> : null}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  hdrLink: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 8 },
  tweak: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, marginBottom: 16 },
  chip: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border2, backgroundColor: colors.white },
});
