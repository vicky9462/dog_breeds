import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {BreedFilters} from '@/api/types';
import {hasActiveFilters} from '@/features/breeds-list/filter-breeds';
import {useAppColors} from '@/theme/colors';

type Props = {
  filters: BreedFilters;
  totalBreeds: number;
  onResetFilters: () => void;
};

export function BreedsListEmpty({filters, totalBreeds, onResetFilters}: Props) {
  const colors = useAppColors();
  const filtering = hasActiveFilters(filters);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, {color: colors.text}]}>
        {filtering ? 'No breeds match' : 'No breeds in cache'}
      </Text>
      <Text style={[styles.message, {color: colors.muted}]}>
        {filtering
          ? 'Try another search or reset filters.'
          : 'Pull down to sync from the API.'}
      </Text>
      {totalBreeds > 0 && filtering ? (
        <Pressable
          onPress={onResetFilters}
          style={[styles.button, {backgroundColor: colors.primary}]}>
          <Text style={styles.buttonLabel}>Clear search & filters</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
    minHeight: 280,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  button: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});