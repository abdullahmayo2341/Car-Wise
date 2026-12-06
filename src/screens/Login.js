import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { Button, Field, Header, T } from '../components/UI';
import { useStore, DEMO_USER } from '../store';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

// S3 Login / Sign-up
export default function Login({ navigation, route }) {
  const { login, setUser, online, showDialog } = useStore();
  const back = route.params?.back; // opened from a "Log in first" dialog
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errs, setErrs] = useState({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);

  const done = () => (back && navigation.canGoBack() ? navigation.goBack() : navigation.reset({ index: 0, routes: [{ name: 'Home' }] }));

  const submit = () => {
    const e = {};
    if (!email.trim()) e.email = 'Please enter your email.';
    else if (!emailOk(email.trim())) e.email = "That email doesn't look right. Example: name@example.com";
    if (!pw) e.pw = 'Please enter your password.';
    else if (tab === 'signup' && pw.length < 6) e.pw = 'Use at least 6 characters.';
    setErrs(e);
    setFormErr('');
    if (Object.keys(e).length) return;
    if (!online) { setFormErr("You're offline. Check your connection and try again."); return; }
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const em = email.trim().toLowerCase();
      if (tab === 'login' && !(em === DEMO_USER.email && pw === DEMO_USER.password)) {
        setFormErr('Email or password is wrong. Try the demo account shown below.');
        return;
      }
      login(em);
      done();
    }, 700);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Header title="CarWise" onBack={navigation.canGoBack() ? () => navigation.goBack() : null} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
          <View style={s.tabs}>
            {[['login', 'Log In'], ['signup', 'Sign Up']].map(([k, l]) => (
              <Pressable key={k} onPress={() => { setTab(k); setErrs({}); setFormErr(''); }} style={[s.tab, tab === k && s.tabOn]}
                accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
                <T v="bodySemi" color={tab === k ? colors.white : colors.slate}>{l}</T>
              </Pressable>
            ))}
          </View>
          <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
            placeholder="name@example.com" error={errs.email} />
          <Field label="Password" value={pw} onChangeText={setPw} secureTextEntry={!showPw} placeholder="Your password" error={errs.pw}
            hint={tab === 'signup' ? 'At least 6 characters.' : null} />
          <View style={s.pwRow}>
            <Pressable onPress={() => setShowPw(!showPw)} style={s.link} accessibilityRole="button">
              <T v="bodySemi" color={colors.primary}>{showPw ? 'Hide password' : 'Show password'}</T>
            </Pressable>
            {tab === 'login' ? (
              <Pressable style={s.link} accessibilityRole="button"
                onPress={() => showDialog({ title: 'Forgot your password?', message: 'Password reset is not available in this version. Please use the demo account below.', confirmLabel: 'OK' })}>
                <T v="bodySemi" color={colors.primary}>Forgot password?</T>
              </Pressable>
            ) : null}
          </View>
          {formErr ? <View style={s.errBox}><T v="body" color={colors.danger}>⚠ {formErr}</T></View> : null}
          <Button label={tab === 'login' ? 'Log In' : 'Create account'} loading={busy} onPress={submit} />
          <T v="caption" center style={{ marginVertical: 14 }}>OR</T>
          <Button variant="secondary" label="Continue as guest buyer →" onPress={() => { setUser(null); done(); }} />
          <T v="caption" center style={{ marginTop: 14 }}>You only need an account to save cars, contact sellers and sell.</T>
          <View style={s.demo}>
            <T v="bodySemi" color={colors.warn} center>Demo login: {DEMO_USER.email} / {DEMO_USER.password}</T>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.bgSoft, borderRadius: radius.pill, padding: 4, marginBottom: 20 },
  tab: { flex: 1, height: TOUCH, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.primary },
  pwRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8, marginBottom: 8 },
  link: { minHeight: TOUCH, justifyContent: 'center' },
  errBox: { backgroundColor: colors.dangerBg, borderRadius: radius.card, padding: 12, marginBottom: 12 },
  demo: { backgroundColor: colors.warnBg, borderRadius: radius.card, padding: 12, marginTop: 18 },
});
