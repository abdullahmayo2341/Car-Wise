import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, TOUCH } from '../theme';
import { getCar } from '../data/cars';
import { Button, CarPhoto, T } from './UI';

// Compare tray (S8 / S11): up to 4 cars, tap a photo to remove it.
export default function CompareTray({ ids, onRemove, onCompare }) {
  return (
    <View style={s.wrap}>
      <T v="bodySemi" style={{ marginBottom: 8 }}>Compare tray ({ids.length}/4)</T>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {[0, 1, 2, 3].map((i) => {
          const c = ids[i] ? getCar(ids[i]) : null;
          return (
            <Pressable key={i} onPress={() => c && onRemove(c.id)} disabled={!c}
              accessibilityRole="button" accessibilityLabel={c ? `Remove ${c.name} from compare` : 'Empty compare slot'}
              style={[s.slot, c && { borderStyle: 'solid', borderColor: colors.primary }]}>
              {c ? <CarPhoto car={c} height={TOUCH} style={{ borderRadius: 8 }} /> : <Text style={s.plus}>+</Text>}
              {c ? <View style={s.x}><Text style={s.xT}>×</Text></View> : null}
            </Pressable>
          );
        })}
        <Button small label="Compare" disabled={ids.length < 2} onPress={onCompare} style={{ flex: 1, marginLeft: 4 }} />
      </View>
      {ids.length < 2 ? <T v="caption" style={{ marginTop: 6 }}>Tick at least 2 cars to compare.</T> : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, padding: 12 },
  slot: { width: TOUCH + 4, height: TOUCH + 4, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border2, alignItems: 'center', justifyContent: 'center', marginRight: 6, overflow: 'hidden', backgroundColor: colors.panel },
  plus: { fontSize: 20, color: colors.muted },
  x: { position: 'absolute', top: 0, right: 0, backgroundColor: colors.danger, borderBottomLeftRadius: 8, paddingHorizontal: 4 },
  xT: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
