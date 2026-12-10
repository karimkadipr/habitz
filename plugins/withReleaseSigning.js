/**
 * Signs Android release builds with the Habitz upload key.
 *
 * Every Play Store update must be signed with the same key as the first upload,
 * or Google refuses it, so the key lives outside the repo and is read from
 * ~/.gradle/gradle.properties:
 *
 *   HABITZ_UPLOAD_STORE_FILE=C:/Users/you/.habitz/habitz-upload.jks
 *   HABITZ_UPLOAD_STORE_PASSWORD=...
 *   HABITZ_UPLOAD_KEY_ALIAS=habitz-upload
 *   HABITZ_UPLOAD_KEY_PASSWORD=...
 *
 * Without those properties, release builds fall back to the debug key: fine for
 * trying an APK on your own phone, never accepted by Play.
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_SIGNING = `
        release {
            if (findProperty('HABITZ_UPLOAD_STORE_FILE')) {
                storeFile file(findProperty('HABITZ_UPLOAD_STORE_FILE'))
                storePassword findProperty('HABITZ_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('HABITZ_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('HABITZ_UPLOAD_KEY_PASSWORD')
            }
        }`;

const RELEASE_USES_UPLOAD_KEY = `signingConfig findProperty('HABITZ_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`;

function addReleaseSigningConfig(gradle) {
  if (gradle.includes("HABITZ_UPLOAD_STORE_FILE')) {")) return gradle;
  return gradle.replace(/signingConfigs \{\n(\s*debug \{[^}]*\})/, (all) => all + RELEASE_SIGNING);
}

function useUploadKeyForRelease(gradle) {
  return gradle.replace(
    /(release \{\n(?:\s*\/\/.*\n)*\s*)signingConfig signingConfigs\.debug/,
    `$1${RELEASE_USES_UPLOAD_KEY}`,
  );
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    mod.modResults.contents = useUploadKeyForRelease(addReleaseSigningConfig(mod.modResults.contents));
    return mod;
  });
};
