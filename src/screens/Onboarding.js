import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, T } from '../components/UI';
import { useStore } from '../store';

const SLIDES = [
  { icon: '🎯', title: '1. Tell us what you need', text: 'Start with your budget and priorities instead of long filter lists.' },
  { icon: '⚖️', title: '2. Compare side by side', text: 'See why each car scored the way it did, with simple points.' },
  { icon: '✅', title: '3. Save and contact', text: 'Keep a shortlist, use the buying checklist and message the seller when you are ready.' },
];

// S2 Onboarding (first use only)
export default function Onboarding({ navigation }) {
  const { setSeenOnboarding } = useStore();
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const go = () => { setSeenOnboarding(true); navigation.replace('Login'); };
  const sl = SLIDES[i];
  return (
    <SafeAreaView style={s.root}>
      <Pressable onPress={go} style={s.skip} accessibilityRole="button"><T v="bodySemi" color={colors.muted}>Skip</T></Pressable>
      <View style={s.card}><Text style={{ fontSize: 80 }}>{sl.icon}</Text></View>
      <T v="h1" color={colors.primary} center style={{ marginTop: 28 }}>{sl.title}</T>
      <T v="caption" center style={{ marginTop: 8, paddingHorizontal: 32 }}>{sl.text}</T>
      <View style={s.dots}>
        {SLIDES.map((_, k) => (
          <Pressable key={k} onPress={() => setI(k)} style={s.dotHit} accessibilityLabel={`Slide ${k + 1}`}>
            <View style={[s.dot, k === i && s.dotOn]} />
          </Pressable>
        ))}
      </View>
      <View style={{ paddingHorizontal: 24, marginTop: 'auto', marginBottom: 24 }}>
        <Button label={last ? 'Get started →' : 'Next →'} onPress={() => (last ? go() : setI(i + 1))} />
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  skip: { alignSelf: 'flex-end', minWidth: TOUCH, minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 20 },
  card: { marginHorizontal: 24, height: 260, borderRadius: radius.big, backgroundColor: colors.bgSoft, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  dotHit: { minWidth: 32, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border2 },
  dotOn: { backgroundColor: colors.primary, width: 26 },
});
