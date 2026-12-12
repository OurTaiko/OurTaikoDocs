import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { theme, useOpenapi } from 'vitepress-openapi/client'
import 'vitepress-openapi/dist/style.css'
import spec from '../../public/openapi/net.json' with { type: 'json' }
import ApiOperation from './ApiOperation.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  async enhanceApp({ app }) {
    useOpenapi({
      spec,
      config: {
        operation: {
          // No "Try it": a browser on this site is not let in by the API (a write must come
          // from net.ourtaiko.org's own pages, and the API sends no CORS headers).
          hiddenSlots: ['playground', 'branding'],
        },
        path: { showBaseURL: true },
        codeSamples: { defaultLang: 'curl' },
        response: { responseCodeSelector: 'select' },
      },
    })
    theme.enhanceApp({ app })
    app.component('ApiOperation', ApiOperation)
  },
} satisfies Theme
