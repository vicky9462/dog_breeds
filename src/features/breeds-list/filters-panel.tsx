import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import type {BreedGroup} from '@/api/types';
import {useFilterStore} from '@/store/filter-store';
import {useAppColors} from '@/theme/colors';
import {titleCaseToken} from '@/utils/format-label';

const SIZE_OPTIONS = ['small', 'medium', 'large', 'giant'] as const;
const COAT_OPTIONS = ['short', 'medium', 'long', 'wire'] as const;

const TRAIT_OPTIONS = [
  {trait: 'good_with_children' as const, label: 'Good with children ≥4'},
  {trait: 'good_with_dogs' as const, label: 'Good with dogs ≥4'},
  {trait: 'good_with_strangers' as const, label: 'Good with strangers ≥4'},
];

type Props = {
  groups: BreedGroup[];
};

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.card,
          borderColor: colors.border,
        },
      ]}>
      <Text style={{color: selected ? '#fff' : colors.text, fontSize: 12}}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FiltersPanel({groups}: Props) {
  const colors = useAppColors();
  const filters = useFilterStore();

  return (
    <View>
      <Text style={[styles.filtersLabel, {color: colors.muted}]}>Filter</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}>
      <Chip
        label="Hypoallergenic"
        selected={filters.hypoallergenic === true}
        onPress={() =>
          filters.setHypoallergenic(filters.hypoallergenic === true ? null : true)
        }
      />
      {SIZE_OPTIONS.map(size => (
        <Chip
          key={size}
          label={titleCaseToken(size)}
          selected={filters.sizeBands.includes(size)}
          onPress={() => filters.toggleSizeBand(size)}
        />
      ))}
      {COAT_OPTIONS.map(coat => (
        <Chip
          key={coat}
          label={`${titleCaseToken(coat)} coat`}
          selected={filters.coatLengths.includes(coat)}
          onPress={() => filters.toggleCoatLength(coat)}
        />
      ))}
      {groups.map(group => (
        <Chip
          key={group.id}
          label={group.name}
          selected={filters.groupIds.includes(group.id)}
          onPress={() => filters.toggleGroupId(group.id)}
        />
      ))}
      {TRAIT_OPTIONS.map(option => {
        const active = filters.traitThresholds.some(
          item => item.trait === option.trait && item.minScore === 4,
        );
        return (
          <Chip
            key={option.trait}
            label={option.label}
            selected={active}
            onPress={() =>
              filters.setTraitThreshold(
                active ? null : {trait: option.trait, minScore: 4},
              )
            }
          />
        );
      })}
      <Pressable onPress={filters.resetFilters}>
        <Text style={[styles.reset, {color: colors.primary}]}>Reset</Text>
      </Pressable>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  filtersLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 2,
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  reset: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
});