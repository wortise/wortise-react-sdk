import { NativeModules } from 'react-native';

export type AdvertisingId = {
  detail: string;
  id: string | null;
};

type SampleModule = {
  copyToClipboard(text: string): void;
  getAdvertisingId(): Promise<AdvertisingId>;
  openAdInspector(): Promise<void>;
  requestTracking(): Promise<void>;
};

export default NativeModules.SampleModule as SampleModule;
