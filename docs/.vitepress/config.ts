import { existsSync, readFileSync } from 'node:fs'
import { type DefaultTheme, defineConfig, postcssIsolateStyles } from 'vitepress'
import brand from '../../brand.json'
import pages from './pages.json'

/** The version on npm: every package of the project has the same one. */
const version: string = JSON.parse(
  readFileSync(new URL('../../packages/core/package.json', import.meta.url), 'utf8'),
).version

/**
 * Sidebar of the generated API reference (docs/scripts/api.mjs, run before
 * `dev` and `build`). Empty when the reference has not been generated.
 */
function apiSidebar(): DefaultTheme.SidebarItem[] {
  const file = new URL('../api/typedoc-sidebar.json', import.meta.url)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
}

type Lang = 'en' | 'uz' | 'ru'

/** Text of the navigation and of VitePress's own UI, per language. */
const text = {
  en: {
    guide: 'Guide',
    recipes: 'Recipes',
    api: 'API',
    releases: 'Releases',
    packages: 'Packages',
    pages: {
      'getting-started': 'Getting started',
      concepts: 'Core concepts',
      'basic-and-advanced': 'Basic and advanced',
      saving: 'Saving and loading',
      ssr: 'Server-side rendering',
      frameworks: 'Other frameworks',
      element: 'Web component',
      security: 'Security',
      accessibility: 'Accessibility',
      kit: 'Default kit',
      'headless-ui': 'Headless UI',
      ai: 'Working with AI',
      'whats-new': 'What’s new',
      stability: 'Stability',
      'upgrade-1': 'Upgrading to 1.0',
      'upload-s3': 'Image uploads to S3',
      mentions: 'Mentions from your backend',
      'image-size': 'Image sizes',
      video: 'Videos',
      'custom-blocks': 'Custom blocks',
      'custom-extension': 'Your own extension',
      'custom-toolbar': 'Your own toolbar',
      'existing-html': 'Moving existing HTML',
    },
  },
  uz: {
    guide: "Qo'llanma",
    recipes: 'Retseptlar',
    api: 'API',
    releases: 'Relizlar',
    packages: 'Paketlar',
    pages: {
      'getting-started': 'Boshlash',
      concepts: 'Asosiy tushunchalar',
      'basic-and-advanced': 'Oddiy va kengaytirilgan',
      saving: 'Saqlash va yuklash',
      ssr: 'Serverda render qilish',
      frameworks: "Boshqa framework'lar",
      element: 'Web komponent',
      security: 'Xavfsizlik',
      accessibility: 'Qulaylik (accessibility)',
      kit: 'Standart kit',
      'headless-ui': 'Headless UI',
      ai: 'AI bilan ishlash',
      'whats-new': 'Nima yangi',
      stability: 'Barqarorlik',
      'upgrade-1': "1.0 ga o'tish",
      'upload-s3': "Rasmlarni S3'ga yuklash",
      mentions: "Backend'ingizdan mention'lar",
      'image-size': "Rasm o'lchami",
      video: 'Video',
      'custom-blocks': 'Maxsus bloklar',
      'custom-extension': "O'z extension'ingiz",
      'custom-toolbar': "O'z toolbar'ingiz",
      'existing-html': "Mavjud HTML'ni ko'chirish",
    },
  },
  ru: {
    guide: 'Руководство',
    recipes: 'Рецепты',
    api: 'API',
    releases: 'Релизы',
    packages: 'Пакеты',
    pages: {
      'getting-started': 'Начало работы',
      concepts: 'Основные понятия',
      'basic-and-advanced': 'Базовые и расширенные возможности',
      saving: 'Сохранение и загрузка',
      ssr: 'Рендеринг на сервере',
      frameworks: 'Другие фреймворки',
      element: 'Веб-компонент',
      security: 'Безопасность',
      accessibility: 'Доступность',
      kit: 'Kit по умолчанию',
      'headless-ui': 'Headless UI',
      ai: 'Работа с AI',
      'whats-new': 'Что нового',
      stability: 'Стабильность',
      'upgrade-1': 'Переход на 1.0',
      'upload-s3': 'Загрузка изображений в S3',
      mentions: "Mention'ы с вашего бэкенда",
      'image-size': 'Размер изображений',
      video: 'Видео',
      'custom-blocks': 'Свои блоки',
      'custom-extension': 'Собственный extension',
      'custom-toolbar': 'Собственный toolbar',
      'existing-html': 'Перенос существующего HTML',
    },
  },
} satisfies Record<Lang, unknown>

// Page order, shared with docs/scripts/llms.mjs.
const { guide: guidePages, recipes: recipePages } = pages as {
  guide: (keyof typeof text.en.pages)[]
  recipes: (keyof typeof text.en.pages)[]
}

/** The English site also shows the reference, under /api/; it is English only. */
function withApi(lang: Lang, sidebar: DefaultTheme.SidebarItem[]): DefaultTheme.Sidebar {
  if (lang !== 'en') return sidebar
  return {
    '/api/': [
      { text: text.en.api, items: [{ text: text.en.packages, link: '/api/' }] },
      ...apiSidebar(),
    ],
    '/': sidebar,
  }
}

function themeFor(lang: Lang): DefaultTheme.Config {
  const t = text[lang]
  const base = lang === 'en' ? '' : `/${lang}`
  return {
    footer: footer[lang],
    nav: [
      { text: t.guide, link: `${base}/guide/getting-started` },
      { text: t.recipes, link: `${base}/recipes/upload-s3` },
      { text: t.api, link: `${base}/api/` },
      { text: t.releases, link: `${base}/releases` },
      {
        text: `v${version}`,
        items: [
          { text: t.pages['whats-new'], link: `${base}/guide/whats-new` },
          { text: 'npm', link: `https://www.npmjs.com/org/${brand.slug}` },
          { text: 'GitHub', link: `https://github.com/${brand.repository}/releases` },
        ],
      },
    ],
    sidebar: withApi(lang, [
      {
        text: t.guide,
        items: guidePages.map((page) => ({ text: t.pages[page], link: `${base}/guide/${page}` })),
      },
      {
        text: t.recipes,
        items: recipePages.map((page) => ({
          text: t.pages[page],
          link: `${base}/recipes/${page}`,
        })),
      },
      { text: t.api, items: [{ text: t.packages, link: `${base}/api/` }] },
    ]),
  }
}

const author = '<a href="https://github.com/mfs1011">Ma\'ruf Sheraliyev</a>'

/**
 * The organization behind the editor, by its logo: inline, the "O" and "libs" in `currentColor`
 * so that it follows light and dark mode. VitePress makes every `svg` a block: this one stays in
 * the line.
 */
const onlibs = `<a href="https://github.com/onlibs" title="Onlibs: developer libraries" style="color:var(--vp-c-text-1)"><svg viewBox="0 0 28.25 8" width="49" height="14" style="display:inline-block;vertical-align:-2px" role="img" aria-label="Onlibs"><path d="M6.5 0.8775A4 4 0 0 1 13 4V8H10.5V4A1.5 1.5 0 0 0 7.875 3.0078A4 4 0 0 0 6.5 0.8775Z" fill="#9CA3AF"/><path d="M0 4A4 4 0 1 1 8 4A4 4 0 1 1 0 4ZM2.5 4A1.5 1.5 0 1 0 5.5 4A1.5 1.5 0 1 0 2.5 4Z" fill="currentColor" fill-rule="evenodd"/><path d="M13.82 2L15.44 2L15.44 8L13.82 8M17.88 8L16.26 8L16.26 3.50L17.88 3.50L17.88 8M17.07 3.04Q16.74 3.04 16.50 2.82Q16.27 2.61 16.27 2.30Q16.27 1.99 16.50 1.78Q16.74 1.56 17.07 1.56Q17.40 1.56 17.63 1.78Q17.86 1.99 17.86 2.30Q17.86 2.61 17.63 2.82Q17.40 3.04 17.07 3.04M21.59 8.06Q21.28 8.06 21.03 7.95Q20.78 7.85 20.61 7.67Q20.43 7.49 20.34 7.26L20.30 7.26L20.30 8L18.70 8L18.70 2L20.32 2L20.32 4.29L20.34 4.29Q20.43 4.06 20.60 3.87Q20.77 3.67 21.02 3.56Q21.27 3.44 21.61 3.44Q22.05 3.44 22.45 3.68Q22.85 3.92 23.11 4.43Q23.36 4.94 23.36 5.75Q23.36 6.53 23.12 7.04Q22.88 7.55 22.47 7.80Q22.07 8.06 21.59 8.06M20.99 6.82Q21.22 6.82 21.37 6.69Q21.53 6.56 21.61 6.32Q21.69 6.08 21.69 5.75Q21.69 5.42 21.61 5.18Q21.53 4.94 21.37 4.81Q21.22 4.68 20.99 4.68Q20.77 4.68 20.61 4.81Q20.45 4.94 20.36 5.18Q20.28 5.42 20.28 5.75Q20.28 6.08 20.36 6.32Q20.45 6.56 20.61 6.69Q20.77 6.82 20.99 6.82M26.03 8.08Q25.42 8.08 24.95 7.91Q24.48 7.73 24.19 7.41Q23.90 7.09 23.82 6.65L25.32 6.43Q25.40 6.70 25.58 6.84Q25.76 6.99 26.10 6.99Q26.34 6.99 26.47 6.91Q26.60 6.84 26.60 6.70Q26.60 6.58 26.48 6.50Q26.36 6.42 26.09 6.37L25.29 6.23Q24.61 6.10 24.27 5.77Q23.92 5.44 23.92 4.91Q23.92 4.44 24.18 4.11Q24.43 3.79 24.89 3.61Q25.36 3.44 26 3.44Q26.60 3.44 27.04 3.60Q27.49 3.75 27.76 4.04Q28.03 4.33 28.10 4.74L26.68 4.95Q26.62 4.73 26.45 4.63Q26.27 4.52 26.03 4.52Q25.82 4.52 25.68 4.60Q25.53 4.67 25.53 4.81Q25.53 4.91 25.62 5Q25.71 5.09 25.96 5.13L26.88 5.30Q27.57 5.42 27.91 5.71Q28.25 6.01 28.25 6.51Q28.25 6.99 27.96 7.35Q27.67 7.70 27.17 7.89Q26.67 8.08 26.03 8.08" fill="currentColor"/></svg></a>`

/** Footer: who made it, the licence, and the organization. */
const footer: Record<Lang, DefaultTheme.Footer> = {
  en: {
    message: `Created by ${author}`,
    copyright: `Released under the MIT License.<br>${onlibs}`,
  },
  uz: {
    message: `Muallif: ${author}`,
    copyright: `MIT litsenziyasi ostida tarqatiladi.<br>${onlibs}`,
  },
  ru: { message: `Автор: ${author}`, copyright: `Распространяется по лицензии MIT.<br>${onlibs}` },
}

/** VitePress's built-in labels; English is its default. */
const uiText: Record<Exclude<Lang, 'en'>, DefaultTheme.Config> = {
  uz: {
    outline: { level: [2, 3], label: 'Shu sahifada' },
    docFooter: { prev: 'Oldingi sahifa', next: 'Keyingi sahifa' },
    darkModeSwitchLabel: "Ko'rinish",
    lightModeSwitchTitle: "Yorug' rejimga o'tish",
    darkModeSwitchTitle: "Qorong'i rejimga o'tish",
    sidebarMenuLabel: 'Menyu',
    returnToTopLabel: 'Yuqoriga',
    langMenuLabel: "Tilni o'zgartirish",
    notFound: {
      title: 'SAHIFA TOPILMADI',
      quote: "Bu manzilda sahifa yo'q.",
      linkText: 'Bosh sahifaga',
    },
  },
  ru: {
    outline: { level: [2, 3], label: 'На этой странице' },
    docFooter: { prev: 'Предыдущая страница', next: 'Следующая страница' },
    darkModeSwitchLabel: 'Оформление',
    lightModeSwitchTitle: 'Светлая тема',
    darkModeSwitchTitle: 'Тёмная тема',
    sidebarMenuLabel: 'Меню',
    returnToTopLabel: 'Наверх',
    langMenuLabel: 'Сменить язык',
    notFound: {
      title: 'СТРАНИЦА НЕ НАЙДЕНА',
      quote: 'По этому адресу ничего нет.',
      linkText: 'На главную',
    },
  },
}

export default defineConfig({
  // The project's name: brand.json (see scripts/rebrand.mjs).
  title: brand.name,
  cleanUrls: true,
  // Icons and the social card (files in docs/public).
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#12666f' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: brand.name }],
    ['meta', { property: 'og:image', content: `${brand.docs}/og-image.png` }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],
  lastUpdated: false,
  locales: {
    root: {
      label: 'English',
      lang: 'en',
      description:
        'A framework-agnostic, headless, accessible rich text editor built on ProseMirror.',
      themeConfig: themeFor('en'),
    },
    uz: {
      label: "O'zbekcha",
      lang: 'uz',
      description:
        "ProseMirror asosidagi, framework'ga bog'liq bo'lmagan, headless va accessible rich text editor.",
      themeConfig: { ...themeFor('uz'), ...uiText.uz },
    },
    ru: {
      label: 'Русский',
      lang: 'ru',
      description:
        'Доступный headless-редактор форматированного текста на ProseMirror, не привязанный к фреймворку.',
      themeConfig: { ...themeFor('ru'), ...uiText.ru },
    },
  },
  themeConfig: {
    // The logo has the name in it, so the text title is hidden.
    logo: { light: '/logo-light.png', dark: '/logo-dark.png', alt: brand.name },
    siteTitle: false,
    outline: [2, 3],
    socialLinks: [
      {
        icon: 'github',
        link: `https://github.com/${brand.repository}`,
        ariaLabel: `${brand.name} on GitHub`,
      },
    ],
    search: {
      provider: 'local',
      options: {
        locales: {
          uz: {
            translations: {
              button: { buttonText: 'Qidirish', buttonAriaLabel: 'Qidirish' },
              modal: {
                displayDetails: "Batafsil ro'yxat",
                resetButtonTitle: 'Tozalash',
                backButtonTitle: 'Yopish',
                noResultsText: 'Hech narsa topilmadi',
                footer: {
                  selectText: 'tanlash',
                  navigateText: "o'tish",
                  closeText: 'yopish',
                },
              },
            },
          },
          ru: {
            translations: {
              button: { buttonText: 'Поиск', buttonAriaLabel: 'Поиск' },
              modal: {
                displayDetails: 'Подробный список',
                resetButtonTitle: 'Сбросить',
                backButtonTitle: 'Закрыть',
                noResultsText: 'Ничего не найдено',
                footer: {
                  selectText: 'выбрать',
                  navigateText: 'перейти',
                  closeText: 'закрыть',
                },
              },
            },
          },
        },
      },
    },
  },
  vite: {
    // Use the workspace packages' TypeScript sources, like the examples do.
    resolve: { conditions: ['@writeon/source'] },
    ssr: { noExternal: [/^@writeon\//] },
    // Keep VitePress's article styles (.vp-doc) out of the live editor (.vp-raw),
    // so the demo looks exactly like the kit does in an app. Applies to builds
    // (and `vitepress preview`); `vitepress dev` still shows the leak.
    css: { postcss: { plugins: [postcssIsolateStyles({ includeFiles: [/vp-doc\.css/] })] } },
  },
})
