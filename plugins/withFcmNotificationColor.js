const { withAndroidManifest } = require('expo/config-plugins');

// RNFB messaging declares default_notification_color (@color/white) in its own
// manifest; expo-notifications sets it in the app manifest. Let the app win.
module.exports = function withFcmNotificationColor(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    const app = manifest.application?.[0];
    for (const m of app?.['meta-data'] ?? []) {
      if (m.$['android:name'] === 'com.google.firebase.messaging.default_notification_color') {
        m.$['tools:replace'] = 'android:resource';
      }
    }
    return cfg;
  });
};
