module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"]
    // ไม่ต้องมี plugins: ["expo-router/babel"] แล้ว
  };
};
