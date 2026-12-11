import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {
  getAllGroups,
  getBreedById,
  getBreedCount,
  getBreedListRows,
  getLastSyncError,
  getLastSyncedAt,
  recordSyncError,
} from '@/db/breed-repository';
import {
  refreshBreedFromNetwork,
  syncCatalogFromNetwork,
} from '@/services/sync-service';

const BREEDS_LIST_KEY = ['breeds', 'list'] as const;
const GROUPS_KEY = ['groups'] as const;
const SYNC_META_KEY = ['sync', 'meta'] as const;

export function useSyncMetadata() {
  return useQuery({
    queryKey: SYNC_META_KEY,
    queryFn: () => ({
      lastSyncedAt: getLastSyncedAt(),
      lastError: getLastSyncError(),
      breedCount: getBreedCount(),
    }),
    staleTime: 30_000,
  });
}

export function useGroupsQuery() {
  return useQuery({
    queryKey: GROUPS_KEY,
    queryFn: getAllGroups,
    staleTime: 60_000,
  });
}

export function useBreedListQuery() {
  return useQuery({
    queryKey: BREEDS_LIST_KEY,
    queryFn: getBreedListRows,
    staleTime: 30_000,
  });
}

export function useBreedDetailQuery(id: string) {
  return useQuery({
    queryKey: ['breeds', 'detail', id],
    queryFn: () => getBreedById(id),
    staleTime: 60_000,
  });
}

export function useSyncCatalogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: syncCatalogFromNetwork,
    onSuccess: () => {
      void queryClient.invalidateQueries({queryKey: BREEDS_LIST_KEY});
      void queryClient.invalidateQueries({queryKey: GROUPS_KEY});
      void queryClient.invalidateQueries({queryKey: SYNC_META_KEY});
    },
    onError: (error: Error) => {
      recordSyncError(error.message);
      void queryClient.invalidateQueries({queryKey: SYNC_META_KEY});
    },
  });
}

export function useRefreshBreedMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => refreshBreedFromNetwork(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({queryKey: ['breeds', 'detail', id]});
      void queryClient.invalidateQueries({queryKey: BREEDS_LIST_KEY});
    },
  });
}