import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const Ctx = createContext(null);
const KEY = 'carwise_state_v2';

// Demo account for testing (mock auth - no real server)
export const DEMO_USER = { email: 'demo@carwise.pk', password: 'carwise123', name: 'Demo User' };

const defaultPrefs = { budget: 30, usage: null, seats: null, trans: null, priorities: [], weights: null };

// Sample seller data (S18). Mock only - real listings would need a server.
const SAMPLE_LISTING = {
  id: 'L1', carId: 'alto21', make: 'Suzuki Alto VXL', year: '2021', price: '26.5', km: '42000',
  trans: 'Automatic', city: 'Lahore', body: 'Original / Genuine', tyres: 'Good (70%+)', history: 'Complete record',
  photos: ['alto21'], status: 'Published',
};
const SAMPLE_INQUIRIES = [
  { id: 'Q1', name: 'Bilal', time: 'Today, 6:15 PM', car: 'Suzuki Alto VXL 2021', short: 'Can my mechanic inspect it?',
    full: 'Salam, I am interested in your Alto. Can my mechanic inspect it before I decide? I can come this Saturday morning.', read: false },
  { id: 'Q2', name: 'Ayesha', time: 'Today, 4:40 PM', car: 'Suzuki Alto VXL 2021', short: 'Is the original smart card ready?',
    full: 'Salam, is the original smart card ready? Are the registration papers and token tax up to date? I would like to see the car this week.', read: false },
];

export const TEXT_SIZES = [
  { key: 'normal', label: 'Normal', pct: '100%', scale: 1 },
  { key: 'large', label: 'Large', pct: '150%', scale: 1.5 },
  { key: 'max', label: 'Max', pct: '200%', scale: 2 },
];

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [user, setUser] = useState(null); // null = guest, otherwise { email, name }
  const [saved, setSaved] = useState([]); // car ids
  const [compare, setCompare] = useState([]); // car ids (max 4)
  const [prefs, setPrefs] = useState(defaultPrefs);
  const [seenOnboarding, setSeenOnboarding] = useState(false);
  const [textSize, setTextSize] = useState('normal');
  const [urdu, setUrdu] = useState(false);
  const [listings, setListings] = useState([SAMPLE_LISTING]);
  const [draft, setDraft] = useState(null); // unfinished listing form (S19)
  const [inquiries, setInquiries] = useState(SAMPLE_INQUIRIES);
  const [checklist, setChecklist] = useState({}); // { carId: [bool x5] }
  const [netOnline, setNetOnline] = useState(true);
  // Demo switches (Profile > Testing tools) so error states can be shown in the demo video
  const [demo, setDemo] = useState({ offline: false, server: false, session: false });
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // load saved data from phone storage
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw);
          setUser(d.user ?? null);
          setSaved(d.saved ?? []);
          setSeenOnboarding(!!d.seenOnboarding);
          setTextSize(d.textSize ?? 'normal');
          setUrdu(!!d.urdu);
          if (Array.isArray(d.listings)) setListings(d.listings);
          if (d.draft) setDraft(d.draft);
          if (d.checklist) setChecklist(d.checklist);
        }
      } catch (e) {
        setLoadError(true);
      }
      setReady(true);
    })();
  }, []);

  // save whenever something important changes
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ user, saved, seenOnboarding, textSize, urdu, listings, draft, checklist })).catch(() => {});
  }, [user, saved, seenOnboarding, textSize, urdu, listings, draft, checklist, ready]);

  // real internet status (no internet state)
  useEffect(() => {
    const unsub = NetInfo.addEventListener((st) => {
      setNetOnline(st.isConnected !== false && st.isInternetReachable !== false);
    });
    return () => unsub && unsub();
  }, []);
  const online = netOnline && !demo.offline;

  // ---------- dialog + toast (overlays) ----------
  const showDialog = useCallback((d) => setDialog(d), []);
  const closeDialog = useCallback(() => setDialog(null), []);
  const showToast = useCallback((t) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), t.duration ?? 4000);
  }, []);
  const hideToast = useCallback(() => { if (toastTimer.current) clearTimeout(toastTimer.current); setToast(null); }, []);

  // ---------- account ----------
  const login = (email, name) => setUser({ email, name: name || (email === DEMO_USER.email ? DEMO_USER.name : email.split('@')[0]) });
  const logout = () => { setUser(null); setSaved([]); setCompare([]); };

  // Saving, contacting and selling need an account. Also handles the "session expired" state.
  const needAccount = (navigation, what) => {
    if (user && demo.session) {
      setDemo((d) => ({ ...d, session: false }));
      setUser(null);
      showDialog({
        title: 'Please log in again',
        message: 'You were signed out after some time away, to keep your account safe. Your saved cars are not lost.',
        confirmLabel: 'Log in', cancelLabel: 'Not now',
        onConfirm: () => navigation.navigate('Login', { back: true }),
      });
      return false;
    }
    if (user) return true;
    showDialog({
      title: 'Log in first',
      message: `Please log in to ${what}. Guests can still browse and compare cars.`,
      confirmLabel: 'Log in', cancelLabel: 'Not now',
      onConfirm: () => navigation.navigate('Login', { back: true }),
    });
    return false;
  };

  // ---------- saved cars ----------
  const toggleSaved = useCallback((id) => {
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }, []);
  const restoreSaved = useCallback((list) => setSaved(list), []);

  // ---------- compare tray (returns false if full) ----------
  const toggleCompare = useCallback(
    (id) => {
      if (compare.includes(id)) { setCompare(compare.filter((x) => x !== id)); return true; }
      if (compare.length >= 4) return false;
      setCompare([...compare, id]);
      return true;
    },
    [compare]
  );

  // ---------- buying checklist (S15) ----------
  const toggleCheck = (carId, i) => setChecklist((c) => {
    const row = c[carId] ? [...c[carId]] : [true, true, true, false, false];
    row[i] = !row[i];
    return { ...c, [carId]: row };
  });
  const checksFor = (carId) => checklist[carId] ?? [true, true, true, false, false];

  // ---------- seller (S18 / S19) ----------
  const saveListing = (l) => setListings((ls) => (ls.some((x) => x.id === l.id) ? ls.map((x) => (x.id === l.id ? l : x)) : [...ls, l]));
  const deleteListing = (id) => setListings((ls) => ls.filter((x) => x.id !== id));
  const markRead = (id) => setInquiries((q) => q.map((x) => (x.id === id ? { ...x, read: true } : x)));

  // Urdu key labels (S20): "Price" -> "Price / قیمت"
  const L = (en, ur) => (urdu && ur ? `${en} / ${ur}` : en);
  const scale = (TEXT_SIZES.find((t) => t.key === textSize) || TEXT_SIZES[0]).scale;

  const value = {
    ready, loadError, user, setUser, login, logout, needAccount,
    saved, toggleSaved, setSaved, restoreSaved,
    compare, toggleCompare, setCompare,
    prefs, setPrefs, resetPrefs: () => setPrefs(defaultPrefs),
    seenOnboarding, setSeenOnboarding,
    textSize, setTextSize, scale, urdu, setUrdu, L,
    listings, saveListing, deleteListing, draft, setDraft, inquiries, markRead,
    toggleCheck, checksFor,
    online, demo, setDemo,
    dialog, showDialog, closeDialog, toast, showToast, hideToast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
