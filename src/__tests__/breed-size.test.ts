import {deriveCoatLength, deriveSizeBand} from '@/api/breed-size';
import type {BreedAttributes} from '@/api/types';

const baseAttributes = (): BreedAttributes => ({
  name: 'Test',
  description: 'Test breed',
  hypoallergenic: false,
  life: {min: 10, max: 12},
  male_weight: {min: 8, max: 12},
  female_weight: {min: 7, max: 10},
  male_height: {min: 30, max: 40},
  female_height: {min: 28, max: 38},
  origin: {},
  coat: {length: 'short'},
  traits: {
    energy: 3,
    barking: 3,
    drooling: 2,
    grooming: 2,
    shedding: 2,
    trainability: 3,
    good_with_dogs: 3,
    exercise_minutes: 45,
    apartment_friendly: 3,
    good_with_children: 4,
    good_with_strangers: 3,
    temperament: [],
  },
  other_names: [],
  recognized_by: [],
  sources: [],
  images: [],
});

describe('deriveSizeBand', () => {
  it('classifies giant breeds', () => {
    const attributes = baseAttributes();
    attributes.male_weight = {min: 40, max: 70};
    expect(deriveSizeBand(attributes)).toBe('giant');
  });

  it('classifies small breeds', () => {
    const attributes = baseAttributes();
    attributes.male_weight = {min: 2, max: 6};
    attributes.female_weight = {min: 2, max: 5};
    expect(deriveSizeBand(attributes)).toBe('small');
  });
});

describe('deriveCoatLength', () => {
  it('detects wire coats', () => {
    const attributes = baseAttributes();
    attributes.coat.length = 'wire';
    expect(deriveCoatLength(attributes)).toBe('wire');
  });
});