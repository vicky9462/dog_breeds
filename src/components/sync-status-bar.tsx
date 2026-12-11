import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useSyncMetadata} from '@/hooks/use-breeds-data';
import {useAppColors} from '@/theme/colors';
import {formatLastSynced} from '@/utils/format-sync-time';

type Props = {
  isOffline: boolean;
  isSyncing: boolean;
};

export function SyncStatusBar({isOffline, isSyncing}: Props) {
  const colors = useAppColors();
  const {data} = useSyncMetadata();

  const message = isSyncing
    ? 'Syncing breeds…'
    : formatLastSynced(data?.lastSyncedAt ?? null);

  return (
    <View style={[styles.container, {backgroundColor: colors.card, borderColor: colors.border}]}>
      <Text style={[styles.text, {color: colors.muted}]}>{message}</Text>
      {isOffline ? (
        <Text style={[styles.offline, {color: colors.warning}]}>Offline</Text>
      ) : null}
      {data?.lastError ? (
        <Text style={[styles.error, {color: colors.danger}]} numberOfLines={1}>
          {data.lastError}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 4,
  },
  text: {
    fontSize: 12,
  },
  offline: {
    fontSize: 12,
    fontWeight: '600',
  },
  error: {
    fontSize: 12,
  },
});