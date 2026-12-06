import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, CarPhoto, Empty, Header, T } from '../components/UI';
import { getCar } from '../data/cars';
import { useStore } from '../store';

// S13 Compare Cars
export default function Compare({ navigation }) {
  const { compare, toggleCompare, needAccount, showToast } = useStore();
  const [diffOnly, setDiffOnly] = useState(false);
  const cars = compare.map(getCar).filter(Boolean).slice(0, 3);
  const rows = [
    ['Price', (c) => `PKR ${c.price} Lacs`],
    ['Year', (c) => String(c.year)],
    ['Mileage', (c) => `${c.km.toLocaleString()} km`],
    ['Transmission', (c) => c.trans],
    ['Fuel economy', (c) => c.economy],
    ['Space', (c) => c.space],
    ['City', (c) => c.city],
  ].filter(([, f]) => !diffOnly || new Set(cars.map(f)).size > 1);

  const remove = (c) => {
    toggleCompare(c.id);
    showToast({ message: `${c.short} removed from compare.`, actionLabel: 'Undo', onAction: () => toggleCompare(c.id) });
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Compare Cars" onBack={() => navigation.goBack()} />
      {cars.length < 2 ? (
        <Empty icon="⚖️" title="Pick 2 or more cars" text="Tick “Compare” on two or three cars, then come back here."
          actionLabel="Browse cars" onAction={() => navigation.navigate('Browse')} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <T v="bodySemi" style={{ marginBottom: 8 }}>Compare selected cars side by side{compare.length > 3 ? ' (showing the first 3)' : ''}</T>
          <Pressable onPress={() => setDiffOnly(!diffOnly)} style={s.toggle} accessibilityRole="checkbox" accessibilityState={{ checked: diffOnly }}>
            <T v="bodySemi" color={colors.primary}>{diffOnly ? '☑' : '☐'} Show differences only</T>
          </Pressable>
          <View style={s.table}>
            <View style={[s.tr, s.head]}>
              <T v="caption" style={s.lab}>Attribute</T>
              {cars.map((c) => <T key={c.id} v="bodySemi" style={s.cell}>{c.short}</T>)}
            </View>
            <View style={[s.tr, { paddingVertical: 12 }]}>
              <T v="caption" style={s.lab}>Photo</T>
              {cars.map((c) => (
                <View key={c.id} style={s.cellBox}>
                  <CarPhoto car={c} height={64} />
                  <Pressable onPress={() => remove(c)} style={s.rm} accessibilityRole="button" accessibilityLabel={`Remove ${c.short}`}>
                    <T v="bodySemi" color={colors.danger}>Remove</T>
                  </Pressable>
                </View>
              ))}
            </View>
            {rows.length === 0 ? <T v="caption" style={{ padding: 14 }}>These cars are the same on every attribute shown.</T> : null}
            {rows.map(([l, f]) => (
              <View key={l} style={s.tr}>
                <T v="caption" style={s.lab}>{l}</T>
                {cars.map((c) => <T key={c.id} v="bodySemi" style={s.cell}>{f(c)}</T>)}
              </View>
            ))}
            <View style={[s.tr, { paddingVertical: 12, borderBottomWidth: 0 }]}>
              <T v="caption" style={s.lab}>Contact</T>
              {cars.map((c) => (
                <View key={c.id} style={s.cellBox}>
                  <Button small label="Contact" onPress={() => needAccount(navigation, 'contact the seller') && navigation.navigate('Contact', { id: c.id })} />
                </View>
              ))}
            </View>
          </View>
          <Button variant="secondary" label="Back to saved cars" onPress={() => navigation.navigate('Saved')} style={{ marginTop: 16 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  toggle: { minHeight: TOUCH, justifyContent: 'center', marginBottom: 8 },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.panel },
  tr: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 12, backgroundColor: colors.white },
  head: { backgroundColor: colors.panel },
  lab: { width: 92, paddingLeft: 10 },
  cell: { flex: 1, textAlign: 'center', paddingHorizontal: 4 },
  cellBox: { flex: 1, paddingHorizontal: 4, alignItems: 'stretch' },
  rm: { alignSelf: 'center', minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 8 },
});
