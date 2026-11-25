const { withXcodeProject } = require('expo/config-plugins');

/**
 * Makes Turkish the Xcode project's development language, so App Store Connect lists the binary as Turkish.
 * Expo's iOS template defaults to English (developmentRegion = en, knownRegions = (en, Base)) and app.json has no
 * setting for it. The rest lives in app.json: CFBundleDevelopmentRegion / CFBundleLocalizations under
 * ios.infoPlist, and the tr.lproj folder from `locales.tr`.
 */
const REGION = 'tr';

module.exports = function withTurkishLocale(config) {
  return withXcodeProject(config, (c) => {
    const section = c.modResults.pbxProjectSection();
    for (const key of Object.keys(section)) {
      const p = section[key];
      if (key.endsWith('_comment') || typeof p !== 'object') continue;
      p.developmentRegion = REGION;
      p.knownRegions = [REGION, 'Base'];
    }
    return c;
  });
};
