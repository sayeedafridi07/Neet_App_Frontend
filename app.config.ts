import type { ConfigContext, ExpoConfig } from 'expo/config';
import { APPS, brandingPath, type AppVariant } from './src/config/apps.ts';

// Base config comes from app.json; this file only overrides per-variant values.
const variant = (process.env.APP_VARIANT ?? 'neet-en') as AppVariant;
const app = APPS[variant];
if (!app) {
  throw new Error(`Unknown APP_VARIANT "${variant}". Expected one of: ${Object.keys(APPS).join(', ')}`);
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const icon = brandingPath(variant, 'icon.png');
  const splash = brandingPath(variant, 'logo.png');
  const splashDark = brandingPath(variant, 'logo-dark.png');

  const plugins: ExpoConfig['plugins'] = (config.plugins ?? []).map((plugin): NonNullable<ExpoConfig['plugins']>[number] => {
    if (!Array.isArray(plugin)) return plugin;
    const [pluginName, options] = plugin;
    if (pluginName === 'expo-splash-screen') {
      return [pluginName, { ...options, image: splash, dark: { ...options.dark, image: splashDark } }];
    }
    if (pluginName === 'expo-notifications') {
      return [pluginName, { ...options, icon, color: app.primaryColor }];
    }
    return plugin;
  });

  return {
    ...config,
    name: app.name,
    slug: config.slug!, // keep the existing Expo project slug
    icon,
    ios: { ...config.ios, icon, bundleIdentifier: app.bundleId },
    android: {
      ...config.android,
      package: app.bundleId,
      adaptiveIcon: { ...config.android?.adaptiveIcon, foregroundImage: icon },
    },
    web: { ...config.web, favicon: icon },
    plugins,
    // OTA: each variant's binary listens on its own channel (named after the variant),
    // so `eas update --channel jee-hi` only reaches GemiJEE Hindi builds.
    updates: {
      ...config.updates,
      requestHeaders: { 'expo-channel-name': variant },
    },
    extra: {
      ...config.extra,
      app: { slug: app.slug },
    },
  };
};
