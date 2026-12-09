module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Lets Drizzle's generated .sql migrations be bundled as strings.
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
