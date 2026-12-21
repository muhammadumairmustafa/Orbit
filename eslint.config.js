import ts from "typescript-eslint";
export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { parser: ts.parser },
    rules: {
      "no-dupe-keys": "error",
      "no-constant-condition": "error",
      "no-unreachable": "error",
      "no-redeclare": "error",
      "no-debugger": "error",
      "no-self-assign": "error",
    },
  },
];
