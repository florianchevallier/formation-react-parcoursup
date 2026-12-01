import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended, reactHooks.configs.flat['recommended-latest']],
    files: ['**/*.{ts,tsx}'],
    // tsconfigRootDir explicite : l'extension ESLint de VS Code charge demos et fil-rouge dans le même process
    languageOptions: { globals: globals.browser, parserOptions: { tsconfigRootDir: import.meta.dirname } },
    plugins: { 'react-refresh': reactRefresh },
    rules: { 'react-refresh/only-export-components': ['warn', { allowConstantExport: true }] },
  },
  // Ces fichiers mélangent volontairement composants et non-composants (routeur, contexte + hook) :
  // seul le rechargement à chaud (HMR) en pâtit, pas l'application.
  { files: ['src/router.tsx', 'src/api/ApiContext.tsx', 'src/test/**'], rules: { 'react-refresh/only-export-components': 'off' } },
)
