import { ConfigPlugin } from '@expo/config-plugins';
type PluginParameters = {
    androidGoogleAppId?: string;
    iosGoogleAppId?: string;
};
declare const withReactNativeWortise: ConfigPlugin<PluginParameters>;
export default withReactNativeWortise;
