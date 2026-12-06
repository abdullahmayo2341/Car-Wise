import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, T } from '../components/UI';
import { CARS } from '../data/cars';
import { useStore } from '../store';

// S4 Home
export default function Home({ navigation }) {
  const { saved, resetPrefs, online } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <View style={s.top}>
        <Pressable onPress={() => navigation.navigate('Profile')} style={s.topBtn} accessibilityRole="button" accessibilityLabel="Menu, profile and settings">
          <T v="bodySemi">☰  Menu</T>
        </Pressable>
        <T v="h1" color={colors.primary}>CarWise</T>
        <Pressable onPress={() => navigation.navigate('Saved')} style={[s.topBtn, s.savedChip]} accessibilityRole="button">
          <T v="bodySemi" color={colors.primary}>Saved ({saved.length})</T>
        </Pressable>
      </View>
      {!online ? (
        <View style={s.offline}><T v="body" color={colors.warn}>📶 You're offline. Some screens can't load until you reconnect.</T></View>
      ) : null}
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <T v="h1" style={{ fontSize: 26, marginBottom: 20 }}>Find the right used car without the guesswork.</T>
        <Pressable style={({ pressed }) => [s.hero, pressed && { backgroundColor: colors.primaryDark }]} accessibilityRole="button"
          onPress={() => { resetPrefs(); navigation.navigate('Step1'); }}>
          <View style={s.rec}><T v="bodySemi" color="#115e59">Recommended</T></View>
          <T v="h1" color={colors.white} style={{ fontSize: 22 }}>FIND MY CAR (Guided)</T>
          <T v="body" color={colors.white} style={{ marginTop: 4 }}>Answer 3 quick steps →</T>
        </Pressable>
        <Pressable style={({ pressed }) => [s.row, pressed && s.rowP]} onPress={() => navigation.navigate('Browse')} accessibilityRole="button">
          <T v="bodySemi">Browse All Cars ({CARS.length})</T><T v="h1" color={colors.primary}>→</T>
        </Pressable>
        <Pressable style={({ pressed }) => [s.row, pressed && s.rowP]} onPress={() => navigation.navigate('Saved')} accessibilityRole="button">
          <T v="bodySemi">My Saved Shortlist ({saved.length})</T><T v="h1" color={colors.primary}>→</T>
        </Pressable>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <Button small variant="secondary" label="Seller Dashboard" onPress={() => navigation.navigate('Seller')} style={{ flex: 1, marginRight: 8 }} />
          <Button small variant="secondary" label="Help" onPress={() => navigation.navigate('Help')} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, height: 64, borderBottomWidth: 1, borderBottomColor: colors.border },
  topBtn: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 8 },
  savedChip: { borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 14 },
  offline: { backgroundColor: colors.warnBg, padding: 12 },
  hero: { backgroundColor: colors.primary, borderRadius: radius.big, padding: 22, marginBottom: 16 },
  rec: { alignSelf: 'flex-start', backgroundColor: '#ccfbf1', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border2, borderRadius: radius.card, paddingHorizontal: 18, minHeight: 64, marginBottom: 10 },
  rowP: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
});
