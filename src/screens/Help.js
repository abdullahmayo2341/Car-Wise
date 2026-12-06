import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { colors, radius, font, TOUCH } from '../theme';
import { Button, Chip, Empty, Header, T } from '../components/UI';
import { useStore } from '../store';

const TOPICS = [
  { key: 'match', title: 'How match % is calculated', summary: 'Your needs filter cars first; priorities then decide the score.',
    body: 'First we remove cars that are over your budget or have the wrong seats or gearbox. Each car left gets points: rating (1–5) × weight. Your 1st priority counts ×3, 2nd ×2 and 3rd ×1. Score % = points ÷ maximum points. Example: 5×3 + 4×2 + 4×1 = 27 of 30 = 90%.' },
  { key: 'price', title: 'Price range indicator', summary: 'Compare asking prices for the same model and nearby model years.',
    body: 'The typical range comes from similar listings. Below the range is a great price, inside it is fair, and above it means you should ask for a discount. Always check the car and its papers before you pay.' },
  { key: 'sample', title: 'Prototype data disclaimer', summary: 'Sample listings and ratings; no verified valuations.',
    body: 'CarWise uses sample listings with example 1–5 ratings. Buyer and seller details are fictional. Match scores and price ranges show how the design works; they are not verified market, legal or mechanical valuations.' },
];
const FILTERS = [['all', 'All topics'], ['match', 'Match score'], ['price', 'Price'], ['sample', 'Sample data']];

// S21 Help / How Scores Work
export default function Help({ navigation }) {
  const { scale } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState({ match: true });
  const query = q.trim().toLowerCase();
  const list = TOPICS.filter((t) => (filter === 'all' || t.key === filter) &&
    (!query || `${t.title} ${t.summary} ${t.body}`.toLowerCase().includes(query)));
  const clear = () => { setQ(''); setFilter('all'); };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Help" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={s.searchRow}>
          <View style={s.search}>
            <T v="h2" color={colors.muted}>⌕</T>
            <TextInput value={q} onChangeText={setQ} placeholder="Search help topics…" placeholderTextColor={colors.muted}
              style={[s.input, { fontSize: 16 * scale }]} accessibilityLabel="Search help topics" returnKeyType="search" />
          </View>
          {q ? <Button small variant="text" label="Clear" onPress={() => setQ('')} style={{ marginLeft: 4 }} /> : null}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
          {FILTERS.map(([k, l]) => <Chip key={k} label={l} selected={filter === k} onPress={() => setFilter(k)} />)}
        </View>
        <T v="caption" style={{ marginVertical: 8 }}>{list.length} {list.length === 1 ? 'topic found' : 'topics · choose a guide'}</T>
        {list.length === 0 ? (
          <Empty icon="🔍" title="No matching topics" text={`Nothing matches “${q}”. Try a shorter word like “price” or “score”.`}
            actionLabel="Clear search" onAction={clear} style={{ marginTop: 0 }} />
        ) : list.map((t) => (
          <View key={t.key} style={s.card}>
            <Pressable onPress={() => setOpen((o) => ({ ...o, [t.key]: !o[t.key] }))} style={s.head}
              accessibilityRole="button" accessibilityState={{ expanded: !!open[t.key] }}>
              <T v="h2" color={colors.primary} style={{ flex: 1 }}>{t.title}</T>
              <T v="h1" color={colors.primary}>{open[t.key] ? '−' : '+'}</T>
            </Pressable>
            <T v="caption">{t.summary}</T>
            {open[t.key] ? <T v="body" style={{ marginTop: 8 }}>{t.body}</T> : null}
          </View>
        ))}
        <Button variant="secondary" label="Back" onPress={() => navigation.goBack()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center' },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.fieldBorder, borderRadius: radius.card, paddingHorizontal: 12, minHeight: TOUCH + 4 },
  input: { flex: 1, marginLeft: 8, fontFamily: font.regular, color: colors.text, minHeight: TOUCH },
  card: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: 14, paddingBottom: 14, marginBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH + 8 },
});
