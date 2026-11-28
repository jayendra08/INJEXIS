import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  html: {
    template: './index.html',
    title: 'InvoiceGuard | AI Agent Security Harness & HITL Workflow',
    meta: {
      viewport: 'width=device-width, initial-scale=1.0',
      description: 'Security runtime harness for AI invoice-processing agents with isolated extraction, prompt injection defense, policy gates, and human approval.',
    },
  },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/connect': 'http://127.0.0.1:5000',
    },
  },
  resolve: {
    alias: {
      '@': './src',
    },
  },
  source: {
    entry: {
      index: './src/index.tsx',
    },
  },
});
