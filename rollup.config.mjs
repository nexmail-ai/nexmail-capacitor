const output = { sourcemap: true, globals: { '@capacitor/core': 'capacitorExports' } };

export default {
  input: 'dist/esm/index.js',
  external: ['@capacitor/core'],
  output: [
    { ...output, file: 'dist/plugin.js', format: 'iife', name: 'capacitorNexmailPush' },
    { ...output, file: 'dist/plugin.cjs.js', format: 'cjs' },
  ],
};
