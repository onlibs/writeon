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
const onlibs = `<a href="https://github.com/onlibs" title="Onlibs: developer libraries" style="color:var(--vp-c-text-1)"><svg viewBox="0 0 28.16 8" width="49" height="14" style="display:inline-block;vertical-align:-2px" role="img" aria-label="Onlibs"><path d="M6.5 0.8775A4 4 0 0 1 13 4V8H10.5V4A1.5 1.5 0 0 0 7.875 3.0078A4 4 0 0 0 6.5 0.8775Z" fill="#9CA3AF"/><path d="M0 4A4 4 0 1 1 8 4A4 4 0 1 1 0 4ZM2.5 4A1.5 1.5 0 1 0 5.5 4A1.5 1.5 0 1 0 2.5 4Z" fill="currentColor" fill-rule="evenodd"/><path d="M13.72 8L13.72 2.60L15.01 2.60L15.01 8M15.86 8L15.86 3.94L16.50 4.08L17.15 3.94L17.15 8L15.86 8M16.51 3.58Q16.16 3.58 15.95 3.40Q15.73 3.22 15.73 2.93Q15.73 2.62 15.95 2.45Q16.16 2.27 16.51 2.27Q16.86 2.27 17.07 2.45Q17.28 2.62 17.28 2.93Q17.28 3.22 17.07 3.40Q16.86 3.58 16.51 3.58M18 8L18 2.60L19.29 2.60L19.29 4.83Q19.58 4.40 20 4.15Q20.45 3.89 21.01 3.89Q21.60 3.89 22.05 4.15Q22.49 4.42 22.75 4.89Q23 5.37 23 6Q23 6.63 22.75 7.11Q22.49 7.58 22.05 7.85Q21.60 8.11 21.01 8.11Q20.45 8.11 20 7.85Q19.58 7.60 19.29 7.16L19.29 8L18 8M21.68 6Q21.68 5.68 21.55 5.43Q21.41 5.18 21.18 5.04Q20.94 4.89 20.64 4.89Q20.33 4.89 20.05 5.04Q19.77 5.18 19.56 5.43Q19.36 5.68 19.25 6Q19.36 6.32 19.56 6.57Q19.77 6.82 20.05 6.96Q20.33 7.11 20.64 7.11Q20.94 7.11 21.18 6.96Q21.41 6.82 21.55 6.57Q21.68 6.32 21.68 6M28.16 6.72Q28.16 7.16 27.90 7.48Q27.64 7.79 27.13 7.95Q26.63 8.11 25.91 8.11Q25.17 8.11 24.61 7.93Q24.06 7.75 23.75 7.42Q23.44 7.09 23.42 6.65L24.75 6.65Q24.79 6.83 24.95 6.96Q25.11 7.09 25.36 7.16Q25.61 7.23 25.95 7.23Q26.42 7.23 26.66 7.13Q26.89 7.03 26.89 6.84Q26.89 6.69 26.72 6.61Q26.55 6.53 26.11 6.50L25.38 6.44Q24.69 6.39 24.28 6.22Q23.88 6.06 23.71 5.80Q23.53 5.54 23.53 5.21Q23.53 4.77 23.81 4.48Q24.09 4.18 24.58 4.04Q25.07 3.89 25.73 3.89Q26.39 3.89 26.91 4.06Q27.42 4.24 27.73 4.55Q28.05 4.86 28.09 5.27L26.76 5.27Q26.73 5.13 26.61 5.01Q26.49 4.89 26.26 4.82Q26.03 4.74 25.67 4.74Q25.25 4.74 25.04 4.84Q24.82 4.93 24.82 5.10Q24.82 5.24 24.95 5.31Q25.08 5.39 25.46 5.42L26.40 5.49Q27.08 5.55 27.46 5.71Q27.84 5.87 28 6.12Q28.16 6.37 28.16 6.72" fill="currentColor"/></svg></a>`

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
