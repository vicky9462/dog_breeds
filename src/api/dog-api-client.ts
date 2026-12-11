import {API_BASE_URL, BREEDS_PAGE_LIMIT} from '@/config';
import {
  parseBreedsListResponse,
  parseBreedResource,
  parseGroupsListResponse,
} from '@/api/json-api';
import {fetchWithRetry} from '@/api/http';
import type {Breed, BreedGroup} from '@/api/types';

function breedsPageUrl(page: number): string {
  const params = new URLSearchParams({
    'page[limit]': String(BREEDS_PAGE_LIMIT),
    'page[number]': String(page),
  });
  return `${API_BASE_URL}/breeds?${params.toString()}`;
}

export async function fetchGroups(): Promise<BreedGroup[]> {
  const response = await fetchWithRetry(`${API_BASE_URL}/groups`);
  const body: unknown = await response.json();
  return parseGroupsListResponse(body);
}

export async function fetchBreedsPage(page: number) {
  const response = await fetchWithRetry(breedsPageUrl(page));
  const body: unknown = await response.json();
  return parseBreedsListResponse(body);
}

export async function fetchAllBreeds(): Promise<Breed[]> {
  const merged = new Map<string, Breed>();
  let page = 1;
  let hasNext = true;

  while (hasNext) {
    const batch = await fetchBreedsPage(page);
    for (const breed of batch.breeds) {
      merged.set(breed.id, breed);
    }

    if (batch.nextPage && batch.nextPage !== page) {
      page = batch.nextPage;
      hasNext = true;
    } else if (batch.breeds.length === BREEDS_PAGE_LIMIT) {
      page += 1;
      hasNext = true;
    } else {
      hasNext = batch.hasNext && batch.breeds.length > 0;
      if (hasNext) {
        page += 1;
      }
    }

    if (batch.breeds.length === 0) {
      break;
    }
  }

  return Array.from(merged.values());
}

export async function fetchBreedById(id: string): Promise<Breed | null> {
  const response = await fetchWithRetry(`${API_BASE_URL}/breeds/${id}`);
  const body: unknown = await response.json();
  if (typeof body !== 'object' || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;
  if (record.data !== undefined) {
    return parseBreedResource(record.data);
  }

  return parseBreedResource(body);
}