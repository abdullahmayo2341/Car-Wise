import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors, radius } from '../theme';
import { Button, Card, Header, T } from '../components/UI';
import { CARS, getCar } from '../data/cars';
import { priceStatus } from '../scoring';

// S14 Price Analysis
export default function Price({ navigation, route }) {
  const car = getCar(route.params.id);
  const st = priceStatus(car);
  const good = st.badge === 'Good value' || st.badge === 'Great price' || st.badge === 'Within market';
  // comparables: same make first, then the closest prices
  const comps = CARS.filter((c) => c.id !== car.id)
    .sort((a, b) => (b.make === car.make) - (a.make === car.make) || Math.abs(a.price - car.price) - Math.abs(b.price - car.price))
    .slice(0, 2);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Price Analysis" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Card>
          <T v="bodySemi">Car summary</T>
          <T v="caption" style={{ marginTop: 4 }}>{car.name} {car.year} • {car.trans} • {car.km.toLocaleString()} km • {car.city}</T>
        </Card>
        <Card style={s.rowCard}>
          <View>
            <T v="caption">Asking price</T>
            <T v="h1">PKR {car.price} Lacs</T>
          </View>
          <View style={[s.pill, !good && { backgroundColor: colors.warnBg }]}><T v="bodySemi" color={good ? colors.success : colors.warn}>{st.badge}</T></View>
        </Card>
        <Card>
          <T v="bodySemi" style={{ marginBottom: 10 }}>Market position</T>
          <View style={s.labels}><T v="caption">Below</T><T v="bodySemi" color={colors.primary}>Typical</T><T v="caption">Above</T></View>
          <View style={s.gauge} accessibilityLabel={`${st.label}. Asking price ${car.price} lacs, typical range ${car.range[0]} to ${car.range[1]} lacs.`}>
            <View style={[s.seg, { backgroundColor: '#2563eb' }]} />
            <View style={[s.seg, { backgroundColor: '#16a34a' }]} />
            <View style={[s.seg, { backgroundColor: '#d97706' }]} />
            <View style={[s.marker, { left: `${Math.round((1 / 3 + st.pos / 3) * 100)}%` }]} />
          </View>
          <View style={s.labels}><T v="caption">PKR {car.range[0]} L</T><T v="caption">PKR {car.range[1]} L</T></View>
        </Card>
        <Card style={s.rowCard}>
          <View><T v="caption">Status</T><T v="bodySemi">{st.label}</T></View>
          <View style={[s.pill, !good && { backgroundColor: colors.warnBg }]}><T v="bodySemi" color={good ? colors.success : colors.warn}>{good ? '✓ ' : '! '}{st.badge}</T></View>
        </Card>
        <Card>
          <T v="bodySemi">Pricing note</T>
          <T v="caption" style={{ marginTop: 4 }}>
            {good ? 'The asking price is close to the typical market range. Compare similar listings before contacting the seller.'
              : 'The asking price is on the high side for this model. Use the comparables below when you talk to the seller.'}
          </T>
        </Card>
        <Card>
          <View style={s.labels}><T v="bodySemi">Comparables</T><T v="caption">{comps.length} nearby listings</T></View>
          {comps.map((c) => (
            <View key={c.id} style={[s.labels, { marginTop: 8 }]}>
              <T v="body" style={{ flex: 1 }}>{c.short} {c.year} • {c.city}</T>
              <T v="bodySemi">PKR {c.price} L</T>
            </View>
          ))}
        </Card>
        <Button variant="secondary" label="← Back to car details" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  rowCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pill: { backgroundColor: colors.successBg, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gauge: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'visible', marginVertical: 10 },
  seg: { flex: 1, height: 12 },
  marker: { position: 'absolute', top: -6, width: 24, height: 24, marginLeft: -12, borderRadius: 12, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.text },
});
