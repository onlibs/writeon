import {
  activeTextColor,
  setTextColor,
  textColor,
  textColors,
} from '@writeon/advanced/formatting'
import { createEditor, type Editor } from '@writeon/core'
import { basic } from '@writeon/core/presets'
import { toHTML } from '@writeon/html'
import '@writeon/kit/style.css'
import {
  applyProps,
  createMenu,
  type MenuItem,
  type Messages,
} from '@writeon/ui'

export const html = `
<style>
  .color-menu { position: relative; display: inline-block; margin-bottom: 8px; }
  .color-menu .trigger {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
    border: 1px solid GrayText; border-radius: 6px;
    background: Canvas; color: CanvasText; font: inherit;
  }
  .color-menu .swatch {
    width: 12px; height: 12px; border: 1px solid GrayText; border-radius: 2px;
  }
  .color-menu .menu {
    position: absolute; z-index: 10; top: 100%; left: 0; min-width: 9rem;
    margin-top: 4px; padding: 4px; border: 1px solid GrayText; border-radius: 6px;
    background: Canvas; color: CanvasText;
  }
  .color-menu .menu[hidden] { display: none; }
  .color-menu [role^='menuitem'] { padding: 4px 8px; border-radius: 4px; cursor: pointer; }
  .color-menu [role^='menuitem']:focus { outline: 2px solid Highlight; }
  .color-menu [aria-checked='true'] { font-weight: 600; }
  .color-menu [aria-checked='true']::before { content: '✓ '; }
</style>
<div class="color-menu">
  <button class="trigger">A <span class="swatch"></span></button>
  <div class="menu" hidden></div>
</div>
<div class="writeon-root">
  <div class="writeon-content"></div>
</div>
<p>HTML from toHTML():</p>
<pre class="saved"></pre>`

// The colours your design allows. Documents store only the ids.
const extensions = [
  ...basic(),
  textColor({
    colors: [
      { id: 'brand', label: 'Red', value: '#C00414' },
      { id: 'ocean', label: 'Blue', value: '#1D4ED8' },
      { id: 'muted', label: 'Gray', value: '#667085' },
    ],
  }),
]

// "Default" plus one choice per colour of textColor(), so the menu
// offers exactly the colours the editor accepts. isActive makes each
// item a choice (menuitemradio with aria-checked).
function colorItems(editor: Editor, messages: Messages): MenuItem[] {
  return [
    {
      id: 'default',
      label: messages.defaultColor,
      command: () => setTextColor(null),
      isActive: (e) => activeTextColor(e) === null,
    },
    ...textColors(editor).map((color) => ({
      id: color.id,
      label: color.label,
      command: () => setTextColor(color.id),
      isActive: (e: Editor) => activeTextColor(e) === color.id,
    })),
  ]
}

// `page` holds the markup above; `messages` are the UI texts, such as `uz`
// from '@writeon/ui/locales/uz'.
export default function demo(
  page: HTMLElement,
  messages: Messages,
): () => void {
  const find = (selector: string) =>
    page.querySelector(selector) as HTMLElement
  const trigger = find('.trigger')
  const swatch = find('.swatch')
  const list = find('.menu')
  const saved = find('.saved')
  const editor = createEditor({
    element: find('.writeon-content'),
    extensions,
    label: 'Note',
    content: {
      type: 'doc',
      schemaVersion: 1,
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Select some words, then open the ' },
            { type: 'text', text: 'A', marks: [{ type: 'bold' }] },
            {
              type: 'text',
              text: ' menu with a click or the arrow keys.',
            },
          ],
        },
      ],
    },
  })
  const menu = createMenu(editor, {
    items: colorItems(editor, messages),
    label: messages.textColor,
  })

  // Your markup: one element per item, made once.
  const items = menu.items.map((item) => {
    const element = document.createElement('div')
    element.textContent = item.label
    list.append(element)
    return { id: item.id, element }
  })

  // On every change, put the menu's attributes and handlers on them.
  const render = (): void => {
    const state = menu.getState()
    applyProps(trigger, menu.getTriggerProps())
    applyProps(list, menu.getMenuProps())
    for (const { id, element } of items)
      applyProps(element, menu.getItemProps(id))
    list.hidden = !state.open
    swatch.style.background =
      textColors(editor).find(
        (color) => color.id === state.selected?.id,
      )?.value ?? 'transparent'
    saved.textContent = toHTML(editor.getJSON(), { extensions })
  }
  render()
  // Called when the menu opens or closes and when the editor changes.
  const off = menu.subscribe(render)

  return () => {
    off()
    for (const { element } of items) element.remove()
    editor.destroy()
  }
}
