import parser from "@typescript-eslint/parser";

export default [
  {
    files: ["app/**/*.{ts,tsx}", "lib/**/*.ts", "scripts/**/*.{mjs,cjs}"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-constant-condition": "error",
      "no-debugger": "error",
      "no-dupe-else-if": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-eval": "error",
      "no-fallthrough": "error",
      "no-invalid-regexp": "error",
      "no-self-assign": "error",
      "no-unsafe-finally": "error",
      "no-unreachable": "error",
      "no-unsafe-optional-chaining": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      eqeqeq: ["error", "always", { null: "ignore" }],
    },
  },
];
