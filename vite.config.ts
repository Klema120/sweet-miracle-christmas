import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { business as b } from './src/config/business.ts'

const repo = process.env.GITHUB_REPOSITORY
const path = repo?.split('/')[1]
const base = process.env.VITE_BASE || (path && !path.endsWith('.github.io') ? '/' + path + '/' : '/')
const origin =
  b.seo.url || (repo ? 'https://' + repo.split('/')[0].toLowerCase() + '.github.io' + base : base)
const title = b.seo.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

export default defineConfig({
  base,
  build: { license: { fileName: 'third-party-licenses.md' } },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'business-head',
      transformIndexHtml(html) {
        const meta = {
          description: b.seo.description,
          robots: b.seo.noindex ? 'noindex,nofollow' : 'index,follow',
          'theme-color': b.palette.dark,
          'og:title': b.seo.title,
          'og:description': b.seo.description,
          'og:type': 'website',
          'og:locale': 'ru_RU',
          'og:image': origin + b.seo.image,
          'og:url': origin,
        }
        return {
          html: html.replace('__TITLE__', () => title),
          tags: [
            ...Object.entries(meta).map(([name, content]) => ({
              tag: 'meta',
              attrs: { [name.startsWith('og:') ? 'property' : 'name']: name, content },
            })),
            { tag: 'link', attrs: { rel: 'icon', href: base + b.logo } },
          ],
        }
      },
    },
  ],
})
