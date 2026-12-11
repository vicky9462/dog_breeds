import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppProviders} from '@/app-providers';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <AppProviders />
    </SafeAreaProvider>
  );
}

export default App;