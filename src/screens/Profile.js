import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Switch } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, Card, Chip, Field, Header, T } from '../components/UI';
import { useStore, TEXT_SIZES } from '../store';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

// S20 Profile & Settings
export default function Profile({ navigation }) {
  const { user, setUser, logout, textSize, setTextSize, urdu, setUrdu, demo, setDemo, showDialog, showToast } = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errs, setErrs] = useState({});

  const saveProfile = () => {
    const e = {};
    if (!name.trim()) e.name = 'Please enter your name.';
    if (!emailOk(email.trim())) e.email = "That email doesn't look right. Example: name@example.com";
    setErrs(e);
    if (Object.keys(e).length) return;
    setUser({ ...user, name: name.trim(), email: email.trim().toLowerCase() });
    setEditing(false);
    showToast({ message: 'Profile updated.' });
  };
  const askLogout = () => showDialog({
    title: 'Log out of CarWise?',
    message: 'Your saved cars stay on your account. You can log back in whenever you like.',
    cancelLabel: 'Stay logged in', confirmLabel: 'Log out',
    onConfirm: () => { logout(); navigation.reset({ index: 0, routes: [{ name: 'Login' }] }); },
  });
  const Toggle = ({ label, help, value, onChange }) => (
    <View style={s.toggle}>
      <View style={{ flex: 1, marginRight: 12 }}><T v="bodySemi">{label}</T>{help ? <T v="caption">{help}</T> : null}</View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border2 }} thumbColor={colors.white} accessibilityLabel={label} />
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="Profile & Settings" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        {user ? (
          <Card>
            <T v="h2">Account profile</T>
            {!editing ? (
              <>
                <T v="h1" style={{ marginTop: 6 }}>{user.name || 'CarWise user'}</T>
                <T v="caption">{user.email}</T>
                <Button variant="secondary" small label="Edit profile" onPress={() => { setName(user.name || ''); setEmail(user.email); setErrs({}); setEditing(true); }} style={{ marginTop: 12 }} />
              </>
            ) : (
              <View style={{ marginTop: 10 }}>
                <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" error={errs.name} />
                <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errs.email} />
                <View style={{ flexDirection: 'row' }}>
                  <Button small variant="secondary" label="Cancel" onPress={() => setEditing(false)} style={{ flex: 1, marginRight: 8 }} />
                  <Button small label="Save profile" onPress={saveProfile} style={{ flex: 1 }} />
                </View>
              </View>
            )}
          </Card>
        ) : (
          <Card>
            <T v="h2">You're browsing as a guest</T>
            <T v="caption" style={{ marginTop: 4 }}>Log in to save cars, contact sellers and sell your car.</T>
            <Button small label="Log in" onPress={() => navigation.navigate('Login', { back: true })} style={{ marginTop: 12 }} />
          </Card>
        )}

        <Card>
          <T v="h2">Accessibility & display</T>
          <T v="caption" style={{ marginTop: 4, marginBottom: 8 }}>Choose a comfortable text size. Screens grow as the text gets bigger.</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {TEXT_SIZES.map((t) => <Chip key={t.key} label={`${t.label} ${t.pct}`} selected={textSize === t.key} onPress={() => setTextSize(t.key)} />)}
          </View>
          <View style={s.inner}>
            <T v="h2">Reading preview</T>
            <T v="body" style={{ marginTop: 4 }}>Compare cars clearly and choose with confidence.</T>
          </View>
        </Card>

        <Card>
          <T v="h2">Language & key terms</T>
          <Pressable onPress={() => setUrdu(!urdu)} style={({ pressed }) => [s.urdu, pressed && { backgroundColor: colors.primarySoft }]}
            accessibilityRole="switch" accessibilityState={{ checked: urdu }}>
            <T v="bodySemi" color={colors.primary}>{urdu ? '✓ Urdu key labels: On' : '☐ Urdu key labels: Off'}</T>
          </Pressable>
          <T v="caption" style={{ marginTop: 8 }}>Key label preview</T>
          <T v="body">{urdu ? 'Price / قیمت      Budget / بجٹ' : 'Price      Budget'}</T>
        </Card>

        {user ? (
          <Card>
            <T v="h2">Account session</T>
            <Button variant="text" label="Log out" onPress={askLogout} style={{ marginTop: 4 }} />
          </Card>
        ) : null}

        <Button variant="secondary" label="Help / How scores work" onPress={() => navigation.navigate('Help')} style={{ marginBottom: 16 }} />

        <Card>
          <T v="h2">Testing tools</T>
          <T v="caption" style={{ marginTop: 4, marginBottom: 4 }}>For testing and the demo video only. They show the error screens without turning off your Wi-Fi.</T>
          <Toggle label="Pretend there is no internet" help="Browse and results show the “You're offline” screen." value={demo.offline} onChange={(v) => setDemo((d) => ({ ...d, offline: v }))} />
          <Toggle label="Pretend the server fails" help="Browse and results show “That didn't load”." value={demo.server} onChange={(v) => setDemo((d) => ({ ...d, server: v }))} />
          <Toggle label="Expire my session" help="Your next save or contact asks you to log in again." value={demo.session} onChange={(v) => setDemo((d) => ({ ...d, session: v }))} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  inner: { backgroundColor: colors.white, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: 14, marginTop: 4 },
  urdu: { minHeight: TOUCH, borderWidth: 2, borderColor: colors.primary, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center', marginTop: 10, backgroundColor: colors.white },
  toggle: { flexDirection: 'row', alignItems: 'center', minHeight: 56, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 8 },
});
