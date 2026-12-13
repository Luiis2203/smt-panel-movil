// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
// Reglas de seguridad (análisis estático): https://github.com/eslint-community/eslint-plugin-security
const pluginSecurity = require('eslint-plugin-security');

module.exports = defineConfig([
  expoConfig,
  pluginSecurity.configs.recommended,
  {
    ignores: ['dist/*'],
  },
]);
