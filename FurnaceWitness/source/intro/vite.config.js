import {defineConfig} from 'vite';
import tailwind from 'tailwindcss';
export default defineConfig({
  base:'/assets/intro/',
  css:{postcss:{plugins:[tailwind({content:['./opening.tsx'],corePlugins:{preflight:false}})]}},
  build:{outDir:'../../assets/intro',emptyOutDir:false,rollupOptions:{input:'opening.tsx',output:{entryFileNames:'opening.js',assetFileNames:'opening.[ext]'}}}
});
