import { EmitterSubscription, NativeEventEmitter } from 'react-native';
import { WortiseRequestParameters } from './WortiseRequestParameters';

export interface WortiseFullscreenAdOptions {
  autoRefresh?: boolean;
}

export interface WortiseReloadableAdOptions extends WortiseFullscreenAdOptions {
  reloadOnDismissed?: boolean;
}

export interface WortiseAppOpenAdOptions extends WortiseFullscreenAdOptions {
  autoReload?: boolean;
}

interface FullscreenNativeModule {
  cooldownRemainingMs(adUnitId: string | null): Promise<number>;
  destroy(adUnitId: string | null): void;
  isAvailable(adUnitId: string | null): Promise<boolean>;
  isDestroyed(adUnitId: string | null): Promise<boolean>;
  isInCooldown(adUnitId: string | null): Promise<boolean>;
  isShowing(adUnitId: string | null): Promise<boolean>;
  loadAd(adUnitId: string | null, parameters: WortiseRequestParameters): void;
  pollAd(adUnitId: string): Promise<boolean>;
  reloadAd(adUnitId: string | null, parameters: WortiseRequestParameters): void;
  setAutoRefresh(adUnitId: string | null, enabled: boolean): void;
  showAd(adUnitId: string | null): Promise<boolean>;
}

export function createFullscreenAd<EventMap extends object>(
  nativeModule: FullscreenNativeModule,
  emitter: NativeEventEmitter,
  getAdUnitId: () => string | null,
  isDefault = false,
  onDestroy?: (adUnitId: string | null) => void,
) {
  const subscriptions = new Map<keyof EventMap & string, Set<EmitterSubscription>>();

  return {
    get cooldownRemainingMs(): Promise<number> {
      return nativeModule.cooldownRemainingMs(getAdUnitId());
    },

    get isAvailable(): Promise<boolean> {
      return nativeModule.isAvailable(getAdUnitId());
    },

    get isDestroyed(): Promise<boolean> {
      return nativeModule.isDestroyed(getAdUnitId());
    },

    get isInCooldown(): Promise<boolean> {
      return nativeModule.isInCooldown(getAdUnitId());
    },

    get isShowing(): Promise<boolean> {
      return nativeModule.isShowing(getAdUnitId());
    },

    addEventListener<K extends keyof EventMap & string>(
      eventType: K,
      handler: (event: EventMap[K]) => void,
    ): EmitterSubscription {
      const subscription = emitter.addListener(eventType, event => {
        const scopedEvent = event as { adUnitId: string; data?: EventMap[K] };
        const hasData = Object.prototype.hasOwnProperty.call(scopedEvent, 'data');

        // Default listeners keep receiving preload events for every ad unit.
        if ((hasData || !isDefault) && scopedEvent.adUnitId !== getAdUnitId()) {
          return;
        }

        handler(hasData ? (scopedEvent.data as EventMap[K]) : (event as EventMap[K]));
      });

      const listeners = subscriptions.get(eventType) ?? new Set<EmitterSubscription>();

      listeners.add(subscription);
      subscriptions.set(eventType, listeners);

      const remove = subscription.remove.bind(subscription);

      subscription.remove = () => {
        listeners.delete(subscription);

        if (listeners.size === 0) subscriptions.delete(eventType);

        remove();
      };

      return subscription;
    },

    destroy(): void {
      const adUnitId = getAdUnitId();
      nativeModule.destroy(adUnitId);
      onDestroy?.(adUnitId);
    },

    loadAd(requestParameters?: WortiseRequestParameters): void {
      nativeModule.loadAd(getAdUnitId(), requestParameters ?? {});
    },

    reloadAd(requestParameters?: WortiseRequestParameters): void {
      nativeModule.reloadAd(getAdUnitId(), requestParameters ?? {});
    },

    removeAllListeners(eventType: keyof EventMap & string): void {
      subscriptions.get(eventType)?.forEach(subscription => subscription.remove());
    },

    setAutoRefresh(autoRefresh: boolean): void {
      nativeModule.setAutoRefresh(getAdUnitId(), autoRefresh);
    },

    showAd(): Promise<boolean> {
      return nativeModule.showAd(getAdUnitId());
    },
  };
}
