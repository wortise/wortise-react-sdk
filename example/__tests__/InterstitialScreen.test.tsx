import React from 'react';
import { DeviceEventEmitter, NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';

const nativeModule = {
  addListener: jest.fn(),
  destroy: jest.fn(),
  loadAd: jest.fn(),
  removeListeners: jest.fn(),
  setAdUnitId: jest.fn(),
  showAd: jest.fn(() => Promise.resolve(true)),
};

NativeModules.RNWortiseAppOpen = nativeModule;
NativeModules.RNWortiseInterstitial = nativeModule;
NativeModules.RNWortiseNativeAdLoader = nativeModule;
NativeModules.RNWortiseRewarded = nativeModule;

const InterstitialScreen = require('../src/screens/InterstitialScreen').default;

describe('InterstitialScreen', () => {
  let renderer: ReactTestRenderer;

  beforeEach(() => {
    jest.clearAllMocks();

    act(() => {
      renderer = create(<InterstitialScreen />);
    });
  });

  afterEach(() => act(() => renderer.unmount()));

  const byId = (testID: string) =>
    renderer.root.find(node => node.props.testID === testID && !node.parent?.props.testID);

  const emit = (event: string, data: object | null = null) =>
    act(() => {
      DeviceEventEmitter.emit(event, data);
    });

  const press = (testID: string) => act(async () => byId(testID).props.onPress());

  const text = (testID: string) => byId(testID).props.children;

  const canShow = () => !byId('show').props.disabled;

  it('loads and shows an ad', async () => {
    expect(text('status')).toBe('Idle');
    expect(canShow()).toBe(false);

    await press('load');

    expect(text('status')).toBe('Loading…');
    expect(nativeModule.setAdUnitId).toHaveBeenCalledWith('test-interstitial');
    expect(nativeModule.loadAd).toHaveBeenCalledTimes(1);

    emit('onInterstitialLoaded');

    expect(text('status')).toBe('Loaded');
    expect(canShow()).toBe(true);

    await press('show');

    emit('onInterstitialShown');
    emit('onInterstitialDismissed');

    expect(nativeModule.showAd).toHaveBeenCalledTimes(1);
    expect(text('status')).toBe('Dismissed');
    expect(canShow()).toBe(false);
    expect(text('events')).toMatch(/Dismissed\n.*Shown\n.*Loaded$/);
  });

  it('reports a failed load', async () => {
    await press('load');

    emit('onInterstitialFailedToLoad', { message: 'No fill', name: 'NO_FILL' });

    expect(text('status')).toBe('Failed to load');
    expect(text('events')).toContain('Failed to load: No fill');
    expect(canShow()).toBe(false);
  });

  it('reports a failed show', async () => {
    nativeModule.showAd.mockResolvedValueOnce(false);

    emit('onInterstitialLoaded');

    await press('show');

    expect(text('status')).toBe('Failed to show');
  });

  it('rejects an empty ad unit ID', async () => {
    act(() => byId('adUnitId').props.onChangeText('  '));

    await press('load');

    expect(text('status')).toBe('Invalid ad unit ID');
    expect(nativeModule.loadAd).not.toHaveBeenCalled();
  });

  it('keeps the last 30 events', () => {
    for (let index = 0; index < 35; index++) emit('onInterstitialClicked');

    expect(text('events').split('\n')).toHaveLength(30);
  });

  it('destroys the ad on unmount', () => {
    act(() => renderer.unmount());

    expect(nativeModule.destroy).toHaveBeenCalled();
  });
});
