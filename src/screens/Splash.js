import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../theme';
import { T } from '../components/UI';
import { useStore } from '../store';

// S1 Splash / Launch
export default function Splash({ navigation }) {
  const { ready, loadError, seenOnboarding, user } = useStore();
  useEffect(() => {
    if (!ready) return;
    // First use -> onboarding. Returning users skip it.
    const next = !seenOnboarding ? 'Onboarding' : user ? 'Home' : 'Login';
    const t = setTimeout(() => navigation.replace(next), 1500);
    return () => clearTimeout(t);
  }, [ready]);
  return (
    <View style={s.root}>
      <View style={s.logo}>
        <Text style={{ fontSize: 56 }}>🚗</Text>
        <View style={s.check}><Text style={s.checkT}>✓</Text></View>
      </View>
      <T v="h1" color={colors.primary} style={{ fontSize: 44, marginTop: 20 }}>CarWise</T>
      <T v="caption" style={{ marginTop: 4 }}>Explainable Used-Car Guide</T>
      <ActivityIndicator color={colors.primary} style={{ marginTop: 28 }} />
      <T v="caption" style={{ marginTop: 8 }}>Loading session…</T>
      {loadError ? <T v="body" color={colors.danger} style={{ marginTop: 8 }}>⚠ We couldn't read your saved data, so we're starting fresh.</T> : null}
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { width: 120, height: 120, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', right: 8, top: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: '#ccfbf1', alignItems: 'center', justifyContent: 'center' },
  checkT: { color: colors.primary, fontWeight: '700', fontSize: 16 },
});
