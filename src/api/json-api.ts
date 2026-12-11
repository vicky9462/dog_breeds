import type {
  Breed,
  BreedAttributes,
  BreedGroup,
  BreedImage,
  BreedTraits,
  NumericTraitKey,
  Range,
} from '@/api/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' && !Number.isNaN(value) ? value : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

function parseRange(value: unknown): Range {
  if (!isRecord(value)) {
    return {min: 0, max: 0};
  }
  return {
    min: asNumber(value.min) ?? 0,
    max: asNumber(value.max) ?? 0,
  };
}

const TRAIT_KEYS: NumericTraitKey[] = [
  'energy',
  'barking',
  'drooling',
  'grooming',
  'shedding',
  'trainability',
  'good_with_dogs',
  'exercise_minutes',
  'apartment_friendly',
  'good_with_children',
  'good_with_strangers',
];

function parseTraits(value: unknown): BreedTraits {
  const defaults: BreedTraits = {
    energy: 0,
    barking: 0,
    drooling: 0,
    grooming: 0,
    shedding: 0,
    trainability: 0,
    good_with_dogs: 0,
    exercise_minutes: 0,
    apartment_friendly: 0,
    good_with_children: 0,
    good_with_strangers: 0,
    temperament: [],
  };

  if (!isRecord(value)) {
    return defaults;
  }

  const parsed = {...defaults};
  for (const key of TRAIT_KEYS) {
    const score = asNumber(value[key]);
    if (score !== undefined) {
      parsed[key] = score;
    }
  }

  if (Array.isArray(value.temperament)) {
    parsed.temperament = value.temperament.filter(
      (item): item is string => typeof item === 'string',
    );
  }

  return parsed;
}

function parseImage(value: unknown): BreedImage | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const url = asString(value.url);
  const thumb = asString(value.thumb);
  const medium = asString(value.medium);
  const large = asString(value.large);

  if (!id || !url || !thumb || !medium || !large) {
    return null;
  }

  const attributionRaw = value.attribution;
  if (!isRecord(attributionRaw)) {
    return null;
  }

  const author = asString(attributionRaw.author) ?? 'Unknown';
  const license = asString(attributionRaw.license) ?? '';
  const source = asString(attributionRaw.source) ?? '';

  return {
    id,
    url,
    thumb,
    medium,
    large,
    attribution: {
      author,
      license,
      license_url: asString(attributionRaw.license_url),
      source,
      source_url: asString(attributionRaw.source_url),
    },
  };
}

export function parseBreedAttributes(value: unknown): BreedAttributes | null {
  if (!isRecord(value)) {
    return null;
  }

  const name = asString(value.name);
  const description = asString(value.description);
  const hypoallergenic = asBoolean(value.hypoallergenic);

  if (!name || description === undefined || hypoallergenic === undefined) {
    return null;
  }

  const images: BreedImage[] = [];
  if (Array.isArray(value.images)) {
    for (const image of value.images) {
      const parsed = parseImage(image);
      if (parsed) {
        images.push(parsed);
      }
    }
  }

  const otherNames = Array.isArray(value.other_names)
    ? value.other_names.filter((n): n is string => typeof n === 'string')
    : [];

  const recognizedBy = Array.isArray(value.recognized_by)
    ? value.recognized_by.filter((n): n is string => typeof n === 'string')
    : [];

  const sources: {url: string; title: string}[] = [];
  if (Array.isArray(value.sources)) {
    for (const source of value.sources) {
      if (!isRecord(source)) {
        continue;
      }
      const url = asString(source.url);
      const title = asString(source.title);
      if (url && title) {
        sources.push({url, title});
      }
    }
  }

  const coatRaw = isRecord(value.coat) ? value.coat : {};
  const originRaw = isRecord(value.origin) ? value.origin : {};

  return {
    name,
    description,
    hypoallergenic,
    life: parseRange(value.life),
    male_weight: parseRange(value.male_weight),
    female_weight: parseRange(value.female_weight),
    male_height: parseRange(value.male_height),
    female_height: parseRange(value.female_height),
    origin: {
      country: asString(originRaw.country),
      region: asString(originRaw.region),
      era: asString(originRaw.era),
    },
    coat: {
      type: asString(coatRaw.type),
      length: asString(coatRaw.length),
      colors: Array.isArray(coatRaw.colors)
        ? coatRaw.colors.filter((c): c is string => typeof c === 'string')
        : [],
    },
    traits: parseTraits(value.traits),
    other_names: otherNames,
    recognized_by: recognizedBy,
    sources,
    images,
  };
}

export function parseBreedResource(value: unknown): Breed | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const type = asString(value.type);
  if (!id || type !== 'breed') {
    return null;
  }

  const attributes = parseBreedAttributes(value.attributes);
  if (!attributes) {
    return null;
  }

  let groupId = '';
  const relationships = value.relationships;
  if (isRecord(relationships) && isRecord(relationships.group)) {
    const groupData = relationships.group.data;
    if (isRecord(groupData)) {
      groupId = asString(groupData.id) ?? '';
    }
  }

  return {id, groupId, attributes};
}

export function parseGroupResource(value: unknown): BreedGroup | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const type = asString(value.type);
  if (!id || type !== 'group') {
    return null;
  }

  const attributes = value.attributes;
  if (!isRecord(attributes)) {
    return null;
  }

  const name = asString(attributes.name);
  if (!name) {
    return null;
  }

  return {id, name};
}

export type PaginatedBreedsResponse = {
  breeds: Breed[];
  hasNext: boolean;
  nextPage: number | null;
};

export function parseBreedsListResponse(body: unknown): PaginatedBreedsResponse {
  if (!isRecord(body) || !Array.isArray(body.data)) {
    return {breeds: [], hasNext: false, nextPage: null};
  }

  const breeds: Breed[] = [];
  for (const item of body.data) {
    const breed = parseBreedResource(item);
    if (breed) {
      breeds.push(breed);
    }
  }

  const links = isRecord(body.links) ? body.links : {};
  const nextLink = asString(links.next);
  let nextPage: number | null = null;
  if (nextLink) {
    const match = nextLink.match(/page%5Bnumber%5D=(\d+)|page\[number\]=(\d+)/);
    const pageStr = match?.[1] ?? match?.[2];
    if (pageStr) {
      nextPage = Number(pageStr);
    }
  }

  const meta = isRecord(body.meta) ? body.meta : {};
  const pagination = isRecord(meta.pagination) ? meta.pagination : {};
  const metaNext = asNumber(pagination.next);

  if (nextPage === null && metaNext !== undefined && metaNext > 0) {
    nextPage = metaNext;
  }

  return {
    breeds,
    hasNext: Boolean(nextLink) || (metaNext !== undefined && metaNext > 0),
    nextPage,
  };
}

export function parseGroupsListResponse(body: unknown): BreedGroup[] {
  if (!isRecord(body) || !Array.isArray(body.data)) {
    return [];
  }

  const groups: BreedGroup[] = [];
  for (const item of body.data) {
    const group = parseGroupResource(item);
    if (group) {
      groups.push(group);
    }
  }
  return groups;
}