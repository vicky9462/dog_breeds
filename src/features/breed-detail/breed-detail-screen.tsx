import React, {useEffect} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ErrorBoundary} from 'react-error-boundary';
import {GalleryTab} from '@/features/breed-detail/gallery-tab';
import {OverviewTab} from '@/features/breed-detail/overview-tab';
import {TraitsTab} from '@/features/breed-detail/traits-tab';
import {
  useBreedDetailQuery,
  useRefreshBreedMutation,
} from '@/hooks/use-breeds-data';
import type {BreedDetailTabParamList, RootStackParamList} from '@/navigation/types';
import {useAppColors} from '@/theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'BreedDetail'>;

const Tab = createMaterialTopTabNavigator<BreedDetailTabParamList>();

function BreedDetailContent({route}: Props) {
  const colors = useAppColors();
  const {breedId} = route.params;
  const {data: breed, isLoading} = useBreedDetailQuery(breedId);
  const refreshMutation = useRefreshBreedMutation();

  useEffect(() => {
    refreshMutation.mutate(breedId);
  }, [breedId, refreshMutation]);

  if (isLoading && !breed) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!breed) {
    return <View style={styles.center} />;
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarIndicatorStyle: {backgroundColor: colors.primary},
        tabBarStyle: {backgroundColor: colors.card},
      }}>
      <Tab.Screen name="Overview" children={() => <OverviewTab breed={breed} />} />
      <Tab.Screen name="Traits" children={() => <TraitsTab breed={breed} />} />
      <Tab.Screen
        name="Gallery"
        children={() => <GalleryTab images={breed.attributes.images} />}
      />
    </Tab.Navigator>
  );
}

export function BreedDetailScreen(props: Props) {
  return (
    <ErrorBoundary fallback={<View style={styles.center} />}>
      <BreedDetailContent {...props} />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});