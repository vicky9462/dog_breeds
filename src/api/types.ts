export type SizeBand = 'small' | 'medium' | 'large' | 'giant';

export type CoatLength = 'short' | 'medium' | 'long' | 'wire' | 'unknown';

export type NumericTraitKey =
  | 'energy'
  | 'barking'
  | 'drooling'
  | 'grooming'
  | 'shedding'
  | 'trainability'
  | 'good_with_dogs'
  | 'exercise_minutes'
  | 'apartment_friendly'
  | 'good_with_children'
  | 'good_with_strangers';

export type BreedTraits = Record<NumericTraitKey, number> & {
  temperament: string[];
};

export type Range = {min: number; max: number};

export type BreedImage = {
  id: string;
  url: string;
  thumb: string;
  medium: string;
  large: string;
  attribution: {
    author: string;
    license: string;
    license_url?: string;
    source: string;
    source_url?: string;
  };
};

export type BreedOrigin = {
  country?: string;
  region?: string;
  era?: string;
};

export type BreedAttributes = {
  name: string;
  description: string;
  hypoallergenic: boolean;
  life: Range;
  male_weight: Range;
  female_weight: Range;
  male_height: Range;
  female_height: Range;
  origin: BreedOrigin;
  coat: {
    type?: string;
    length?: string;
    colors?: string[];
  };
  traits: BreedTraits;
  other_names: string[];
  recognized_by: string[];
  sources: {url: string; title: string}[];
  images: BreedImage[];
};

export type Breed = {
  id: string;
  groupId: string;
  attributes: BreedAttributes;
};

export type BreedGroup = {
  id: string;
  name: string;
};

export type BreedListRow = {
  id: string;
  name: string;
  groupId: string;
  groupName: string;
  thumbUrl: string | null;
  hypoallergenic: boolean;
  coatLength: CoatLength;
  sizeBand: SizeBand;
  otherNames: string[];
  traits: BreedTraits;
};

export type TraitThresholdFilter = {
  trait: Exclude<NumericTraitKey, 'exercise_minutes'>;
  minScore: number;
};

export type BreedFilters = {
  searchQuery: string;
  groupIds: string[];
  sizeBands: SizeBand[];
  coatLengths: CoatLength[];
  hypoallergenic: boolean | null;
  traitThresholds: TraitThresholdFilter[];
};