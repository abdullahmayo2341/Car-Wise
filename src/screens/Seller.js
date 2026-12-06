import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { colors, radius } from '../theme';
import { Button, CarPhoto, Empty, Header, T } from '../components/UI';
import { getCar } from '../data/cars';
import { useStore } from '../store';

export function ListingThumb({ photo, size = 80 }) {
  const car = getCar(photo);
  if (car) return <View style={{ width: size }}><CarPhoto car={car} height={size} /></View>;
  if (photo) return <Image source={{ uri: photo }} style={{ width: size, height: size, borderRadius: radius.card }} />;
  return <View style={{ width: size, height: size, borderRadius: radius.card, backgroundColor: colors.bgSoft, alignItems: 'center', justifyContent: 'center' }}><T v="h1">🚗</T></View>;
}

// S18 Seller Dashboard
export default function Seller({ navigation }) {
  const { user, listings, deleteListing, saveListing, inquiries, markRead, showDialog, showToast, needAccount } = useStore();
  const [open, setOpen] = useState({});
  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
        <Header title="Seller Dashboard" onBack={() => navigation.goBack()} />
        <Empty icon="🔒" title="Log in to sell" text="Sellers need an account to manage listings and read buyer messages."
          actionLabel="Log in" onAction={() => navigation.navigate('Login', { back: true })} />
      </SafeAreaView>
    );
  }
  const askDelete = (l) => showDialog({
    title: 'Delete this listing?',
    message: `Buyers won't see your ${l.make} anymore. This can't be undone.`,
    cancelLabel: 'Cancel', confirmLabel: 'Delete', danger: true,
    onConfirm: () => { deleteListing(l.id); showToast({ message: 'Listing deleted', actionLabel: 'Undo', onAction: () => saveListing(l) }); },
  });
  const unread = inquiries.filter((q) => !q.read).length;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Seller Dashboard" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Button label="+ Create new listing" onPress={() => needAccount(navigation, 'create a listing') && navigation.navigate('Listing', {})} />
        <T v="h2" style={{ marginTop: 20, marginBottom: 10 }}>My active listings ({listings.length})</T>
        {listings.length === 0 ? (
          <View style={s.card}>
            <T v="bodySemi">You have no listings right now.</T>
            <T v="caption" style={{ marginTop: 4 }}>Create a listing to start getting messages from buyers.</T>
          </View>
        ) : listings.map((l) => (
          <View key={l.id} style={s.card}>
            <View style={{ flexDirection: 'row' }}>
              <ListingThumb photo={l.photos[0]} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <T v="bodySemi">{l.make} {l.year}</T>
                <T v="price">PKR {l.price} Lacs</T>
                <T v="caption">{Number(l.km).toLocaleString()} km · {l.trans} · {l.city}</T>
                <T v="bodySemi" color={l.status === 'Published' ? colors.primary : colors.warn}>● {l.status}</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Button small variant="secondary" label="Edit listing" onPress={() => navigation.navigate('Listing', { id: l.id })} style={{ flex: 1, marginRight: 8 }} />
              <Button small variant="text" label="Delete listing" onPress={() => askDelete(l)} style={{ flex: 1 }} />
            </View>
          </View>
        ))}
        <T v="h2" style={{ marginTop: 12, marginBottom: 10 }}>Received buyer inquiries ({inquiries.length}){unread ? ` · ${unread} new` : ''}</T>
        {inquiries.map((q) => (
          <View key={q.id} style={s.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="bodySemi">{q.name}</T>
              {!q.read ? <T v="bodySemi" color={colors.primary}>● New</T> : <T v="caption">Read</T>}
            </View>
            <T v="caption">{q.time} · {q.car}</T>
            <T v="body" style={{ marginTop: 6 }}>{open[q.id] ? q.full : `“${q.short}”`}</T>
            <Button small variant="secondary" label={open[q.id] ? 'Show less' : 'Read full message'} style={{ marginTop: 10 }}
              onPress={() => { setOpen((o) => ({ ...o, [q.id]: !o[q.id] })); markRead(q.id); }} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, marginBottom: 12 },
});
