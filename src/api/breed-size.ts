import type {BreedAttributes, CoatLength, SizeBand} from '@/api/types';

export function deriveSizeBand(attributes: BreedAttributes): SizeBand {
  const maleMax = attributes.male_weight.max;
  const femaleMax = attributes.female_weight.max;
  const weightKg = Math.max(maleMax, femaleMax);

  if (weightKg < 10) {
    return 'small';
  }
  if (weightKg < 25) {
    return 'medium';
  }
  if (weightKg < 45) {
    return 'large';
  }
  return 'giant';
}

export function deriveCoatLength(attributes: BreedAttributes): CoatLength {
  const length = attributes.coat.length?.toLowerCase() ?? '';
  if (length.includes('wire')) {
    return 'wire';
  }
  if (length === 'short') {
    return 'short';
  }
  if (length === 'medium') {
    return 'medium';
  }
  if (length === 'long') {
    return 'long';
  }
  return 'unknown';
}