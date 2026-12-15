---
description: "Build your own toolbar on the headless controllers, keeping keyboard support and ARIA."
---

# Your own toolbar

The kit is optional: it is one look made on `@writeon/ui`. `@writeon/ui` is **headless**, it has the behaviour but no markup or styles. You write the buttons and their CSS (for example with Tailwind), and keep the keyboard support and the ARIA attributes screen readers need ([how it works](../guide/headless-ui#how-it-works)):

::: code-group

<<< @/snippets/headless-react.tsx [React]

<<< @/snippets/HeadlessToolbar.vue [Vue]

:::

What you get from `getItemProps()`: `type="button"`, `aria-label`, `aria-pressed` for toggles, `aria-keyshortcuts`, `disabled` when the command cannot run here, the roving `tabindex`, and handlers that keep the editor's selection when a button is clicked.

To add something that is not a command button (a link button, a menu trigger) to the arrow-key navigation, use `getCustomItemProps(id, props)`.

For plain JavaScript, see [Headless UI](../guide/headless-ui#plain-javascript), with a running example.

## A colour menu of your own

`createMenu()` gives a menu button with the same keyboard support and ARIA as the kit's (`useMenu()` in React and Vue). Build its choices from `textColors(editor)`, so the menu offers exactly the colours the editor accepts.

Try it below, in plain JavaScript: select a word, open the **A** menu and pick a colour. Or with the keyboard: `Tab` to the button, `↓` opens the menu, the arrows move, `Enter` picks, `Escape` closes.

<Demo name="color-menu">

<<< @/snippets/demo-color-menu.ts

</Demo>

- **The markup and the look are yours**: here a button, a `<div>` per colour and a few CSS rules. `createMenu()` adds the rest: `aria-expanded` on the button, `role="menu"`, the arrow keys, a typed letter that jumps to an item, `Escape`, and closing on a click outside.
- `isActive` makes each item a choice (`menuitemradio`), and the first active one is checked (`aria-checked="true"`), styled here with a ✓.
- `subscribe()` calls `render()` when the menu opens or closes and when the colour at the selection changes. Whether the menu is open is in its state (`open`); showing and hiding the list (`hidden` here) is your markup's job.
- **The document stores the id** of the colour (`{ color: 'brand' }` in its JSON), not the colour itself. `toHTML()` writes the id as `data-color` and the colour from the palette of the moment, so after you change a colour's value, documents show the new one.

In React and Vue, `useMenu()` and `useEditorState()` subscribe for you:

::: code-group

<<< @/snippets/color-menu-react.tsx [React]

<<< @/snippets/ColorMenu.vue [Vue]

:::

- `useEditorState()` re-renders the button when the colour at the selection changes.
- The same works for fonts (`fontFamilies`, `setFontFamily`, `activeFontFamily`) and alignment (`setTextAlign`, `activeTextAlign`).
