const { getSentryExpoConfig } = require('@sentry/react-native/metro');

// Sentry's Expo config wraps Expo's default and adds debug IDs so crash stack traces map back to source.
const config = getSentryExpoConfig(__dirname);
config.resolver.sourceExts.push('sql');

module.exports = config;
