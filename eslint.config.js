import js from '@eslint/js';
import pluginQuery from '@tanstack/eslint-plugin-query';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import checkFile from 'eslint-plugin-check-file';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/* -------------------------------------------------------------------------- */
/* FSD: tầng và quy tắc import (docs/architecture.md)                         */
/* -------------------------------------------------------------------------- */

/** Thứ tự từ trên xuống: một tầng chỉ được import các tầng đứng SAU nó. */
const LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared'];
const SLICED_LAYERS = ['pages', 'widgets', 'features', 'entities'];

const boundaryElements = [
  ...LAYERS.map((layer) =>
    SLICED_LAYERS.includes(layer)
      ? { type: layer, pattern: `src/${layer}/*`, partialMatch: false, capture: ['slice'] }
      : { type: layer, pattern: `src/${layer}`, partialMatch: false },
  ),
  { type: 'mocks', pattern: 'mocks', partialMatch: false },
  // tiện ích dùng chung cho test
  { type: 'tests', pattern: 'tests', partialMatch: false },
];

const boundaryPolicies = [
  ...LAYERS.map((layer, index) => {
    // app và shared không chia slice nên được import trong chính nó
    const lower = LAYERS.slice(SLICED_LAYERS.includes(layer) ? index + 1 : index);
    return { from: { element: { type: layer } }, allow: { to: { element: { types: lower } } } };
  }),
  // entity A chỉ tham chiếu entity B qua public API dành riêng: entities/B/@x/A.ts
  {
    from: { element: { type: 'entities' } },
    allow: {
      to: {
        element: { type: 'entities', fileInternalPath: '@x/{{ from.element.captured.slice }}.ts' },
      },
    },
  },
  // fake backend: chỉ app (bật mock khi dev) và file test được dùng
  { from: { element: { type: 'app' } }, allow: { to: { element: { type: 'mocks' } } } },
  {
    from: { file: { categories: 'test' } },
    allow: { to: { element: { types: ['mocks', 'tests'] } } },
  },
  {
    from: { element: { type: 'mocks' } },
    allow: { to: { element: { types: ['mocks', 'shared'] } } },
  },
];

/* -------------------------------------------------------------------------- */
/* Import bị cấm theo từng vị trí                                              */
/* -------------------------------------------------------------------------- */

const PUBLIC_API_PATTERNS = [
  {
    regex: '^@/(pages|widgets|features)/[^/]+/.+',
    message: 'Chỉ import qua public API (index.ts) của slice.',
  },
  {
    regex: '^@/entities/[^/]+/(?!@x/).+',
    message: 'Chỉ import qua public API (index.ts) của entity, hoặc @x.',
  },
];

const AXIOS_PATH = {
  name: 'axios',
  message: 'Chỉ shared/api được dùng axios trực tiếp. Hãy dùng `request` từ @/shared/api.',
};

const ROUTE_HOOKS_PATH = {
  name: '@tanstack/react-router',
  importNames: ['useSearch', 'getRouteApi'],
  message:
    'Widget/feature/entity/shared không đọc search params từ route. Page đọc rồi truyền xuống qua props.',
};

const MOCKS_PATTERN = {
  regex: '^@mocks(/|$)',
  message: 'Mock chỉ được dùng ở app/main (dev) và trong file test.',
};

function restrictedImports({ axios = false, routeHooks = false, mocks = false } = {}) {
  return {
    'no-restricted-imports': [
      'error',
      {
        paths: [...(axios ? [] : [AXIOS_PATH]), ...(routeHooks ? [] : [ROUTE_HOOKS_PATH])],
        patterns: [...PUBLIC_API_PATTERNS, ...(mocks ? [] : [MOCKS_PATTERN])],
      },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* Cú pháp bị cấm                                                              */
/* -------------------------------------------------------------------------- */

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const COLOR_UTILITIES = 'bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder';
const HARDCODED_COLOR = `(?:^|[\\s:])(?:${COLOR_UTILITIES})-(?:white|black|(?:${PALETTE})-\\d{2,3})(?![\\w-])`;
const COLOR_MESSAGE =
  'Không hardcode màu. Dùng token của theme (bg-background, text-foreground, text-muted-foreground...).';

const SYNTAX = {
  defaultExport: {
    selector: 'ExportDefaultDeclaration',
    message: 'Chỉ dùng named export.',
  },
  colorInString: { selector: `Literal[value=/${HARDCODED_COLOR}/]`, message: COLOR_MESSAGE },
  colorInTemplate: {
    selector: `TemplateElement[value.raw=/${HARDCODED_COLOR}/]`,
    message: COLOR_MESSAGE,
  },
  zodNamedImport: {
    selector:
      "ImportDeclaration[source.value='zod'] > :matches(ImportSpecifier[imported.name='z'], ImportDefaultSpecifier)",
    message: "Dùng `import * as z from 'zod'` để bundler loại được phần không dùng.",
  },
  viteEnvAccess: {
    selector: 'MemberExpression[object.object.type="MetaProperty"][property.name=/^VITE_/]',
    message: 'Đọc biến môi trường qua `env` từ @/shared/config.',
  },
};

const restrictedSyntax = (...entries) => ({ 'no-restricted-syntax': ['error', ...entries] });

export default defineConfig([
  globalIgnores([
    'dist',
    'dist-e2e',
    'coverage',
    'playwright-report',
    'test-results',
    'public',
    '.tanstack',
    'src/app/routeTree.gen.ts',
    'src/shared/api/generated',
  ]),

  /* Nền chung cho TypeScript, có type information */
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      pluginQuery.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'simple-import-sort': simpleImportSort },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^\\u0000'],
            ['^node:', '^react$', '^react-dom', '^@?\\w'],
            ['^@/app(/|$)'],
            ['^@/pages(/|$)'],
            ['^@/widgets(/|$)'],
            ['^@/features(/|$)'],
            ['^@/entities(/|$)'],
            ['^@/shared(/|$)'],
            ['^@mocks(/|$)'],
            ['^\\.\\.', '^\\.'],
            ['\\.css$'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      // redirect() và notFound() của TanStack Router được thiết kế để throw
      '@typescript-eslint/only-throw-error': [
        'error',
        {
          allow: [
            {
              from: 'package',
              package: '@tanstack/router-core',
              name: ['Redirect', 'NotFoundError'],
            },
          ],
        },
      ],
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },

  /* Kiến trúc FSD */
  {
    files: ['src/**/*.{ts,tsx}', 'mocks/**/*.{ts,tsx}'],
    plugins: { boundaries, 'check-file': checkFile },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.app.json' } },
      'boundaries/include': ['src/**/*', 'mocks/**/*', 'tests/**/*'],
      'boundaries/elements': boundaryElements,
      'boundaries/files': [{ pattern: '**/*.test.{ts,tsx}', category: 'test' }],
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies: boundaryPolicies }],
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.{ts,tsx}': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      ...restrictedSyntax(
        SYNTAX.defaultExport,
        SYNTAX.zodNamedImport,
        SYNTAX.colorInString,
        SYNTAX.colorInTemplate,
        SYNTAX.viteEnvAccess,
      ),
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/routes/**', 'src/**/@x/**'],
    rules: {
      'check-file/folder-naming-convention': ['error', { 'src/**/': 'KEBAB_CASE' }],
    },
  },
  // Tên file route do TanStack Router quy định (__root, _app, $userId)
  {
    files: ['src/app/routes/**'],
    rules: { 'check-file/filename-naming-convention': 'off' },
  },
  // Nơi duy nhất được đọc import.meta.env
  {
    files: ['src/shared/config/**'],
    rules: restrictedSyntax(SYNTAX.defaultExport, SYNTAX.zodNamedImport),
  },

  /* Import bị cấm theo vị trí (các block sau ghi đè block trước) */
  { files: ['src/**/*.{ts,tsx}'], rules: restrictedImports() },
  { files: ['src/app/**', 'src/pages/**'], rules: restrictedImports({ routeHooks: true }) },
  { files: ['src/shared/api/**'], rules: restrictedImports({ axios: true }) },
  { files: ['src/app/main.tsx'], rules: restrictedImports({ routeHooks: true, mocks: true }) },
  {
    files: ['**/*.test.{ts,tsx}', 'tests/**'],
    rules: restrictedImports({ axios: true, routeHooks: true, mocks: true }),
  },

  /* React */
  {
    files: ['src/**/*.tsx'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite()],
  },
  // Component do mình viết: giữ nhỏ, tách logic sang model/
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx', 'src/shared/ui/*.tsx'],
    rules: { 'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }] },
  },
  // Primitive của shadcn (file phẳng trong shared/ui): code vendor, hạn chế sửa
  {
    files: ['src/shared/ui/*.tsx', 'src/shared/lib/hooks/use-mobile.ts'],
    rules: {
      ...restrictedSyntax(SYNTAX.defaultExport),
      'react-refresh/only-export-components': 'off',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      eqeqeq: 'off',
    },
  },
  // File route export `Route` chứ không export component
  {
    files: ['src/app/routes/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },

  /* Test */
  {
    files: ['**/*.test.{ts,tsx}', 'tests/**', 'e2e/**'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/unbound-method': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },

  /* File cấu hình chạy trên Node; một số tool bắt buộc default export */
  {
    files: ['*.config.ts', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },

  // Type của plugin Steiger không phân giải được qua type-aware lint (tsc vẫn kiểm tra file này)
  {
    files: ['steiger.config.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },

  prettierConfig,
]);
