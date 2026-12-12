import { defineConfig, type DefaultTheme } from 'vitepress'
import { apiPrefix, operationsByTag } from './api'

// One locale of the site: its address prefix and the words of its navigation.
type Locale = {
  base: string
  nav: { net: string; overview: string; reference: string }
  outline: string
  docFooter: { prev: string; next: string }
  lastUpdated?: string
  returnToTop: string
  sidebarMenu: string
  darkMode: string
  langMenu: string
}

const method = (m: string) => `<span class="api-method api-method-${m}">${m.toUpperCase()}</span>`

// The API reference's sidebar: the overview, then every operation under its tag. The operation
// names are the document's own (English) in every locale: they are what a reader searches the
// document, and other people's code, for.
function netSidebar(l: Locale): DefaultTheme.SidebarItem[] {
  return [
    { text: l.nav.net, items: [{ text: l.nav.overview, link: `${l.base}net/` }] },
    ...operationsByTag().map(([tag, ops]) => ({
      text: tag,
      collapsed: true,
      items: ops.map((op) => ({
        text: `${method(op.method)}${op.summary ?? op.operationId}`,
        link: apiPrefix(l.base) + op.operationId,
      })),
    })),
  ]
}

function themeConfig(l: Locale): DefaultTheme.Config {
  return {
    nav: [{ text: l.nav.net, link: `${l.base}net/`, activeMatch: `^${l.base}net/` }],
    sidebar: { [`${l.base}net/`]: netSidebar(l) },
    outline: { label: l.outline },
    docFooter: l.docFooter,
    returnToTopLabel: l.returnToTop,
    sidebarMenuLabel: l.sidebarMenu,
    darkModeSwitchLabel: l.darkMode,
    langMenuLabel: l.langMenu,
  }
}

const zh: Locale = {
  base: '/',
  nav: { net: 'OurTaikoNet API', overview: '概览', reference: '接口参考' },
  outline: '本页目录',
  docFooter: { prev: '上一页', next: '下一页' },
  returnToTop: '回到顶部',
  sidebarMenu: '菜单',
  darkMode: '外观',
  langMenu: '切换语言',
}
const en: Locale = {
  base: '/en/',
  nav: { net: 'OurTaikoNet API', overview: 'Overview', reference: 'Reference' },
  outline: 'On this page',
  docFooter: { prev: 'Previous', next: 'Next' },
  returnToTop: 'Return to top',
  sidebarMenu: 'Menu',
  darkMode: 'Appearance',
  langMenu: 'Change language',
}
const ja: Locale = {
  base: '/ja/',
  nav: { net: 'OurTaikoNet API', overview: '概要', reference: 'リファレンス' },
  outline: '目次',
  docFooter: { prev: '前へ', next: '次へ' },
  returnToTop: 'トップへ戻る',
  sidebarMenu: 'メニュー',
  darkMode: '外観',
  langMenu: '言語を切り替える',
}

export default defineConfig({
  title: 'OurTaiko Docs',
  cleanUrls: true,
  lastUpdated: false,
  locales: {
    root: { label: '简体中文', lang: 'zh-CN', description: 'OurTaiko 的文档', themeConfig: themeConfig(zh) },
    en: { label: 'English', lang: 'en', description: 'Documentation of OurTaiko', themeConfig: themeConfig(en) },
    ja: { label: '日本語', lang: 'ja', description: 'OurTaiko のドキュメント', themeConfig: themeConfig(ja) },
  },
  themeConfig: {
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/OurTaiko' }],
  },
  // An operation's page is named after the operation (net/api/[operationId].paths.ts).
  transformPageData(pageData) {
    if (pageData.params?.pageTitle) pageData.title = pageData.params.pageTitle
    if (pageData.params?.pageDescription) pageData.description = pageData.params.pageDescription
  },
})
