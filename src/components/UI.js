import React, { useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, PanResponder, TextInput, Image, Modal, ActivityIndicator,
} from 'react-native';
import { colors, radius, font, type, TOUCH } from '../theme';
import { useStore } from '../store';

// ---------- Text that follows the type scale and the user's text-size setting ----------
export function T({ v = 'body', style, color, center, children, ...p }) {
  const { scale } = useStore();
  const flat = StyleSheet.flatten([type[v], style]) || {};
  const size = (flat.fontSize || 16) * scale;
  return (
    <Text
      style={[type[v], color ? { color } : null, center ? { textAlign: 'center' } : null, style, { fontSize: size, lineHeight: Math.round(size * 1.35) }]}
      {...p}
    >
      {children}
    </Text>
  );
}

// ---------- Top bar: back arrow (48x48) + centred title of the active screen ----------
export function Header({ title, onBack, right }) {
  return (
    <View style={s.header}>
      <View style={s.side}>
        {onBack ? (
          <Pressable onPress={onBack} style={s.back} accessibilityRole="button" accessibilityLabel="Go back">
            <Text style={s.backTxt}>←</Text>
          </Pressable>
        ) : null}
      </View>
      <T v="h1" style={s.headerTitle} numberOfLines={1} accessibilityRole="header">{title}</T>
      <View style={[s.side, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

// ---------- Button: primary / secondary / text / danger · default, pressed, disabled, loading ----------
export function Button({ label, onPress, variant = 'primary', disabled, loading, style, small, accessibilityLabel }) {
  const off = disabled || loading;
  const look = {
    primary: { bg: colors.primary, bgP: colors.primaryDark, fg: colors.white, border: null },
    secondary: { bg: colors.white, bgP: colors.primarySoft, fg: colors.primary, border: colors.primary },
    text: { bg: 'transparent', bgP: colors.primarySoft, fg: colors.primary, border: null },
    danger: { bg: colors.danger, bgP: '#991b1b', fg: colors.white, border: null },
  }[variant === 'outline' ? 'secondary' : variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [
        s.btn,
        small && { height: TOUCH },
        { backgroundColor: pressed ? look.bgP : look.bg },
        look.border ? { borderWidth: 2, borderColor: look.border } : null,
        disabled && !loading && { backgroundColor: variant === 'text' ? 'transparent' : colors.disabled, borderColor: colors.disabled },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={look.fg} style={{ marginRight: 10 }} /> : null}
      <T v="button" color={disabled && !loading ? colors.slate : look.fg} style={small ? { fontSize: 16 } : null} numberOfLines={1}>
        {loading ? 'Please wait…' : label}
      </T>
    </Pressable>
  );
}

export function Option({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [s.option, selected && s.optionSel, pressed && !selected && { backgroundColor: colors.primarySoft }]}>
      <T v={selected ? 'bodySemi' : 'body'} color={selected ? colors.white : colors.text}>{selected ? '✓  ' : ''}{label}</T>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [s.chip, selected && s.chipSel, pressed && !selected && { backgroundColor: colors.primarySoft }]}>
      <T v="bodySemi" color={selected ? colors.white : colors.text}>{selected ? '✓ ' : ''}{label}</T>
    </Pressable>
  );
}

export function StepProgress({ step }) {
  return (
    <View>
      <T v="caption" style={{ fontFamily: font.semi, marginBottom: 6 }}>Step {step} of 3</T>
      <View style={s.track}><View style={[s.fill, { width: `${(step / 3) * 100}%` }]} /></View>
    </View>
  );
}

export function Bar({ value, max = 5, color }) {
  return (
    <View style={s.track}>
      <View style={[s.fill, { width: `${Math.max(0, Math.min(1, value / max)) * 100}%` }, color && { backgroundColor: color }]} />
    </View>
  );
}

// ---------- Input field: label above, focused / filled / error / disabled ----------
export function Field({ label, error, hint, disabled, multiline, style, ...props }) {
  const [focus, setFocus] = useState(false);
  const { scale } = useStore();
  return (
    <View style={[{ marginBottom: 16 }, style]}>
      <T v="bodySemi" color={disabled ? colors.slate : colors.text} style={{ marginBottom: 6 }}>{label}</T>
      <TextInput
        placeholderTextColor={colors.muted}
        editable={!disabled}
        multiline={multiline}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        accessibilityLabel={label}
        style={[
          s.input,
          { fontSize: 16 * scale },
          multiline && { minHeight: 110, textAlignVertical: 'top', paddingTop: 12 },
          focus && { borderColor: colors.primary, borderWidth: 2 },
          error && { borderColor: colors.danger, borderWidth: 2 },
          disabled && { backgroundColor: colors.bgSoft, borderColor: colors.border, color: colors.slate },
        ]}
        {...props}
      />
      {error ? <T v="body" color={colors.danger} style={{ marginTop: 6 }}>⚠ {error}</T>
        : hint ? <T v="caption" style={{ marginTop: 6 }}>{hint}</T> : null}
    </View>
  );
}

// ---------- Simple draggable slider (no extra library needed) ----------
export function Slider({ value, min, max, onChange, step = 1, label }) {
  const [w, setW] = useState(1);
  const wRef = useRef(1);
  const cb = useRef(onChange); cb.current = onChange;
  const set = (x) => {
    const p = Math.min(1, Math.max(0, x / wRef.current));
    const raw = min + p * (max - min);
    cb.current(Math.round(raw / step) * step);
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => set(e.nativeEvent.locationX),
      onPanResponderMove: (e) => set(e.nativeEvent.locationX),
    })
  ).current;
  const pct = (value - min) / (max - min);
  return (
    <View
      style={s.sliderWrap}
      onLayout={(e) => { wRef.current = e.nativeEvent.layout.width; setW(e.nativeEvent.layout.width); }}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(Math.min(max, Math.max(min, value + (e.nativeEvent.actionName === 'increment' ? step : -step))))}
      {...pan.panHandlers}
    >
      <View style={s.sliderTrack} pointerEvents="none"><View style={[s.fill, { width: `${pct * 100}%` }]} /></View>
      <View pointerEvents="none" style={[s.thumb, { left: Math.max(0, pct * w - 14) }]} />
    </View>
  );
}

// ---------- Car photo (real photos from the Figma file, tidy tile for the rest) ----------
const PHOTOS = {
  alto21: require('../../assets/cars/alto21.jpg'),
  vitz18: require('../../assets/cars/vitz18.jpg'),
  city12: require('../../assets/cars/city12.jpg'),
};
export function CarPhoto({ car, height = 160, style }) {
  const src = car && PHOTOS[car.id];
  if (src) {
    return <Image source={src} style={[s.photo, { height }, style]} resizeMode="cover" accessibilityLabel={`Photo of ${car.name} ${car.year}`} />;
  }
  return (
    <View style={[s.photo, s.photoTile, { height, backgroundColor: car?.color || colors.bgSoft }, style]} accessibilityLabel={`No photo yet for ${car?.name ?? 'this car'}`}>
      <Text style={{ fontSize: Math.min(56, height * 0.4) }}>🚗</Text>
      {height >= 90 ? <T v="bodySemi" color={colors.slate}>{car?.make} · {car?.year}</T> : null}
    </View>
  );
}

export function MatchBadge({ percent }) {
  return (
    <View style={s.badge}>
      <T v="bodySemi" color={colors.success}>{percent}% Match</T>
    </View>
  );
}

// Same layout as the "Car Card" component in Figma
export function CarCard({ car, percent, onWhy, onOpen, compared, onCompare }) {
  return (
    <View style={s.card}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Open ${car.name} ${car.year}`}
        style={({ pressed }) => [pressed && { opacity: 0.85 }]}>
        <View>
          <CarPhoto car={car} />
          <View style={s.tag}><T v="bodySemi" color={colors.white}>{car.body}</T></View>
          {percent != null ? <View style={{ position: 'absolute', right: 8, top: 8 }}><MatchBadge percent={percent} /></View> : null}
        </View>
        <T v="h2" color={colors.primary} style={{ marginTop: 10, marginHorizontal: 4 }}>{car.name} {car.year}</T>
        <T v="price" style={{ marginHorizontal: 4 }}>PKR {car.price} Lacs</T>
        <T v="caption" style={{ marginHorizontal: 4, marginTop: 2 }}>{car.km.toLocaleString()} km | {car.trans} | {car.city}</T>
      </Pressable>
      <View style={s.cardRow}>
        <Pressable onPress={onWhy} style={s.link} accessibilityRole="button"><T v="bodySemi" color={colors.primary}>Why this car?</T></Pressable>
        <Pressable onPress={onCompare} style={[s.link, { alignItems: 'flex-end' }]} accessibilityRole="checkbox" accessibilityState={{ checked: !!compared }}>
          <T v="bodySemi" color={colors.primary}>{compared ? '☑' : '☐'} Compare</T>
        </Pressable>
      </View>
    </View>
  );
}

export function Card({ children, style, onPress, selected }) {
  const Box = onPress ? Pressable : View;
  return (
    <Box onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={onPress ? ({ pressed }) => [s.panel, (pressed || selected) && s.panelPressed, style] : [s.panel, selected && s.panelPressed, style]}>
      {children}
    </Box>
  );
}

// ---------- Empty / error / offline message block ----------
export function Empty({ icon = '🔍', title, text, actionLabel, onAction, secondLabel, onSecond, style }) {
  return (
    <View style={[s.empty, style]}>
      <View style={s.emptyIcon}><Text style={{ fontSize: 36 }}>{icon}</Text></View>
      <T v="h1" center style={{ marginTop: 16 }}>{title}</T>
      {text ? <T v="caption" center style={{ marginTop: 8 }}>{text}</T> : null}
      {actionLabel ? <Button label={actionLabel} onPress={onAction} style={{ marginTop: 20, alignSelf: 'stretch' }} /> : null}
      {secondLabel ? <Button variant="text" label={secondLabel} onPress={onSecond} style={{ marginTop: 6, alignSelf: 'stretch' }} /> : null}
    </View>
  );
}

// Loading / no internet / server error for screens that "load" data (mock server)
export function LoadState({ status, retry, navigation, loadingText = 'Loading cars…' }) {
  if (status === 'loading') {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <T v="caption" style={{ marginTop: 12 }}>{loadingText}</T>
      </View>
    );
  }
  if (status === 'offline') {
    return <Empty icon="📶" title="You're offline"
      text="We can't reach the internet right now. Check your Wi-Fi or mobile data and try again. Your saved cars are still here."
      actionLabel="Try again" onAction={retry} secondLabel="View saved cars" onSecond={() => navigation.navigate('Saved')} />;
  }
  return <Empty icon="⚠️" title="That didn't load"
    text="Something went wrong on our side, not yours. Please try again in a moment."
    actionLabel="Try again" onAction={retry} secondLabel="Back to Home" onSecond={() => navigation.navigate('Home')} />;
}

// ---------- Overlays: dialog + toast (rendered once in App.js) ----------
export function DialogHost() {
  const { dialog, closeDialog } = useStore();
  if (!dialog) return null;
  const { title, message, confirmLabel = 'OK', cancelLabel, danger, onConfirm, onCancel } = dialog;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => { closeDialog(); onCancel && onCancel(); }}>
      <View style={s.dim}>
        <View style={s.dialog} accessibilityViewIsModal accessibilityRole="alert">
          <T v="h1" style={{ fontSize: 20 }}>{title}</T>
          {message ? <T v="caption" style={{ marginTop: 8 }}>{message}</T> : null}
          <View style={{ flexDirection: 'row', marginTop: 20 }}>
            {cancelLabel ? (
              <Button variant="secondary" label={cancelLabel} small style={{ flex: 1, marginRight: 12 }}
                onPress={() => { closeDialog(); onCancel && onCancel(); }} />
            ) : null}
            <Button variant={danger ? 'danger' : 'primary'} label={confirmLabel} small style={{ flex: 1 }}
              onPress={() => { closeDialog(); onConfirm && onConfirm(); }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function ToastHost() {
  const { toast, hideToast } = useStore();
  if (!toast) return null;
  return (
    <View style={s.toastWrap} pointerEvents="box-none">
      <View style={s.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <T v="body" color={colors.white} style={{ flex: 1 }}>{toast.message}</T>
        {toast.actionLabel ? (
          <Pressable onPress={() => { hideToast(); toast.onAction && toast.onAction(); }} style={s.toastBtn} accessibilityRole="button">
            <T v="bodySemi" color={colors.toastAction}>{toast.actionLabel}</T>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 64, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.white },
  side: { width: 88, justifyContent: 'center' },
  back: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: TOUCH / 2 },
  backTxt: { fontSize: 26, fontFamily: font.semi, color: colors.text },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 20 },
  btn: { minHeight: 56, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, flexDirection: 'row' },
  option: { minHeight: TOUCH, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border2, backgroundColor: colors.white, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, marginBottom: 10 },
  optionSel: { backgroundColor: colors.primary, borderColor: colors.primary },
  chip: { paddingHorizontal: 16, minHeight: TOUCH, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border2, backgroundColor: colors.white, justifyContent: 'center', marginRight: 8, marginBottom: 8 },
  chipSel: { backgroundColor: colors.primary, borderColor: colors.primary },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  input: { minHeight: TOUCH + 4, borderRadius: radius.card, borderWidth: 1, borderColor: colors.fieldBorder, backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, color: colors.text },
  sliderWrap: { height: TOUCH, justifyContent: 'center' },
  sliderTrack: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  thumb: { position: 'absolute', top: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.primary },
  photo: { width: '100%', borderRadius: radius.card },
  photoTile: { alignItems: 'center', justifyContent: 'center' },
  badge: { backgroundColor: colors.successBg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  tag: { position: 'absolute', left: 8, top: 8, backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  card: { backgroundColor: colors.white, borderRadius: radius.big, padding: 10, marginBottom: 16, borderWidth: 1, borderColor: colors.border, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  link: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 4, flex: 1 },
  panel: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 16, marginBottom: 12 },
  panelPressed: { backgroundColor: colors.primarySoft, borderColor: colors.primary, borderWidth: 2 },
  empty: { alignItems: 'center', padding: 32, marginTop: 24 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#ccfbf1', alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  dim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: colors.white, borderRadius: radius.big, padding: 24 },
  toastWrap: { position: 'absolute', left: 16, right: 16, bottom: 32 },
  toast: { backgroundColor: colors.toast, borderRadius: radius.card, paddingLeft: 16, paddingRight: 8, minHeight: 56, flexDirection: 'row', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10 },
  toastBtn: { minWidth: TOUCH, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
});
