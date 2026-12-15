import { type Command, createEditor } from '@writeon/core'
import { defineExtension, markInputRule } from '@writeon/core/extension'
import { basic } from '@writeon/core/presets'
import { toHTML } from '@writeon/html'
import '@writeon/kit/style.css'
import { toggleMark } from 'prosemirror-commands'

export const html = `
<style>
  .kbd-demo kbd {
    padding: 0 4px; border: 1px solid GrayText; border-bottom-width: 2px;
    border-radius: 4px; font-family: ui-monospace, monospace; font-size: 0.9em;
  }
</style>
<div class="kbd-demo">
  <button type="button">Key</button>
  <div class="writeon-root">
    <div class="writeon-content"></div>
  </div>
</div>
<p>HTML from toHTML():</p>
<pre class="saved"></pre>`

// Toggles the kbd mark.
// A factory, like every built-in command.
export function toggleKbd(): Command {
  return (state, dispatch) => {
    const type = state.schema.marks.kbd
    return type ? toggleMark(type)(state, dispatch) : false
  }
}

// Typing ++Ctrl+C++ marks "Ctrl+C" as a key. Inside, a single + is
// allowed; the text cannot start or end with a space or a +.
const doublePlus =
  /(?:^|[^+])(\+\+([^+\s](?:(?:[^+]|\+(?!\+))*[^+\s])?)\+\+)$/

// A keyboard key: <kbd> in HTML, Mod-Alt-y or ++key++.
export const kbd = defineExtension(() => ({
  name: 'kbd',

  marks: {
    kbd: {
      parseDOM: [{ tag: 'kbd' }],
      toDOM: () => ['kbd', 0],
    },
  },

  keymap: () => ({ 'Mod-Alt-y': toggleKbd() }),

  inputRules: ({ schema }) => {
    const type = schema.marks.kbd
    return type ? [markInputRule(doublePlus, type)] : []
  },
}))

// The same list in the editor, in toHTML() and on the server.
const extensions = [...basic(), kbd()]

// `page` holds the markup above.
export default function demo(page: HTMLElement): () => void {
  const find = (selector: string) =>
    page.querySelector(selector) as HTMLElement
  const button = find('.kbd-demo button')
  const saved = find('.saved')
  const editor = createEditor({
    element: find('.writeon-content'),
    extensions,
    label: 'Notes',
    content: {
      type: 'doc',
      schemaVersion: 1,
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Save with ' },
            { type: 'text', text: 'Ctrl+S', marks: [{ type: 'kbd' }] },
            {
              type: 'text',
              text: '. Type ++Esc++ here, or select a word',
            },
            {
              type: 'text',
              text: ' and press Key or Ctrl+Alt+Y (⌘⌥Y).',
            },
          ],
        },
      ],
    },
  })

  // The button shows whether the selection is a key, and keeps the
  // editor's selection when clicked.
  const onMouseDown = (event: MouseEvent): void =>
    event.preventDefault()
  const onClick = (): void => {
    editor.run(toggleKbd())
  }
  button.addEventListener('mousedown', onMouseDown)
  button.addEventListener('click', onClick)

  const render = (): void => {
    button.setAttribute('aria-pressed', String(editor.isActive('kbd')))
    button.toggleAttribute('disabled', !editor.can(toggleKbd()))
    saved.textContent = toHTML(editor.getJSON(), { extensions })
  }
  render()
  const off = editor.subscribe(render)

  return () => {
    off()
    button.removeEventListener('mousedown', onMouseDown)
    button.removeEventListener('click', onClick)
    editor.destroy()
  }
}
