import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { colors, radius } from '../theme';
import { Button, CarPhoto, Empty, Field, Header, T } from '../components/UI';
import { getCar } from '../data/cars';
import { useStore } from '../store';

const QUICK = ['Is the original smart card ready?', 'Can my mechanic inspect it?'];
const START = 'Salam, I saw your car on CarWise and would like to arrange an inspection this evening.';
const phoneOk = (v) => /^03\d{2}-?\d{7}$/.test(v.replace(/\s/g, ''));
const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

// S17 Contact Seller
export default function Contact({ navigation, route }) {
  const { user, online, L } = useStore();
  const car = getCar(route.params.id);
  const [msg, setMsg] = useState(START);
  const [contact, setContact] = useState(user?.email ?? '');
  const [errs, setErrs] = useState({});
  const [state, setState] = useState('form'); // form | sending | sent

  const send = () => {
    const e = {};
    if (!msg.trim()) e.msg = 'Add a message first. Tap a quick question or type your own.';
    else if (msg.trim().length < 10) e.msg = 'Your message is very short. Please add a little more detail.';
    if (!contact.trim()) e.contact = 'Add your phone or email so the seller can reply.';
    else if (!phoneOk(contact.trim()) && !emailOk(contact.trim())) e.contact = 'Use a phone like 0300-1234567 or an email like you@example.com.';
    if (!e.msg && !e.contact && !online) e.form = "You're offline, so your message wasn't sent. Check your connection and try again.";
    setErrs(e);
    if (Object.keys(e).length) return;
    setState('sending');
    setTimeout(() => setState('sent'), 900); // mock send - there is no real server
  };

  if (state === 'sent') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
        <Header title="Contact Seller" />
        <Empty icon="✅" title="Message sent!" text={`The seller of the ${car.name} ${car.year} will reply to ${contact}. You can keep browsing in the meantime.`}
          actionLabel="Back to Home" onAction={() => navigation.popToTop()} secondLabel="Back to car" onSecond={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Contact Seller" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <View style={s.summary}>
            <View style={{ width: 96 }}><CarPhoto car={car} height={80} /></View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <T v="bodySemi">To: seller of {car.name} {car.year}</T>
              <T v="price">PKR {car.price} Lacs</T>
              <T v="caption">{car.km.toLocaleString()} km · {car.trans} · {car.city}</T>
            </View>
          </View>
          <T v="h2" style={{ marginTop: 16, marginBottom: 8 }}>Quick questions</T>
          {QUICK.map((q) => (
            <Pressable key={q} style={({ pressed }) => [s.quick, pressed && { backgroundColor: colors.primarySoft }]} accessibilityRole="button"
              onPress={() => { setErrs({}); setMsg((m) => (m.includes(q) ? m : (m.trim() ? m.trim() + ' ' : '') + q)); }}>
              <T v="bodySemi" color={colors.primary}>+ {q}</T>
            </Pressable>
          ))}
          <View style={s.msgRow}>
            <T v="h2">{L('Your message', 'آپ کا پیغام')}</T>
            <Button small variant="text" label="Clear message" onPress={() => setMsg('')} />
          </View>
          <Field label="Message to the seller" value={msg} onChangeText={(t) => { setMsg(t); setErrs((e) => ({ ...e, msg: null })); }} multiline
            placeholder="Write your message…" error={errs.msg} />
          <Field label="Your phone or email" value={contact} onChangeText={(t) => { setContact(t); setErrs((e) => ({ ...e, contact: null })); }}
            placeholder="0300-1234567 or you@example.com" autoCapitalize="none" error={errs.contact}
            hint="The seller uses this to reply to you." />
          {errs.form ? <View style={s.errBox}><T v="body" color={colors.danger}>⚠ {errs.form}</T></View> : null}
          <Button label="Send inquiry →" loading={state === 'sending'} onPress={send} style={{ marginTop: 6 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  summary: { flexDirection: 'row', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, alignItems: 'center' },
  quick: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, minHeight: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 8, paddingHorizontal: 12 },
  msgRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  errBox: { backgroundColor: colors.dangerBg, borderRadius: radius.card, padding: 12, marginBottom: 12 },
});
