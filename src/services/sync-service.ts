import {
  fetchAllBreeds,
  fetchBreedById,
  fetchGroups,
} from '@/api/dog-api-client';
import type {Breed} from '@/api/types';
import {
  getBreedById,
  persistSyncResult,
  recordSyncError,
  upsertBreeds,
} from '@/db/breed-repository';

export async function syncCatalogFromNetwork() {
  const [groups, breeds] = await Promise.all([fetchGroups(), fetchAllBreeds()]);
  return persistSyncResult(groups, breeds);
}

export async function refreshBreedFromNetwork(id: string): Promise<Breed | null> {
  const remote = await fetchBreedById(id);
  if (!remote) {
    return getBreedById(id);
  }

  upsertBreeds([remote], Date.now());
  return remote;
}