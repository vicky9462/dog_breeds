import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import type {Breed} from '@/api/types';
import {useAppColors} from '@/theme/colors';

type Props = {
  breed: Breed;
};

function RangeText({label, range}: {label: string; range: {min: number; max: number}}) {
  const colors = useAppColors();
  return (
    <Text style={{color: colors.text, marginBottom: 6}}>
      {label}: {range.min}–{range.max}
    </Text>
  );
}

export function OverviewTab({breed}: Props) {
  const colors = useAppColors();
  const {attributes} = breed;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.description, {color: colors.text}]}>
        {attributes.description}
      </Text>
      <Text style={[styles.heading, {color: colors.text}]}>Life span</Text>
      <RangeText label="Years" range={attributes.life} />
      <Text style={[styles.heading, {color: colors.text}]}>Weight (kg)</Text>
      <RangeText label="Male" range={attributes.male_weight} />
      <RangeText label="Female" range={attributes.female_weight} />
      <Text style={[styles.heading, {color: colors.text}]}>Height (cm)</Text>
      <RangeText label="Male" range={attributes.male_height} />
      <RangeText label="Female" range={attributes.female_height} />
      <Text style={[styles.heading, {color: colors.text}]}>Origin</Text>
      <Text style={{color: colors.text}}>
        {[attributes.origin.era, attributes.origin.region, attributes.origin.country]
          .filter(Boolean)
          .join(' · ')}
      </Text>
      {attributes.other_names.length > 0 ? (
        <>
          <Text style={[styles.heading, {color: colors.text}]}>Other names</Text>
          <Text style={{color: colors.text}}>{attributes.other_names.join(', ')}</Text>
        </>
      ) : null}
      {attributes.recognized_by.length > 0 ? (
        <>
          <Text style={[styles.heading, {color: colors.text}]}>Recognized by</Text>
          <Text style={{color: colors.text}}>
            {attributes.recognized_by.join(', ')}
          </Text>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
});