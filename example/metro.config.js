const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const root = path.resolve(__dirname, '..');
const rootModules = path.join(root, 'node_modules').replace(/[/\\^$*+?.()|[\]{}]/g, '\\$&');

module.exports = mergeConfig(getDefaultConfig(__dirname), {
  resolver: {
    blockList: [new RegExp(`^${rootModules}/.*$`)],
    extraNodeModules: { '@wortise/react-native-sdk': root },
    nodeModulesPaths: [path.join(__dirname, 'node_modules')],
  },
  watchFolders: [root],
});
