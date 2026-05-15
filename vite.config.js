import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'src/main.jsx',
        'src/**/*.test.{js,jsx}',
        'src/**/*.spec.{js,jsx}',
      ],
    },
  },
  server: {
    proxy: {
      '/api/v1/auth': 'http://localhost:8081',
      '/api/v1/admin': 'http://localhost:8081',
      '/posts': 'http://localhost:8082',
      '/comments': 'http://localhost:8083',
      '/likes': 'http://localhost:8084',
      '/follows': 'http://localhost:8085',
      '/notifications': 'http://localhost:8086',
      '/media': 'http://localhost:8087',
      '/stories': 'http://localhost:8087',
      '/search': 'http://localhost:8088',
      '/hashtags': 'http://localhost:8088',
      '/reports': 'http://localhost:8082',
      '/payments': 'http://localhost:8089',
    },
  },
})
