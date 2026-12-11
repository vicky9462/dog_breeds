import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import type {Breed} from '@/api/types';
import {TraitScale} from '@/components/trait-scale';
import {useAppColors} from '@/theme/colors';

type Props = {
  breed: Breed;
};

const TRAIT_LABELS: {key: keyof Breed['attributes']['traits']; label: string; max?: number}[] =
  [
    {key: 'energy', label: 'Energy'},
    {key: 'barking', label: 'Barking'},
    {key: 'drooling', label: 'Drooling'},
    {key: 'grooming', label: 'Grooming'},
    {key: 'shedding', label: 'Shedding'},
    {key: 'trainability', label: 'Trainability'},
    {key: 'good_with_dogs', label: 'Good with dogs'},
    {key: 'good_with_children', label: 'Good with children'},
    {key: 'good_with_strangers', label: 'Good with strangers'},
    {key: 'apartment_friendly', label: 'Apartment friendly'},
    {key: 'exercise_minutes', label: 'Exercise minutes', max: 120},
  ];

export function TraitsTab({breed}: Props) {
  const colors = useAppColors();
  const traits = breed.attributes.traits;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {TRAIT_LABELS.map(item => {
        if (item.key === 'temperament') {
          return null;
        }
        const value = traits[item.key];
        if (typeof value !== 'number') {
          return null;
        }
        return (
          <TraitScale
            key={item.key}
            label={item.label}
            value={value}
            max={item.max ?? 5}
          />
        );
      })}
      <Text style={[styles.heading, {color: colors.text}]}>Temperament</Text>
      <View style={styles.tags}>
        {traits.temperament.map(tag => (
          <View
            key={tag}
            style={[styles.tag, {backgroundColor: colors.card, borderColor: colors.border}]}>
            <Text style={{color: colors.text}}>{tag}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});