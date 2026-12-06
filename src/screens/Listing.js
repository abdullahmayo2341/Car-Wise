import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Image, Linking, KeyboardAvoidingView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius, TOUCH } from '../theme';
import { Button, Chip, Field, Header, T } from '../components/UI';
import { ListingThumb } from './Seller';
import { useStore } from '../store';

const BODY = ['Original / Genuine', 'Partial repaint', 'Full repaint'];
const TYRES = ['New (90%+)', 'Good (70%+)', 'Need replacing'];
const HISTORY = ['Complete record', 'Partial record', 'No record'];
const EMPTY = { make: '', year: '', price: '', km: '', trans: 'Automatic', city: '', body: BODY[0], tyres: TYRES[1], history: HISTORY[0], photos: [] };
const MAX_MB = 5;

// S19 Create / Edit Listing
export default function Listing({ navigation, route }) {
  const { listings, saveListing, draft, setDraft, showDialog, showToast, L } = useStore();
  const editing = listings.find((l) => l.id === route.params?.id);
  const [f, setF] = useState(editing ? { ...editing } : draft ? { ...EMPTY, ...draft } : EMPTY);
  const [errs, setErrs] = useState({});
  const [preview, setPreview] = useState(false);
  const set = (k) => (v) => { setF((o) => ({ ...o, [k]: v })); setErrs((e) => ({ ...e, [k]: null })); setPreview(false); };

  const validate = () => {
    const e = {};
    const year = Number(f.year), price = Number(f.price), km = Number(String(f.km).replace(/,/g, ''));
    const thisYear = new Date().getFullYear();
    if (!f.make.trim()) e.make = 'Enter the make and model, e.g. Suzuki Alto VXL.';
    if (!f.year) e.year = 'Enter the model year.';
    else if (!/^\d{4}$/.test(f.year) || year < 1980 || year > thisYear) e.year = `Use a year between 1980 and ${thisYear}.`;
    if (!f.price) e.price = 'Price is required. Enter a number in lacs, e.g. 26.5.';
    else if (isNaN(price) || price <= 0 || price > 1000) e.price = 'Enter the price in lacs as a number, e.g. 26.5.';
    if (!f.km) e.km = 'Enter the mileage in km.';
    else if (isNaN(km) || km < 0 || km > 1000000) e.km = 'Enter the mileage as a number, e.g. 42000.';
    if (!f.city.trim()) e.city = 'Enter the city where the car is.';
    if (f.photos.length === 0) e.photos = 'Add at least one photo so buyers can see the car.';
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const addPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showDialog({
          title: 'Photo access is turned off',
          message: "To add pictures of your car, CarWise needs permission to use your photos. You can turn this on in your phone's Settings.",
          cancelLabel: 'Not now', confirmLabel: 'Open Settings', onConfirm: () => Linking.openSettings(),
        });
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled || !res.assets?.length) return;
      const a = res.assets[0];
      if (a.fileSize && a.fileSize > MAX_MB * 1024 * 1024) {
        setErrs((e) => ({ ...e, photos: `That photo is over ${MAX_MB} MB. Please choose a smaller one.` }));
        return;
      }
      setF((o) => ({ ...o, photos: [...o.photos, a.uri].slice(0, 2) }));
      setErrs((e) => ({ ...e, photos: null }));
    } catch (err) {
      showDialog({ title: "Couldn't open your photos", message: 'Something went wrong while opening your photos. Please try again.', confirmLabel: 'OK' });
    }
  };
  const removePhoto = (i) => setF((o) => ({ ...o, photos: o.photos.filter((_, k) => k !== i) }));

  const saveDraft = () => {
    if (editing) return;
    setDraft(f);
    showToast({ message: 'Draft saved. You can finish it later.' });
  };
  const doPreview = () => { if (validate()) setPreview(true); };
  const publish = () => {
    const l = { ...f, id: editing ? editing.id : `L${Date.now()}`, status: 'Published' };
    saveListing(l);
    if (!editing) setDraft(null);
    showToast({ message: editing ? 'Changes saved.' : 'Your listing is live! Buyers can see it now.' });
    navigation.goBack();
  };

  const chipRow = (items, k) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>{items.map((i) => <Chip key={i} label={i} selected={f[k] === i} onPress={() => set(k)(i)} />)}</View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title={editing ? 'Edit Listing' : 'Create Listing'} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <T v="h2" style={{ marginBottom: 12 }}>Basic specifications</T>
          <Field label={L('Make / model', 'ماڈل')} value={f.make} onChangeText={set('make')} placeholder="e.g. Suzuki Alto VXL" autoCapitalize="words" error={errs.make} />
          <View style={s.two}>
            <Field style={{ flex: 1, marginRight: 8 }} label={L('Year', 'سال')} value={f.year} onChangeText={set('year')} keyboardType="number-pad" maxLength={4} placeholder="2021" error={errs.year} />
            <Field style={{ flex: 1 }} label={L('Price (lacs)', 'قیمت')} value={f.price} onChangeText={set('price')} keyboardType="decimal-pad" placeholder="26.5" error={errs.price} />
          </View>
          <Field label={L('Mileage (km)', 'مائلیج')} value={String(f.km)} onChangeText={set('km')} keyboardType="number-pad" placeholder="42000" error={errs.km} />
          <T v="bodySemi" style={{ marginBottom: 6 }}>{L('Transmission', 'گیئر')}</T>
          {chipRow(['Automatic', 'Manual'], 'trans')}
          <Field label={L('City', 'شہر')} value={f.city} onChangeText={set('city')} placeholder="e.g. Lahore" autoCapitalize="words" error={errs.city} />
          <T v="h2" style={{ marginVertical: 12 }}>Condition · required</T>
          <T v="bodySemi" style={{ marginBottom: 6 }}>{L('Body paint', 'باڈی پینٹ')}</T>{chipRow(BODY, 'body')}
          <T v="bodySemi" style={{ marginBottom: 6 }}>{L('Tyres', 'ٹائر')}</T>{chipRow(TYRES, 'tyres')}
          <T v="bodySemi" style={{ marginBottom: 6 }}>{L('Service history', 'سروس ریکارڈ')}</T>{chipRow(HISTORY, 'history')}
          <T v="h2" style={{ marginVertical: 12 }}>Photos · at least one</T>
          <View style={{ flexDirection: 'row' }}>
            {[0, 1].map((i) => (f.photos[i] ? (
              <Pressable key={i} onPress={() => removePhoto(i)} style={s.tile} accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`}>
                {f.photos[i].startsWith('file') || f.photos[i].startsWith('http') || f.photos[i].startsWith('content')
                  ? <Image source={{ uri: f.photos[i] }} style={s.img} /> : <ListingThumb photo={f.photos[i]} size={86} />}
                <T v="caption" style={{ marginTop: 4 }}>Tap to remove</T>
              </Pressable>
            ) : (
              <Pressable key={i} onPress={addPhoto} style={({ pressed }) => [s.tile, s.addTile, errs.photos && i === 0 && { borderColor: colors.danger }, pressed && { backgroundColor: colors.primarySoft }]}
                accessibilityRole="button" accessibilityLabel="Add a photo">
                <T v="bodySemi" color={colors.primary}>+ Add photo</T>
                <T v="caption">No photo selected</T>
              </Pressable>
            )))}
          </View>
          {errs.photos ? <T v="body" color={colors.danger} style={{ marginTop: 6 }}>⚠ {errs.photos}</T> : <T v="caption" style={{ marginTop: 6 }}>Up to 2 photos, {MAX_MB} MB each.</T>}

          {preview ? (
            <View style={s.preview}>
              <T v="h2">Preview</T>
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <ListingThumb photo={f.photos[0]} size={86} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <T v="bodySemi">{f.make} {f.year}</T>
                  <T v="price">PKR {f.price} Lacs</T>
                  <T v="caption">{Number(String(f.km).replace(/,/g, '')).toLocaleString()} km · {f.trans} · {f.city}</T>
                </View>
              </View>
              <T v="caption" style={{ marginTop: 8 }}>Body: {f.body} · Tyres: {f.tyres} · Service: {f.history}</T>
              <View style={{ flexDirection: 'row', marginTop: 12 }}>
                <Button small variant="secondary" label="Keep editing" onPress={() => setPreview(false)} style={{ flex: 1, marginRight: 8 }} />
                <Button small label={editing ? 'Save changes' : 'Publish'} onPress={publish} style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', marginTop: 16 }}>
              {!editing ? <Button variant="secondary" label="Save draft" onPress={saveDraft} style={{ flex: 1, marginRight: 8 }} /> : null}
              <Button label="Preview listing" onPress={doPreview} style={{ flex: 1 }} />
            </View>
          )}
          {Object.values(errs).some(Boolean) && !preview ? <T v="body" color={colors.danger} style={{ marginTop: 10 }}>⚠ Please fix the highlighted fields above.</T> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  two: { flexDirection: 'row' },
  tile: { flex: 1, minHeight: 120, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center', padding: 8, marginRight: 8 },
  addTile: { borderStyle: 'dashed', borderColor: colors.fieldBorder, minHeight: TOUCH * 2 },
  img: { width: 86, height: 86, borderRadius: radius.card },
  preview: { backgroundColor: colors.primarySoft, borderWidth: 2, borderColor: colors.primary, borderRadius: radius.card, padding: 14, marginTop: 16 },
});
