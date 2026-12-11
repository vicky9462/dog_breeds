import React from 'react';
import {NavigationContainer, DarkTheme, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useColorScheme} from 'react-native';
import {BreedDetailScreen} from '@/features/breed-detail/breed-detail-screen';
import {BreedsListScreen} from '@/features/breeds-list/breeds-list-screen';
import type {RootStackParamList} from '@/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const scheme = useColorScheme();

  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="BreedsList"
          component={BreedsListScreen}
          options={{
            title: 'Dog Breed Explorer',
            headerLargeTitle: true,
            headerLargeTitleShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="BreedDetail"
          component={BreedDetailScreen}
          options={({route}) => ({title: 'Breed details'})}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}