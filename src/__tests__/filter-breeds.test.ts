import {filterBreeds, groupBreedsIntoSections} from '@/features/breeds-list/filter-breeds';
import type {BreedListRow} from '@/api/types';

const sampleRow = (overrides: Partial<BreedListRow>): BreedListRow => ({
  id: '1',
  name: 'Beagle',
  groupId: 'g1',
  groupName: 'Hound',
  thumbUrl: null,
  hypoallergenic: false,
  coatLength: 'short',
  sizeBand: 'medium',
  otherNames: ['English Beagle'],
  traits: {
    energy: 4,
    barking: 4,
    drooling: 2,
    grooming: 2,
    shedding: 3,
    trainability: 3,
    good_with_dogs: 4,
    exercise_minutes: 60,
    apartment_friendly: 3,
    good_with_children: 5,
    good_with_strangers: 3,
    temperament: ['curious'],
  },
  ...overrides,
});

describe('filterBreeds', () => {
  it('matches size band from search text', () => {
    const rows = [
      sampleRow({id: '1', sizeBand: 'small'}),
      sampleRow({id: '2', name: 'Mastiff', sizeBand: 'giant'}),
    ];
    const result = filterBreeds(rows, {
      searchQuery: 'small',
      groupIds: [],
      sizeBands: [],
      coatLengths: [],
      hypoallergenic: null,
      traitThresholds: [],
    });
    expect(result.map(row => row.id)).toEqual(['1']);
  });

  it('matches breed names containing a size word', () => {
    const rows = [
      sampleRow({id: '1', name: 'Small Munsterlander', sizeBand: 'large'}),
    ];
    const result = filterBreeds(rows, {
      searchQuery: 'small',
      groupIds: [],
      sizeBands: [],
      coatLengths: [],
      hypoallergenic: null,
      traitThresholds: [],
    });
    expect(result).toHaveLength(1);
  });

  it('matches alternate names', () => {
    const rows = [sampleRow({otherNames: ['Puggle mix']})];
    const result = filterBreeds(rows, {
      searchQuery: 'puggle',
      groupIds: [],
      sizeBands: [],
      coatLengths: [],
      hypoallergenic: null,
      traitThresholds: [],
    });
    expect(result).toHaveLength(1);
  });

  it('filters by group and trait threshold', () => {
    const rows = [
      sampleRow({id: '1', groupId: 'g1'}),
      sampleRow({
        id: '2',
        groupId: 'g2',
        traits: {
          ...sampleRow({}).traits,
          good_with_children: 2,
        },
      }),
    ];

    const result = filterBreeds(rows, {
      searchQuery: '',
      groupIds: ['g1'],
      sizeBands: [],
      coatLengths: [],
      hypoallergenic: null,
      traitThresholds: [{trait: 'good_with_children', minScore: 4}],
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('1');
  });
});

describe('groupBreedsIntoSections', () => {
  it('inserts headers when group changes', () => {
    const items = groupBreedsIntoSections([
      sampleRow({id: '1', groupName: 'Hound'}),
      sampleRow({id: '2', groupName: 'Toy', groupId: 'g2'}),
    ]);

    expect(items[0]).toEqual({
      type: 'header',
      id: 'header-g1',
      title: 'Hound',
    });
    expect(items.some(item => item.type === 'header' && item.title === 'Toy')).toBe(
      true,
    );
  });
});