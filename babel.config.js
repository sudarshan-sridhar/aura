module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo auto-loads react-native-worklets/plugin in SDK 54+,
    // so no explicit plugins entry is needed. Adding it manually causes a
    // "Reanimated babel plugin installed twice" error at runtime.
    presets: ['babel-preset-expo'],
  };
};
