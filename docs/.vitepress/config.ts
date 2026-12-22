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
const onlibs = `<a href="https://github.com/onlibs" title="Onlibs: developer libraries" style="color:var(--vp-c-text-1)"><svg viewBox="0 0 30.821 8.135" width="53" height="14" style="display:inline-block;vertical-align:-2px" role="img" aria-label="Onlibs"><path d="M6.5 0.8775A4 4 0 0 1 13 4V8H10.5V4A1.5 1.5 0 0 0 7.875 3.0078A4 4 0 0 0 6.5 0.8775Z" fill="#9CA3AF"/><path d="M0 4A4 4 0 1 1 8 4A4 4 0 1 1 0 4ZM2.5 4A1.5 1.5 0 1 0 5.5 4A1.5 1.5 0 1 0 2.5 4Z" fill="currentColor" fill-rule="evenodd"/><path d="M13.707 8L13.707 1.953L15.505 1.953L15.505 8M16.330 8L16.330 3.414L17.233 3.602L18.128 3.414L18.128 8L16.330 8M17.233 3.115Q16.777 3.115 16.495 2.887Q16.212 2.660 16.212 2.275Q16.212 1.882 16.495 1.654Q16.777 1.427 17.233 1.427Q17.704 1.427 17.983 1.654Q18.262 1.882 18.262 2.275Q18.262 2.660 17.983 2.887Q17.704 3.115 17.233 3.115M18.953 8L18.953 1.953L20.751 1.953L20.751 4.277Q21.034 3.885 21.435 3.657Q21.937 3.366 22.565 3.366Q23.233 3.366 23.728 3.661Q24.223 3.955 24.505 4.493Q24.788 5.031 24.788 5.754Q24.788 6.461 24.505 6.999Q24.223 7.537 23.728 7.835Q23.233 8.134 22.565 8.134Q21.929 8.134 21.435 7.835Q21.034 7.607 20.751 7.215L20.751 8L18.953 8M22.966 5.754Q22.966 5.455 22.844 5.224Q22.723 4.992 22.507 4.859Q22.291 4.725 22.008 4.725Q21.717 4.725 21.446 4.859Q21.175 4.992 20.979 5.224Q20.783 5.455 20.681 5.754Q20.783 6.052 20.979 6.280Q21.175 6.508 21.446 6.641Q21.717 6.775 22.008 6.775Q22.291 6.775 22.507 6.641Q22.723 6.508 22.844 6.280Q22.966 6.052 22.966 5.754M30.819 6.500Q30.819 7.042 30.486 7.407Q30.152 7.772 29.543 7.953Q28.935 8.134 28.102 8.134Q27.246 8.134 26.602 7.929Q25.958 7.725 25.589 7.352Q25.220 6.979 25.196 6.484L27.026 6.484Q27.073 6.641 27.223 6.755Q27.372 6.869 27.615 6.924Q27.859 6.979 28.196 6.979Q28.620 6.979 28.844 6.904Q29.068 6.830 29.068 6.681Q29.068 6.547 28.891 6.484Q28.715 6.421 28.298 6.390L27.537 6.335Q26.712 6.280 26.225 6.099Q25.738 5.919 25.526 5.620Q25.314 5.322 25.314 4.914Q25.314 4.395 25.644 4.050Q25.974 3.704 26.567 3.535Q27.160 3.366 27.945 3.366Q28.723 3.366 29.327 3.563Q29.932 3.759 30.297 4.113Q30.662 4.466 30.725 4.937L28.895 4.937Q28.856 4.796 28.730 4.690Q28.605 4.584 28.393 4.521Q28.181 4.458 27.866 4.458Q27.466 4.458 27.270 4.533Q27.073 4.607 27.073 4.749Q27.073 4.874 27.195 4.937Q27.317 5 27.654 5.024L28.675 5.094Q29.484 5.141 29.955 5.318Q30.427 5.495 30.623 5.789Q30.819 6.084 30.819 6.500" fill="currentColor"/></svg></a>`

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
