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
const onlibs = `<a href="https://github.com/onlibs" title="Onlibs: developer libraries"><svg viewBox="0 0 26.24 8" width="46" height="14" style="display:inline-block;vertical-align:-2px" role="img" aria-label="Onlibs"><path d="M6.5 0.8775A4 4 0 0 1 13 4V8H10.5V4A1.5 1.5 0 0 0 7.875 3.0078A4 4 0 0 0 6.5 0.8775Z" fill="#9CA3AF"/><path d="M0 4A4 4 0 1 1 8 4A4 4 0 1 1 0 4ZM2.5 4A1.5 1.5 0 1 0 5.5 4A1.5 1.5 0 1 0 2.5 4Z" fill="currentColor" fill-rule="evenodd"/><path d="M15.19 8L14.19 8L14.19 2.56L15.19 2.56M17.39 3.44L16.38 3.44L16.38 2.56L17.39 2.56L17.39 3.44M17.39 8L16.38 8L16.38 4L17.39 4M20.46 8.11Q19.86 8.11 19.46 7.83Q19.42 7.80 19.38 7.77L19.38 8L18.49 8L18.49 2.67L19.50 2.67L19.50 4.13Q19.88 3.89 20.41 3.89Q20.98 3.89 21.41 4.16Q21.83 4.44 22.07 4.91Q22.30 5.39 22.30 6Q22.30 6.60 22.07 7.08Q21.84 7.56 21.43 7.83Q21.01 8.11 20.46 8.11M20.30 7.21Q20.62 7.21 20.83 7.05Q21.04 6.89 21.14 6.61Q21.24 6.34 21.24 6Q21.24 5.67 21.13 5.39Q21.03 5.11 20.81 4.95Q20.60 4.79 20.26 4.79Q19.94 4.79 19.75 4.94Q19.56 5.09 19.47 5.36Q19.38 5.64 19.38 6Q19.38 6.36 19.47 6.64Q19.56 6.91 19.76 7.06Q19.96 7.21 20.30 7.21M24.57 8.11Q23.81 8.11 23.35 7.77Q22.89 7.43 22.79 6.80L23.81 6.64Q23.88 6.93 24.09 7.09Q24.31 7.24 24.64 7.24Q24.92 7.24 25.07 7.14Q25.21 7.03 25.21 6.84Q25.21 6.73 25.16 6.65Q25.10 6.58 24.89 6.51Q24.69 6.44 24.25 6.33Q23.76 6.20 23.47 6.04Q23.18 5.89 23.05 5.67Q22.92 5.46 22.92 5.15Q22.92 4.76 23.11 4.48Q23.31 4.20 23.67 4.04Q24.03 3.89 24.51 3.89Q24.98 3.89 25.34 4.03Q25.71 4.18 25.93 4.44Q26.16 4.71 26.21 5.07L25.18 5.26Q25.15 5.04 24.99 4.91Q24.82 4.78 24.53 4.76Q24.26 4.74 24.09 4.83Q23.92 4.92 23.92 5.10Q23.92 5.20 23.99 5.27Q24.06 5.34 24.29 5.41Q24.52 5.49 24.99 5.61Q25.44 5.73 25.72 5.88Q25.99 6.04 26.12 6.26Q26.24 6.48 26.24 6.79Q26.24 7.41 25.80 7.76Q25.36 8.11 24.57 8.11" fill="currentColor"/></svg></a>`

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
