import {useEffect, useRef} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {getBreedCount} from '@/db/breed-repository';
import {useSyncCatalogMutation} from '@/hooks/use-breeds-data';
import {isNetworkOnline} from '@/utils/netinfo';

function shouldSyncCatalog(
  online: boolean,
  hasLocalData: boolean,
  isPending: boolean,
): boolean {
  return online && !isPending && !hasLocalData;
}

function shouldResyncAfterReconnect(
  online: boolean,
  isPending: boolean,
  wasOffline: boolean,
): boolean {
  return online && !isPending && wasOffline;
}

export function useNetworkSync() {
  const syncMutation = useSyncCatalogMutation();
  const wasOfflineRef = useRef(false);
  const syncMutationRef = useRef(syncMutation);
  syncMutationRef.current = syncMutation;

  useEffect(() => {
    function requestCatalogSync() {
      const {isPending, mutate} = syncMutationRef.current;
      if (!isPending) {
        mutate();
      }
    }

    function maybeSyncCatalog(online: boolean) {
      const hasLocalData = getBreedCount() > 0;
      const {isPending} = syncMutationRef.current;
      if (shouldSyncCatalog(online, hasLocalData, isPending)) {
        requestCatalogSync();
      }
    }

    const unsubscribe = NetInfo.addEventListener(state => {
      const online = isNetworkOnline(state);
      if (!online) {
        wasOfflineRef.current = true;
        return;
      }

      const {isPending} = syncMutationRef.current;
      if (
        shouldResyncAfterReconnect(online, isPending, wasOfflineRef.current)
      ) {
        wasOfflineRef.current = false;
        requestCatalogSync();
        return;
      }

      wasOfflineRef.current = false;
      maybeSyncCatalog(true);
    });

    void NetInfo.fetch().then(state => {
      maybeSyncCatalog(isNetworkOnline(state));
    });

    return unsubscribe;
  }, []);
}