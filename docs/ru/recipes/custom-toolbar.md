---
source: a8b1a43e
---

# Собственный toolbar

Kit (готовый набор интерфейса) необязателен: это один из вариантов внешнего вида на `@writeon/ui`. `@writeon/ui` — **headless** (без внешнего вида): в нём есть поведение, но нет разметки и стилей. Кнопки и их CSS вы пишете сами (например, на Tailwind), а поддержка клавиатуры и ARIA-атрибуты, нужные программам чтения с экрана, сохраняются ([как это работает](../guide/headless-ui#how-it-works)):

::: code-group

<<< @/snippets/l10n/ru/headless-react.tsx [React]

<<< @/snippets/l10n/ru/HeadlessToolbar.vue [Vue]

:::

Что даёт `getItemProps()`: `type="button"`, `aria-label`, `aria-pressed` для переключателей, `aria-keyshortcuts`, `disabled`, когда command (команду) здесь выполнить нельзя, перемещаемый (roving) `tabindex` и обработчики, которые сохраняют выделение в редакторе при нажатии кнопки.

Чтобы включить в навигацию стрелками что-то кроме кнопки command'а (кнопку ссылки, кнопку меню), используйте `getCustomItemProps(id, props)`.

Для обычного JavaScript см. [Headless UI](../guide/headless-ui#plain-javascript), там есть работающий пример.

## Своё меню цвета

`createMenu()` даёт кнопку меню с той же поддержкой клавиатуры и ARIA, что и в kit (в React и Vue — `useMenu()`). Стройте пункты из `textColors(editor)`, чтобы меню предлагало ровно те цвета, которые принимает редактор.

Попробуйте ниже, на обычном JavaScript: выделите слово, откройте меню **A** и выберите цвет. Или с клавиатуры: `Tab` до кнопки, `↓` открывает меню, стрелки переходят по пунктам, `Enter` выбирает, `Escape` закрывает.

<Demo name="color-menu">

<<< @/snippets/l10n/ru/demo-color-menu.ts

</Demo>

- **Разметка и внешний вид — ваши**: здесь кнопка, `<div>` на каждый цвет и несколько правил CSS. Остальное добавляет `createMenu()`: `aria-expanded` у кнопки, `role="menu"`, стрелки, переход к пункту по набранной букве, `Escape` и закрытие по клику снаружи.
- `isActive` делает каждый пункт выбором (`menuitemradio`), отмечен первый активный (`aria-checked="true"`), здесь он показан галочкой ✓.
- `subscribe()` вызывает `render()`, когда меню открывается или закрывается и когда меняется цвет в выделении. Открыто ли меню, хранится в его состоянии (`open`); показывать и прятать список (здесь `hidden`) — задача вашей разметки.
- **Документ хранит id цвета** (`{ color: 'brand' }` в JSON), а не сам цвет. `toHTML()` пишет id в `data-color`, а цвет — из текущей палитры, поэтому если поменять значение цвета, документы покажут новое.

В React и Vue подписываются `useMenu()` и `useEditorState()`:

::: code-group

<<< @/snippets/l10n/ru/color-menu-react.tsx [React]

<<< @/snippets/l10n/ru/ColorMenu.vue [Vue]

:::

- `isActive` делает каждый пункт выбором (`menuitemradio`), отмечен первый активный.
- `useEditorState()` перерисовывает кнопку, когда меняется цвет в выделении.
- То же работает для шрифтов (`fontFamilies`, `setFontFamily`, `activeFontFamily`) и выравнивания (`setTextAlign`, `activeTextAlign`).
