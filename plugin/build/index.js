"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const config_plugins_1 = require("@expo/config-plugins");
const MAVEN_URLS = [
    'https://maven.wortise.com/artifactory/public',
    'https://artifact.bytedance.com/repository/pangle',
    'https://artifactory.bidmachine.io/bidmachine',
];
// WortiseSDK pre-releases, and finals once CocoaPods trunk is read-only, are only in the Wortise
// specs repo. Declaring any source disables the implicit trunk one, so declare both.
const POD_SOURCES = [
    'https://cdn.cocoapods.org/',
    'https://github.com/wortise/cocoapods-specs.git',
];
function addPodSources(podfile) {
    const missing = POD_SOURCES.filter(url => !podfile.includes(url));
    if (missing.length === 0)
        return podfile;
    return missing.map(url => `source '${url}'`).join('\n') + '\n' + podfile;
}
function addMavenRepository(gradle, url) {
    if (gradle.includes(url))
        return gradle;
    const allprojectsRegex = /allprojects\s*{[^]*?repositories\s*{/;
    const dependencyResolutionRegex = /dependencyResolutionManagement\s*{[^]*?repositories\s*{/;
    if (allprojectsRegex.test(gradle)) {
        return gradle.replace(allprojectsRegex, match => `${match}\n        maven { url "${url}" }`);
    }
    if (dependencyResolutionRegex.test(gradle)) {
        return gradle.replace(dependencyResolutionRegex, match => `${match}\n        maven { url "${url}" }`);
    }
    console.warn(`Could not inject maven repository '${url}' into build.gradle. ` +
        'Add it manually under allprojects { repositories { ... } }.');
    return gradle;
}
function addMavenRepositories(gradle) {
    return MAVEN_URLS.reduce(addMavenRepository, gradle);
}
function addReplacingMainApplicationMetaDataItem(manifest, itemName, itemValue) {
    config_plugins_1.AndroidConfig.Manifest.ensureToolsAvailable(manifest);
    const newItem = {
        $: {
            'android:name': itemName,
            'android:value': itemValue,
            'tools:replace': 'android:value',
        },
    };
    const mainApplication = config_plugins_1.AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    mainApplication['meta-data'] = mainApplication['meta-data'] ?? [];
    const existingItem = mainApplication['meta-data'].find(item => item.$['android:name'] === itemName);
    if (existingItem) {
        existingItem.$['android:value'] = itemValue;
        existingItem.$['tools:replace'] =
            'android:value';
    }
    else {
        mainApplication['meta-data'].push(newItem);
    }
    return manifest;
}
const withAndroidGoogleAppId = (config, appId) => {
    if (appId === undefined)
        return config;
    return (0, config_plugins_1.withAndroidManifest)(config, config => {
        addReplacingMainApplicationMetaDataItem(config.modResults, 'com.google.android.gms.ads.APPLICATION_ID', appId);
        return config;
    });
};
const withIosGoogleAppId = (config, appId) => {
    if (appId === undefined)
        return config;
    return (0, config_plugins_1.withInfoPlist)(config, config => {
        config.modResults.GADApplicationIdentifier = appId;
        return config;
    });
};
const withMavenRepositories = config => {
    return (0, config_plugins_1.withProjectBuildGradle)(config, config => {
        config.modResults.contents = addMavenRepositories(config.modResults.contents);
        return config;
    });
};
const withPodSources = config => {
    return (0, config_plugins_1.withDangerousMod)(config, [
        'ios',
        async (config) => {
            const podfilePath = path_1.default.join(config.modRequest.platformProjectRoot, 'Podfile');
            const podfile = await fs_1.default.promises.readFile(podfilePath, 'utf8');
            await fs_1.default.promises.writeFile(podfilePath, addPodSources(podfile));
            return config;
        },
    ]);
};
const withReactNativeWortise = (config, { androidGoogleAppId, iosGoogleAppId } = {}) => {
    if (androidGoogleAppId === undefined) {
        console.warn("No 'androidGoogleAppId' was provided. Google ads may not be served on Android without it.");
    }
    if (iosGoogleAppId === undefined) {
        console.warn("No 'iosGoogleAppId' was provided. The native Google Mobile Ads SDK will crash on iOS without it.");
    }
    return (0, config_plugins_1.withPlugins)(config, [
        // Android
        [withAndroidGoogleAppId, androidGoogleAppId],
        withMavenRepositories,
        // iOS
        [withIosGoogleAppId, iosGoogleAppId],
        withPodSources,
    ]);
};
exports.default = withReactNativeWortise;
