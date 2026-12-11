import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useAppColors} from '@/theme/colors';

type Props = {
  label: string;
  value: number;
  max?: number;
};

export function TraitScale({label, value, max = 5}: Props) {
  const colors = useAppColors();
  const clamped = Math.max(0, Math.min(value, max));
  const widthPercent = `${(clamped / max) * 100}%`;

  return (
    <View style={styles.row}>
      <Text style={[styles.label, {color: colors.text}]}>{label}</Text>
      <View style={[styles.track, {backgroundColor: colors.border}]}>
        <View
          style={[styles.fill, {width: widthPercent as `${number}%`, backgroundColor: colors.primary}]}
        />
      </View>
      <Text style={[styles.value, {color: colors.muted}]}>{clamped}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  label: {
    width: 140,
    fontSize: 13,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  value: {
    width: 20,
    textAlign: 'right',
    fontSize: 12,
  },
});