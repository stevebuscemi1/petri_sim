import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'simulation': ['./src/core/Simulation.ts', './src/core/Grid.ts', './src/core/PheromoneGrid.ts'],
          'ui': ['./src/ui/Renderer.ts', './src/ui/UIManager.ts']
        }
      }
    }
  },
  server: {
    port: 5173,
    open: true
  }
});
