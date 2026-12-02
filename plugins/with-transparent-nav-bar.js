const { AndroidConfig, withAndroidStyles } = require('@expo/config-plugins');

// Android 3-button navigation: RN 0.88 edge-to-edge keeps an opaque scrim under the nav bar unless the
// theme sets enforceNavigationBarContrast=false. With it off, the app draws behind a transparent bar
// (like the gesture bar in Figma) and useSafeAreaInsets().bottom covers it. Dark icons so they read
// on white and caramel footers. Needs a dev build (CNG), no effect in Expo Go.
module.exports = (config) =>
  withAndroidStyles(config, (c) => {
    const parent = AndroidConfig.Styles.getAppThemeGroup();
    for (const [name, value] of [
      ['android:enforceNavigationBarContrast', 'false'],
      ['android:windowLightNavigationBar', 'true'],
    ]) {
      c.modResults = AndroidConfig.Styles.assignStylesValue(c.modResults, { add: true, parent, name, value });
    }
    return c;
  });
