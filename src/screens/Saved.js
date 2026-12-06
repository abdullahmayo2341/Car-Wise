import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Share } from 'react-native';
import { colors, radius } from '../theme';
import { Button, CarPhoto, Empty, Header, MatchBadge, T } from '../components/UI';
import { getCar } from '../data/cars';
import { quickPercent } from '../scoring';
import { useStore } from '../store';

// S16 Saved Cars
export default function Saved({ navigation }) {
  const { saved, toggleSaved, setSaved, restoreSaved, user, setCompare, showDialog, showToast } = useStore();
  const [sel, setSel] = useState([]);
  const cars = saved.map(getCar).filter(Boolean);
  const pick = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : sel.length >= 3 ? sel : [...sel, id]);

  const share = async () => {
    try { await Share.share({ message: 'My CarWise shortlist: ' + cars.map((c) => `${c.name} ${c.year} (PKR ${c.price} Lacs)`).join(', ') }); }
    catch (e) { showDialog({ title: "Couldn't share", message: 'Sharing failed. Please try again.', confirmLabel: 'OK' }); }
  };
  const remove = (c) => {
    toggleSaved(c.id);
    setSel(sel.filter((x) => x !== c.id));
    showToast({ message: `${c.short} removed from your shortlist`, actionLabel: 'Undo', onAction: () => toggleSaved(c.id) });
  };
  const clearAll = () => showDialog({
    title: 'Clear your shortlist?',
    message: `This removes all ${cars.length} saved cars. You can save them again any time from Browse.`,
    cancelLabel: 'Keep my cars', confirmLabel: 'Clear all', danger: true,
    onConfirm: () => {
      const before = [...saved];
      setSaved([]); setSel([]);
      showToast({ message: 'Shortlist cleared', actionLabel: 'Undo', onAction: () => restoreSaved(before) });
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Saved Cars" onBack={() => navigation.goBack()} />
      {!user ? (
        <Empty icon="🔒" title="Log in to see your shortlist" text="Saved cars are kept on your account. Guests can still browse and compare."
          actionLabel="Log in" onAction={() => navigation.navigate('Login', { back: true })} />
      ) : cars.length === 0 ? (
        <Empty icon="☆" title="No saved cars yet" text="Save cars from Browse to compare them here."
          actionLabel="Browse cars" onAction={() => navigation.navigate('Browse')} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 96 }}>
          <View style={s.top}><T v="h1">Your shortlist</T><T v="bodySemi" color={colors.primary}>{cars.length} saved car{cars.length > 1 ? 's' : ''}</T></View>
          <T v="caption" style={{ marginVertical: 8 }}>Select 2–3 cars to compare.</T>
          {cars.map((c) => (
            <View key={c.id} style={{ marginBottom: 16 }}>
              <View style={[s.card, sel.includes(c.id) && { borderColor: colors.primary, borderWidth: 2 }]}>
                <CarPhoto car={c} height={150} />
                <View style={{ position: 'absolute', right: 16, top: 16 }}><MatchBadge percent={quickPercent(c)} /></View>
                <T v="h2" color={colors.primary} style={{ marginTop: 8, marginLeft: 4 }}>{c.name} {c.year}</T>
                <T v="price" style={{ marginLeft: 4 }}>PKR {c.price} Lacs</T>
                <T v="caption" style={{ marginLeft: 4, marginBottom: 4 }}>{c.km.toLocaleString()} km | {c.trans} | {c.city}</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                <Button small variant="secondary" label="Open" onPress={() => navigation.navigate('Details', { id: c.id, percent: quickPercent(c) })} style={{ flex: 1, marginRight: 8 }} />
                <Button small variant="secondary" label={(sel.includes(c.id) ? '☑' : '☐') + ' Compare'} onPress={() => pick(c.id)} style={{ flex: 1, marginRight: 4 }} />
                <Button small variant="text" label="Remove" onPress={() => remove(c)} style={{ paddingHorizontal: 8 }} accessibilityLabel={`Remove ${c.short}`} />
              </View>
            </View>
          ))}
          <View style={s.cmpBox}>
            <T v="h2">Compare your shortlist</T>
            <T v="caption" style={{ marginTop: 4 }}>{sel.length < 2 ? 'Select at least two cars to enable comparison.' : `${sel.length} selected. Ready to compare.`}</T>
            <Button label={`Compare selected (${sel.length})`} disabled={sel.length < 2}
              onPress={() => { setCompare(sel.slice(0, 3)); navigation.navigate('Compare'); }} style={{ marginTop: 10 }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14 }}>
            <Button variant="secondary" label="Share shortlist" onPress={share} style={{ flex: 1, marginRight: 8 }} />
            <Button variant="text" label="Clear all" onPress={clearAll} style={{ paddingHorizontal: 12 }} />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { backgroundColor: colors.white, borderRadius: radius.big, padding: 8, borderWidth: 1, borderColor: colors.border },
  cmpBox: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14 },
});
