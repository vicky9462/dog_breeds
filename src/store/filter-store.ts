import {create} from 'zustand';
import type {
  BreedFilters,
  CoatLength,
  SizeBand,
  TraitThresholdFilter,
} from '@/api/types';

type FilterState = BreedFilters & {
  setSearchQuery: (searchQuery: string) => void;
  toggleGroupId: (groupId: string) => void;
  toggleSizeBand: (sizeBand: SizeBand) => void;
  toggleCoatLength: (coatLength: CoatLength) => void;
  setHypoallergenic: (hypoallergenic: boolean | null) => void;
  setTraitThreshold: (filter: TraitThresholdFilter | null) => void;
  resetFilters: () => void;
};

const initialFilters: BreedFilters = {
  searchQuery: '',
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: null,
  traitThresholds: [],
};

function toggleValue<T>(values: T[], value: T): T[] {
  if (values.includes(value)) {
    return values.filter(item => item !== value);
  }
  return [...values, value];
}

export const useFilterStore = create<FilterState>(set => ({
  ...initialFilters,
  setSearchQuery: searchQuery => set({searchQuery}),
  toggleGroupId: groupId =>
    set(state => ({
      groupIds: toggleValue(state.groupIds, groupId),
    })),
  toggleSizeBand: sizeBand =>
    set(state => ({
      sizeBands: toggleValue(state.sizeBands, sizeBand),
    })),
  toggleCoatLength: coatLength =>
    set(state => ({
      coatLengths: toggleValue(state.coatLengths, coatLength),
    })),
  setHypoallergenic: hypoallergenic => set({hypoallergenic}),
  setTraitThreshold: filter =>
    set(state => {
      if (!filter) {
        return {traitThresholds: []};
      }

      const withoutTrait = state.traitThresholds.filter(
        item => item.trait !== filter.trait,
      );
      return {traitThresholds: [...withoutTrait, filter]};
    }),
  resetFilters: () => set(initialFilters),
}));