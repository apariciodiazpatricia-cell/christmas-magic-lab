import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import eslintConfigPrettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'node_modules']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    plugins: {
      'react-refresh': reactRefresh,
    },
    rules: {
      'react/prop-types': 'off',
      // React Three Fiber replaces DOM intrinsics with three.js objects
      // (<mesh>, <points>, <meshStandardMaterial>…) and their props are
      // scene-graph properties (position, args, castShadow…). This rule
      // validates them against the HTML spec, which does not apply here.
      'react/no-unknown-property': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    // The scene layer mutates the three.js graph inside useFrame by
    // contract (materials, uniforms, camera, typed arrays) — that is the
    // canonical R3F animation loop. React-Compiler immutability rules
    // assume an immutable render output and cannot model it, so they are
    // scoped off below `src/scene/`.
    files: ['src/scene/**/*.jsx'],
    rules: {
      'react-hooks/immutability': 'off',
    },
  },
  eslintConfigPrettier,
)
