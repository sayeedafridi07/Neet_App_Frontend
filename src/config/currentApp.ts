import Constants from 'expo-constants';
import { APPS, type AppConfig, type AppVariant } from './apps';

// Only the variant slug is injected by app.config.ts; everything else is read from APPS,
// so new fields in apps.ts work without restarting the bundler.
const slug = (Constants.expoConfig?.extra?.app?.slug ?? 'neet-en') as AppVariant;

export const currentApp: AppConfig = APPS[slug];
