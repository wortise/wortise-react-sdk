import { AppState, AppStateStatus, DeviceEventEmitter, NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import React from 'react';

const nativeModule = {
  addListener: jest.fn(),
  destroy: jest.fn(),
  loadAd: jest.fn(),
  removeListeners: jest.fn(),
  setAdUnitId: jest.fn(),
  setAutoReload: jest.fn(),
  tryToShowAd: jest.fn(),
};

NativeModules.RNWortiseAppOpen = nativeModule;
NativeModules.RNWortiseInterstitial = nativeModule;
NativeModules.RNWortiseNativeAdLoader = nativeModule;
NativeModules.RNWortiseRewarded = nativeModule;

const { onFullscreenDismissed, onFullscreenShown, useAppOpen } = require('../src/useAppOpen');

function Probe({ enabled }: { enabled: boolean }) {
  useAppOpen('test-app-open', enabled);

  return null;
}

describe('useAppOpen', () => {
  let changeState: (state: AppStateStatus) => void;
  let renderer: ReactTestRenderer;

  const render = (enabled: boolean) =>
    act(() => {
      renderer = create(<Probe enabled={enabled} />);
    });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
      changeState = listener as typeof changeState;

      return { remove: jest.fn() } as never;
    });
  });

  afterEach(() => {
    act(() => renderer.unmount());

    jest.useRealTimers();
  });

  it('does nothing until enabled', () => {
    render(false);

    expect(nativeModule.loadAd).not.toHaveBeenCalled();
  });

  it('shows an ad when the app returns to the foreground', () => {
    render(true);

    expect(nativeModule.loadAd).toHaveBeenCalledTimes(1);

    changeState('active');

    expect(nativeModule.tryToShowAd).not.toHaveBeenCalled();

    changeState('background');
    changeState('active');

    expect(nativeModule.tryToShowAd).toHaveBeenCalledTimes(1);
  });

  it('skips the return from another fullscreen ad', () => {
    render(true);

    DeviceEventEmitter.emit('onInterstitialShown', null);
    changeState('background');
    changeState('active');
    DeviceEventEmitter.emit('onInterstitialDismissed', null);

    changeState('background');
    changeState('active');

    expect(nativeModule.tryToShowAd).not.toHaveBeenCalled();

    jest.advanceTimersByTime(2000);
    changeState('background');
    changeState('active');

    expect(nativeModule.tryToShowAd).toHaveBeenCalledTimes(1);
  });

  it('skips the return from another screen of the app', () => {
    render(true);

    onFullscreenShown();
    changeState('background');
    changeState('active');
    onFullscreenDismissed();

    expect(nativeModule.tryToShowAd).not.toHaveBeenCalled();
  });
});
