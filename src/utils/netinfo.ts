import type {NetInfoState} from '@react-native-community/netinfo';

export function isNetworkOnline(state: NetInfoState): boolean {
  if (state.isConnected === false) {
    return false;
  }
  if (state.isInternetReachable === false) {
    return false;
  }
  return true;
}

export function isNetworkOffline(state: NetInfoState): boolean {
  return !isNetworkOnline(state);
}