---
source: a8b1a43e
---

# O'z toolbar'ingiz

Kit (tayyor to'plam) majburiy emas: u `@writeon/ui` ustiga qurilgan bitta ko'rinish. `@writeon/ui` **headless** (ko'rinishsiz): unda xatti-harakat bor, lekin markup va uslub yo'q. Tugmalarni va ularning CSS'ini o'zingiz yozasiz (masalan Tailwind bilan), klaviatura qo'llab-quvvatlashi va ekran o'quvchi dasturlarga kerak bo'lgan ARIA atributlari esa saqlanib qoladi ([qanday ishlaydi](../guide/headless-ui#how-it-works)):

::: code-group

<<< @/snippets/l10n/uz/headless-react.tsx [React]

<<< @/snippets/l10n/uz/HeadlessToolbar.vue [Vue]

:::

`getItemProps()`'dan nimalar olasiz: `type="button"`, `aria-label`, yoqib-o'chiriladigan tugmalar uchun `aria-pressed`, `aria-keyshortcuts`, command bu yerda ishlay olmasa `disabled`, harakatlanuvchi (roving) `tabindex` va tugma bosilganda muharrirdagi belgilangan joyni saqlab qoladigan ishlovchilar.

Command tugmasi bo'lmagan narsani (havola tugmasi, menyu ochuvchi) strelkalar bilan navigatsiyaga qo'shish uchun `getCustomItemProps(id, props)`'dan foydalaning.

Oddiy JavaScript uchun [Headless UI](../guide/headless-ui#plain-javascript) sahifasiga qarang, u yerda ishlab turgan misol bor.

## O'z rang menyuingiz

`createMenu()` kit'dagidek klaviatura va ARIA'ga ega menyu tugmasini beradi (React va Vue'da `useMenu()`). Uning tanlovlarini `textColors(editor)`'dan yasang, shunda menyu aynan editor qabul qiladigan ranglarni taklif qiladi.

Quyida oddiy JavaScript'da sinab ko'ring: so'zni belgilang, **A** menyusini oching va rang tanlang. Yoki klaviatura bilan: `Tab` bilan tugmaga o'ting, `↓` menyuni ochadi, strelkalar bandlar bo'ylab yuradi, `Enter` tanlaydi, `Escape` yopadi.

<Demo name="color-menu">

<<< @/snippets/l10n/uz/demo-color-menu.ts

</Demo>

- **Markup va ko'rinish sizniki**: bu yerda bitta tugma, har bir rang uchun bitta `<div>` va bir nechta CSS qoidasi. Qolganini `createMenu()` qo'shadi: tugmadagi `aria-expanded`, `role="menu"`, strelkalar, harf yozilganda o'sha harf bilan boshlanadigan bandga o'tish, `Escape` va tashqariga bosilganda yopilish.
- `isActive` har bir bandni tanlovga (`menuitemradio`) aylantiradi, birinchi faoli belgilanadi (`aria-checked="true"`), bu yerda ✓ bilan ko'rsatilgan.
- `subscribe()` menyu ochilganda yoki yopilganda va belgilangan joydagi rang o'zgarganda `render()`'ni chaqiradi. Menyu ochiq yoki yopiqligi uning holatida (`open`); ro'yxatni ko'rsatish va yashirish (bu yerda `hidden`) markup'ingizning ishi.
- **Hujjat rangning id'sini saqlaydi** (JSON'da `{ color: 'brand' }`), rangning o'zini emas. `toHTML()` id'ni `data-color` qilib, rangni esa o'sha paytdagi palitradan yozadi, shuning uchun rang qiymatini o'zgartirsangiz, hujjatlar yangisini ko'rsatadi.

React va Vue'da obunani `useMenu()` va `useEditorState()` o'zi qiladi:

::: code-group

<<< @/snippets/l10n/uz/color-menu-react.tsx [React]

<<< @/snippets/l10n/uz/ColorMenu.vue [Vue]

:::

- `isActive` har bir bandni tanlovga (`menuitemradio`) aylantiradi, birinchi faoli belgilanadi.
- `useEditorState()` belgilangan joydagi rang o'zgarganda tugmani qayta render qiladi.
- Xuddi shunday shriftlar (`fontFamilies`, `setFontFamily`, `activeFontFamily`) va tekislash (`setTextAlign`, `activeTextAlign`) uchun ham ishlaydi.
