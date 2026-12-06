import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, Chip, Header, Option, Slider, StepProgress, T } from '../components/UI';
import { PRIORITY_LABELS } from '../scoring';
import { useStore } from '../store';

const Wrap = ({ title, step, onBack, onReset, children, footer }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
    <Header title="Find My Car" onBack={onBack}
      right={<Pressable onPress={onReset} style={s.reset} accessibilityRole="button"><T v="bodySemi" color={colors.primary}>Reset</T></Pressable>} />
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <StepProgress step={step} />
      <T v="h1" style={{ marginTop: 16 }}>{title}</T>
      {children}
    </ScrollView>
    <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: colors.border }}>{footer}</View>
  </SafeAreaView>
);
const H = ({ children }) => <T v="h2" style={{ marginTop: 22, marginBottom: 10 }}>{children}</T>;
const Err = ({ children }) => (children ? <T v="body" color={colors.danger} style={{ marginTop: 8 }}>⚠ {children}</T> : null);

// S5 Find My Car 1: Budget & Usage
export function Step1({ navigation }) {
  const { prefs, setPrefs, resetPrefs } = useStore();
  const [err, setErr] = useState('');
  const next = () => {
    if (!prefs.usage) return setErr('Please pick how you will use the car.');
    navigation.navigate('Step2');
  };
  return (
    <Wrap title="Budget & usage" step={1} onBack={() => navigation.goBack()} onReset={() => { resetPrefs(); setErr(''); }}
      footer={<Button label="Next step →" onPress={next} />}>
      <H>1. What is your budget (PKR)?</H>
      <T v="price">PKR {prefs.budget} Lacs</T>
      <Slider label="Budget in lacs" value={prefs.budget} min={10} max={50} onChange={(v) => setPrefs((p) => ({ ...p, budget: v }))} />
      <View style={s.rowBetween}><T v="caption">10 Lacs</T><T v="caption">50 Lacs</T></View>
      <T v="caption" style={{ marginTop: 10 }}>Presets:</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
        {[['Under 20L', 20], ['20–35L', 35], ['35–50L+', 50]].map(([l, v]) => (
          <Chip key={l} label={l} selected={prefs.budget === v} onPress={() => setPrefs((p) => ({ ...p, budget: v }))} />
        ))}
      </View>
      <H>2. What is your main usage?</H>
      {['Daily Commute', 'Family', 'Long Distance', 'Business Use'].map((u) => (
        <Option key={u} label={u} selected={prefs.usage === u} onPress={() => { setErr(''); setPrefs((p) => ({ ...p, usage: u })); }} />
      ))}
      <Err>{err}</Err>
    </Wrap>
  );
}

// S6 Find My Car 2: Constraints
export function Step2({ navigation }) {
  const { prefs, setPrefs, resetPrefs } = useStore();
  const [err, setErr] = useState('');
  const next = () => {
    if (!prefs.seats || !prefs.trans) return setErr('Please choose the number of passengers and a transmission.');
    navigation.navigate('Step3');
  };
  return (
    <Wrap title="Constraints" step={2} onBack={() => navigation.goBack()} onReset={() => { resetPrefs(); navigation.navigate('Step1'); }}
      footer={<Button label="Next step →" onPress={next} />}>
      <H>3. Regular passengers (capacity)?</H>
      {[['1-2', '1 – 2'], ['3-4', '3 – 4'], ['5', '5 seats'], ['7+', '7+ (family)']].map(([k, l]) => (
        <Option key={k} label={l} selected={prefs.seats === k} onPress={() => { setErr(''); setPrefs((p) => ({ ...p, seats: k })); }} />
      ))}
      <H>4. Transmission preference?</H>
      {['Automatic', 'Manual', 'No Preference'].map((t) => (
        <Option key={t} label={t} selected={prefs.trans === t} onPress={() => { setErr(''); setPrefs((p) => ({ ...p, trans: t })); }} />
      ))}
      <Err>{err}</Err>
    </Wrap>
  );
}

// S7 Find My Car 3: Priorities
export function Step3({ navigation }) {
  const { prefs, setPrefs, resetPrefs } = useStore();
  const [err, setErr] = useState('');
  const p = prefs.priorities;
  const toggle = (k) => {
    setErr('');
    if (p.includes(k)) return setPrefs({ ...prefs, priorities: p.filter((x) => x !== k), weights: null });
    if (p.length >= 3) return setErr('You can pick up to 3. Tap one to remove it first.');
    setPrefs({ ...prefs, priorities: [...p, k], weights: null });
  };
  const move = (i, d) => {
    const a = [...p];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    setPrefs({ ...prefs, priorities: a, weights: null });
  };
  const show = () => {
    if (p.length === 0) return setErr('Pick at least 1 priority.');
    navigation.navigate('Results');
  };
  const ranks = ['1st', '2nd', '3rd'];
  const weights = ['x3', 'x2', 'x1'];
  return (
    <Wrap title="Priorities" step={3} onBack={() => navigation.goBack()} onReset={() => { resetPrefs(); navigation.navigate('Step1'); }}
      footer={<Button label="Show my cars →" onPress={show} />}>
      <H>Select up to 3 priorities</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Object.entries(PRIORITY_LABELS).map(([k, l]) => (
          <Chip key={k} label={l} selected={p.includes(k)} onPress={() => toggle(k)} />
        ))}
      </View>
      <T v="caption">(Max 3 selected – tap to change)</T>
      <Err>{err}</Err>
      <H>Tap the arrows to rank them</H>
      {p.length === 0 ? <T v="caption">Nothing picked yet.</T> : null}
      {p.map((k, i) => (
        <View key={k} style={s.rank}>
          <View style={s.wBadge}><T v="bodySemi" color={colors.success}>{ranks[i]}</T></View>
          <T v="bodySemi" style={{ flex: 1, marginLeft: 12 }}>{PRIORITY_LABELS[k]} <T v="caption">(weight {weights[i]})</T></T>
          <Pressable disabled={i === 0} onPress={() => move(i, -1)} style={[s.arrowB, i === 0 && { opacity: 0.35 }]} accessibilityLabel={`Move ${PRIORITY_LABELS[k]} up`}>
            <T v="h2" color={colors.primary}>↑</T>
          </Pressable>
          <Pressable disabled={i === p.length - 1} onPress={() => move(i, 1)} style={[s.arrowB, i === p.length - 1 && { opacity: 0.35 }]} accessibilityLabel={`Move ${PRIORITY_LABELS[k]} down`}>
            <T v="h2" color={colors.primary}>↓</T>
          </Pressable>
        </View>
      ))}
    </Wrap>
  );
}

const s = StyleSheet.create({
  reset: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  rank: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 8, marginBottom: 8 },
  wBadge: { minWidth: 48, height: 32, borderRadius: radius.pill, backgroundColor: colors.successBg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  arrowB: { width: TOUCH, height: TOUCH, borderRadius: 10, backgroundColor: colors.bgSoft, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
});
