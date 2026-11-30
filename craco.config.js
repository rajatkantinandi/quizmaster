const path = require('path');

const reactCompiler = require.resolve('babel-plugin-react-compiler');
const appBabelOverrides = require.resolve('babel-preset-react-app/webpack-overrides');

module.exports = {
  babel: {
    plugins: [reactCompiler],
    loaderOptions: (options) => {
      const otherPlugins = options.plugins.filter((plugin) => plugin !== reactCompiler);
      return {
        ...options,
        plugins: options.customize === appBabelOverrides ? [reactCompiler, ...otherPlugins] : otherPlugins,
      };
    },
  },
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  jest: {
    babel: { addPlugins: true },
    configure: (config) => {
      config.moduleNameMapper = {
        ...config.moduleNameMapper,
        '^@/(.*)$': '<rootDir>/src/$1',
      };
      config.transform = {
        '^.+\\.svg$': require.resolve('./scripts/jest-svg-transformer'),
        ...config.transform,
      };
      return config;
    },
  },
};
