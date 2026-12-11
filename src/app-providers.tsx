import React from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {initializeDatabase} from '@/db/database';
import {useNetworkSync} from '@/hooks/use-network-sync';
import {RootNavigator} from '@/navigation/root-navigator';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      gcTime: 60 * 60 * 1000,
    },
  },
});

function AppBootstrap() {
  initializeDatabase();
  useNetworkSync();
  return <RootNavigator />;
}

export function AppProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppBootstrap />
    </QueryClientProvider>
  );
}