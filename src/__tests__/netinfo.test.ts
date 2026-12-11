import type {NetInfoState} from '@react-native-community/netinfo';
import {isNetworkOffline, isNetworkOnline} from '@/utils/netinfo';

function state(partial: Partial<NetInfoState>): NetInfoState {
  return partial as NetInfoState;
}

describe('isNetworkOnline', () => {
  it('treats unknown reachability as online', () => {
    expect(
      isNetworkOnline(
        state({type: 'wifi', isConnected: true, isInternetReachable: null}),
      ),
    ).toBe(true);
  });

  it('treats null connection as online until explicitly disconnected', () => {
    expect(
      isNetworkOnline(
        state({type: 'unknown', isConnected: null, isInternetReachable: null}),
      ),
    ).toBe(true);
  });

  it('is offline when disconnected', () => {
    expect(
      isNetworkOnline(
        state({type: 'none', isConnected: false, isInternetReachable: false}),
      ),
    ).toBe(false);
    expect(isNetworkOffline(state({type: 'none', isConnected: false}))).toBe(
      true,
    );
  });
});