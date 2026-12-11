import {parseBreedsListResponse, parseBreedResource} from '@/api/json-api';

describe('json-api parsers', () => {
  it('parses a breed resource with relationships', () => {
    const breed = parseBreedResource({
      id: 'breed-1',
      type: 'breed',
      attributes: {
        name: 'Beagle',
        description: 'A friendly hound.',
        hypoallergenic: false,
        life: {min: 10, max: 15},
        male_weight: {min: 10, max: 11},
        female_weight: {min: 9, max: 10},
        male_height: {min: 36, max: 41},
        female_height: {min: 33, max: 38},
        origin: {country: 'UK'},
        coat: {length: 'short'},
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
        other_names: ['English Beagle'],
        recognized_by: ['AKC'],
        sources: [],
        images: [],
      },
      relationships: {
        group: {data: {id: 'group-1', type: 'group'}},
      },
    });

    expect(breed?.id).toBe('breed-1');
    expect(breed?.groupId).toBe('group-1');
    expect(breed?.attributes.name).toBe('Beagle');
  });

  it('extracts next page from links', () => {
    const parsed = parseBreedsListResponse({
      data: [],
      links: {
        next: 'https://dogapi.dog/api/v2/breeds?page%5Bnumber%5D=2',
      },
      meta: {pagination: {next: 2}},
    });

    expect(parsed.nextPage).toBe(2);
    expect(parsed.hasNext).toBe(true);
  });
});