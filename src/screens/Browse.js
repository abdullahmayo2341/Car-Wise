import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors, radius } from '../theme';
import { CarCard, Chip, Empty, Header, LoadState, T } from '../components/UI';
import CompareTray from '../components/CompareTray';
import { CARS } from '../data/cars';
import { quickPercent } from '../scoring';
import { useStore } from '../store';
import { useLoad } from '../api';

const MAKES = ['All', ...Array.from(new Set(CARS.map((c) => c.make)))];
const TRANS = ['Any', 'Automatic', 'Manual'];
const SORTS = ['Price', 'Year', 'Mileage'];

// S11 Browse All Cars
export default function Browse({ navigation }) {
  const { compare, toggleCompare, showDialog } = useStore();
  const { status, retry } = useLoad();
  const [make, setMake] = useState('All');
  const [trans, setTrans] = useState('Any');
  const [sort, setSort] = useState('Price');

  const list = useMemo(() => {
    let l = CARS.filter((c) => (make === 'All' || c.make === make) && (trans === 'Any' || c.trans === trans));
    if (sort === 'Price') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'Year') l = [...l].sort((a, b) => b.year - a.year);
    if (sort === 'Mileage') l = [...l].sort((a, b) => a.km - b.km);
    return l;
  }, [make, trans, sort]);

  const tick = (id) => {
    if (!toggleCompare(id)) showDialog({ title: 'Compare tray is full', message: 'You can compare up to 4 cars. Remove one from the tray first.', confirmLabel: 'OK' });
  };
  const row = (items, val, set) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{items.map((i) => <Chip key={i} label={i} selected={val === i} onPress={() => set(i)} />)}</View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Browse All Cars" onBack={() => navigation.goBack()} />
      {status !== 'ok' ? <LoadState status={status} retry={retry} navigation={navigation} /> : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.filters}>
            <T v="h2" style={{ marginBottom: 4 }}>Filters</T>
            <T v="caption" style={s.lbl}>Make</T>{row(MAKES, make, setMake)}
            <T v="caption" style={s.lbl}>Transmission</T>{row(TRANS, trans, setTrans)}
            <T v="caption" style={s.lbl}>Sort by</T>{row(SORTS, sort, setSort)}
          </View>
          <T v="h2" style={{ marginVertical: 14 }}>Available cars ({list.length})</T>
          {list.length === 0 ? (
            <Empty title="No cars found" text="No car matches these filters. Try a different make or transmission."
              actionLabel="Clear filters" onAction={() => { setMake('All'); setTrans('Any'); }} />
          ) : list.map((car) => (
            <CarCard key={car.id} car={car} percent={quickPercent(car)}
              onOpen={() => navigation.navigate('Details', { id: car.id, percent: quickPercent(car) })}
              onWhy={() => navigation.navigate('Breakdown', { id: car.id })}
              compared={compare.includes(car.id)} onCompare={() => tick(car.id)} />
          ))}
        </ScrollView>
      )}
      {status === 'ok' && compare.length > 0 ? <CompareTray ids={compare} onRemove={toggleCompare} onCompare={() => navigation.navigate('Compare')} /> : null}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  filters: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14 },
  lbl: { marginVertical: 6 },
});
