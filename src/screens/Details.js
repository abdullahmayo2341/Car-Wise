import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, CarPhoto, Card, Header, MatchBadge, T } from '../components/UI';
import { getCar } from '../data/cars';
import { useStore } from '../store';

// S12 Car Details
export default function Details({ navigation, route }) {
  const { saved, toggleSaved, compare, toggleCompare, needAccount, showDialog, showToast, checksFor, L } = useStore();
  const car = getCar(route.params.id);
  const percent = route.params.percent;
  const isSaved = saved.includes(car.id);
  const inCmp = compare.includes(car.id);
  const done = checksFor(car.id).filter(Boolean).length;

  const save = () => {
    if (!needAccount(navigation, 'save cars')) return;
    toggleSaved(car.id);
    showToast(isSaved
      ? { message: `${car.short} removed from your shortlist.`, actionLabel: 'Undo', onAction: () => toggleSaved(car.id) }
      : { message: `${car.short} saved to your shortlist.`, actionLabel: 'View', onAction: () => navigation.navigate('Saved') });
  };
  const cmp = () => {
    if (!toggleCompare(car.id)) return showDialog({ title: 'Compare tray is full', message: 'You can compare up to 4 cars. Remove one from the tray first.', confirmLabel: 'OK' });
    showToast({ message: inCmp ? 'Removed from compare.' : `Added to compare (${compare.length + 1}/4).`, actionLabel: !inCmp && compare.length + 1 >= 2 ? 'Compare' : null, onAction: () => navigation.navigate('Compare') });
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Car Details" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={s.titleRow}>
          <T v="h1" style={{ flex: 1, fontSize: 22 }}>{car.name} {car.year}</T>
          <Pressable onPress={save} style={({ pressed }) => [s.saveBtn, isSaved && s.saveOn, pressed && { opacity: 0.8 }]}
            accessibilityRole="button" accessibilityState={{ selected: isSaved }}>
            <T v="bodySemi" color={isSaved ? colors.white : colors.primary}>{isSaved ? '★ Saved' : '☆ Save'}</T>
          </Pressable>
        </View>
        <CarPhoto car={car} height={220} />
        <View style={s.priceRow}>
          <T v="h1">PKR {car.price} Lacs</T>
          {percent ? <MatchBadge percent={percent} /> : null}
        </View>
        <Card onPress={() => navigation.navigate('Price', { id: car.id })}>
          <View style={s.cardHead}><T v="bodySemi">{L('Typical price range', 'عام قیمت')}</T><T v="bodySemi" color={colors.primary}>Price analysis →</T></View>
          <T v="caption" style={{ marginTop: 4 }}>PKR {car.range[0]} – {car.range[1]} Lacs</T>
        </Card>
        <Card>
          <T v="bodySemi">Specs</T>
          <T v="caption" style={{ marginTop: 4 }}>{car.cc}cc  •  {car.trans}  •  {car.fuel}  •  {car.city}</T>
        </Card>
        <Card>
          <T v="bodySemi">Condition</T>
          <T v="caption" style={{ marginTop: 4 }}>{car.km.toLocaleString()} km  •  {car.condition.join('  •  ')}</T>
        </Card>
        <Card onPress={() => navigation.navigate('Checklist', { id: car.id })}>
          <View style={s.cardHead}><T v="bodySemi">Buying checklist</T><T v="bodySemi" color={colors.primary}>{done}/5 done →</T></View>
          <T v="caption" style={{ marginTop: 4 }}>Check documents and condition before you pay.</T>
        </Card>
        <T v="caption" style={{ marginTop: 4 }}>Seller-reported information. Check the actual car and original documents before deciding.</T>
      </ScrollView>
      <View style={s.footer}>
        <Button variant="secondary" small label={inCmp ? 'Remove compare' : 'Add to compare'} onPress={cmp} style={{ flex: 1, marginRight: 10 }} />
        <Button small label="Contact seller" onPress={() => needAccount(navigation, 'contact the seller') && navigation.navigate('Contact', { id: car.id })} style={{ flex: 1 }} />
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  saveBtn: { minHeight: TOUCH, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 16, marginLeft: 8 },
  saveOn: { backgroundColor: colors.primary },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 16 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  footer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: colors.border },
});
