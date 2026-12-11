import type {BreedFilters, BreedListRow, SizeBand} from '@/api/types';

const SIZE_BANDS: SizeBand[] = ['small', 'medium', 'large', 'giant'];

function matchesSearch(row: BreedListRow, query: string): boolean {
  if (!query.trim()) {
    return true;
  }
  const normalized = query.trim().toLowerCase();
  if (row.name.toLowerCase().includes(normalized)) {
    return true;
  }
  if (
    row.otherNames.some(name => name.toLowerCase().includes(normalized))
  ) {
    return true;
  }
  if (row.groupName.toLowerCase().includes(normalized)) {
    return true;
  }
  if (row.sizeBand.includes(normalized) || row.coatLength.includes(normalized)) {
    return true;
  }
  const sizeMatch = SIZE_BANDS.find(
    band => band === normalized || band.startsWith(normalized),
  );
  if (sizeMatch && row.sizeBand === sizeMatch) {
    return true;
  }
  return false;
}

export function hasActiveFilters(filters: BreedFilters): boolean {
  return (
    filters.searchQuery.trim().length > 0 ||
    filters.groupIds.length > 0 ||
    filters.sizeBands.length > 0 ||
    filters.coatLengths.length > 0 ||
    filters.hypoallergenic !== null ||
    filters.traitThresholds.length > 0
  );
}

export function filterBreeds(
  rows: BreedListRow[],
  filters: BreedFilters,
): BreedListRow[] {
  return rows.filter(row => {
    if (!matchesSearch(row, filters.searchQuery)) {
      return false;
    }

    if (
      filters.groupIds.length > 0 &&
      !filters.groupIds.includes(row.groupId)
    ) {
      return false;
    }

    if (
      filters.sizeBands.length > 0 &&
      !filters.sizeBands.includes(row.sizeBand)
    ) {
      return false;
    }

    if (
      filters.coatLengths.length > 0 &&
      !filters.coatLengths.includes(row.coatLength)
    ) {
      return false;
    }

    if (
      filters.hypoallergenic !== null &&
      row.hypoallergenic !== filters.hypoallergenic
    ) {
      return false;
    }

    for (const threshold of filters.traitThresholds) {
      const score = row.traits[threshold.trait];
      if (score < threshold.minScore) {
        return false;
      }
    }

    return true;
  });
}

export type ListSectionItem =
  | {type: 'header'; id: string; title: string}
  | {type: 'breed'; id: string; breed: BreedListRow};

export function groupBreedsIntoSections(
  rows: BreedListRow[],
): ListSectionItem[] {
  const items: ListSectionItem[] = [];
  let currentGroup = '';

  for (const breed of rows) {
    if (breed.groupName !== currentGroup) {
      currentGroup = breed.groupName;
      items.push({
        type: 'header',
        id: `header-${breed.groupId}`,
        title: currentGroup,
      });
    }
    items.push({type: 'breed', id: breed.id, breed});
  }

  return items;
}