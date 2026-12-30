
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|@remix-run)[\\/]/,
              priority: 30,
            },
            {
              name: 'supabase-vendor',
              test: /node_modules[\\/]@supabase[\\/]/,
              priority: 25,
            },
            {
              name: 'markdown-vendor',
              test: /node_modules[\\/](react-markdown|remark-gfm|remark-parse|remark-rehype|rehype-raw|rehype-stringify|unified|micromark)[\\/]/,
              priority: 20,
            },
            {
              name: 'animation-vendor',
              test: /node_modules[\\/](gsap|@gsap)[\\/]/,
              priority: 15,
            },
            {
              name: 'vendor',
              test: /node_modules[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
