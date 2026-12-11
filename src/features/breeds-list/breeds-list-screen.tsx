import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {FlashList} from '@shopify/flash-list';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import NetInfo from '@react-native-community/netinfo';
import {ErrorBoundary, type FallbackProps} from 'react-error-boundary';
import {BreedThumbnail} from '@/components/breed-thumbnail';
import {SyncStatusBar} from '@/components/sync-status-bar';
import {BreedsListEmpty} from '@/features/breeds-list/breeds-list-empty';
import {
  filterBreeds,
  groupBreedsIntoSections,
  hasActiveFilters,
  type ListSectionItem,
} from '@/features/breeds-list/filter-breeds';
import {FiltersPanel} from '@/features/breeds-list/filters-panel';
import {useDebouncedValue} from '@/hooks/use-debounced-value';
import {
  useBreedListQuery,
  useGroupsQuery,
  useSyncCatalogMutation,
} from '@/hooks/use-breeds-data';
import type {RootStackParamList} from '@/navigation/types';
import {useFilterStore} from '@/store/filter-store';
import {useAppColors} from '@/theme/colors';
import {titleCaseToken} from '@/utils/format-label';
import {isNetworkOffline} from '@/utils/netinfo';

type Props = NativeStackScreenProps<RootStackParamList, 'BreedsList'>;

function ListErrorFallback({error}: FallbackProps) {
  const colors = useAppColors();
  const message = error instanceof Error ? error.message : 'Unknown error';
  return (
    <View style={styles.center}>
      <Text style={{color: colors.danger}}>Failed to load breeds: {message}</Text>
    </View>
  );
}

function BreedsListContent({navigation}: Props) {
  const colors = useAppColors();
  const filters = useFilterStore();
  const debouncedSearch = useDebouncedValue(filters.searchQuery, 300);
  const {data: breeds = [], isLoading, isError} = useBreedListQuery();
  const {data: groups = []} = useGroupsQuery();
  const syncMutation = useSyncCatalogMutation();
  const [isOffline, setIsOffline] = useState(false);

  const activeFilters = useMemo(
    (): typeof filters => ({
      ...filters,
      searchQuery: debouncedSearch,
    }),
    [
      debouncedSearch,
      filters.coatLengths,
      filters.groupIds,
      filters.hypoallergenic,
      filters.sizeBands,
      filters.traitThresholds,
    ],
  );

  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(isNetworkOffline(state));
    });
    void NetInfo.fetch().then(state => {
      setIsOffline(isNetworkOffline(state));
    });
    return unsubscribe;
  }, []);

  const filtered = useMemo(
    () => filterBreeds(breeds, activeFilters),
    [breeds, activeFilters],
  );

  const listData = useMemo(
    () => groupBreedsIntoSections(filtered),
    [filtered],
  );

  const resultLabel = useMemo(() => {
    const count = filtered.length;
    const total = breeds.length;
    if (count === total) {
      return `${total} breeds`;
    }
    return `${count} of ${total} breeds`;
  }, [filtered.length, breeds.length]);

  const onRefresh = useCallback(() => {
    syncMutation.mutate();
  }, [syncMutation]);

  const renderItem = useCallback(
    ({item}: {item: ListSectionItem}) => {
      if (item.type === 'header') {
        return (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, {color: colors.muted}]}>
              {item.title}
            </Text>
          </View>
        );
      }

      const breed = item.breed;
      return (
        <Pressable
          onPress={() => navigation.navigate('BreedDetail', {breedId: breed.id})}
          style={({pressed}) => [
            styles.row,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.92 : 1,
            },
          ]}>
          <BreedThumbnail uri={breed.thumbUrl} />
          <View style={styles.rowText}>
            <Text style={[styles.name, {color: colors.text}]} numberOfLines={2}>
              {breed.name}
            </Text>
            <Text style={[styles.meta, {color: colors.muted}]}>
              {titleCaseToken(breed.sizeBand)} · {titleCaseToken(breed.coatLength)} coat
            </Text>
            <Text style={[styles.group, {color: colors.muted}]} numberOfLines={1}>
              {breed.groupName}
            </Text>
          </View>
          <Text style={[styles.chevron, {color: colors.muted}]}>›</Text>
        </Pressable>
      );
    },
    [colors, navigation],
  );

  const keyExtractor = useCallback((item: ListSectionItem) => item.id, []);

  const listEmpty = useCallback(
    () => (
      <BreedsListEmpty
        filters={activeFilters}
        totalBreeds={breeds.length}
        onResetFilters={filters.resetFilters}
      />
    ),
    [activeFilters, breeds.length, filters.resetFilters],
  );

  const listHeader = useMemo(
    () => (
      <View>
        <SyncStatusBar
          isOffline={isOffline}
          isSyncing={syncMutation.isPending}
        />
        {isOffline && breeds.length > 0 ? (
          <View style={[styles.banner, {backgroundColor: colors.warning}]}>
            <Text style={styles.bannerText}>
              You are offline. Showing cached breeds.
            </Text>
          </View>
        ) : null}
        {!isOffline && syncMutation.isError ? (
          <View style={[styles.banner, {backgroundColor: colors.warning}]}>
            <Text style={styles.bannerText}>Sync issue. Pull down to retry.</Text>
          </View>
        ) : null}
        <View style={styles.searchBlock}>
          <TextInput
            placeholder="Search name, size (e.g. small), or group"
            placeholderTextColor={colors.muted}
            value={filters.searchQuery}
            onChangeText={filters.setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
            style={[
              styles.search,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <Text style={[styles.resultCount, {color: colors.muted}]}>
            {resultLabel}
            {hasActiveFilters(activeFilters) ? ' · filtered' : ''}
          </Text>
        </View>
        <FiltersPanel groups={groups} />
        {isError && breeds.length === 0 ? (
          <Text style={[styles.cacheError, {color: colors.danger}]}>
            Unable to read local cache.
          </Text>
        ) : null}
      </View>
    ),
    [
      activeFilters,
      breeds.length,
      colors,
      filters.searchQuery,
      filters.setSearchQuery,
      groups,
      isError,
      isOffline,
      resultLabel,
      syncMutation.isError,
      syncMutation.isPending,
    ],
  );

  if (isLoading && breeds.length === 0) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, {color: colors.muted}]}>
          Loading catalog…
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <FlashList
        style={styles.list}
        contentContainerStyle={
          listData.length === 0 ? styles.listContentEmpty : styles.listContent
        }
        contentInsetAdjustmentBehavior="automatic"
        data={listData}
        estimatedItemSize={88}
        getItemType={item => item.type}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        extraData={activeFilters}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={syncMutation.isPending}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

export function BreedsListScreen(props: Props) {
  return (
    <ErrorBoundary FallbackComponent={ListErrorFallback}>
      <BreedsListContent {...props} />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    marginTop: 8,
  },
  banner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bannerText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  searchBlock: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 6,
  },
  search: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '500',
    paddingHorizontal: 4,
  },
  cacheError: {
    padding: 16,
    textAlign: 'center',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  meta: {
    fontSize: 13,
    fontWeight: '500',
  },
  group: {
    fontSize: 12,
    marginTop: 2,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '300',
    paddingLeft: 4,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
});