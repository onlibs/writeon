import {
  type EmbedProps,
  embed,
  embedKinds,
  embedPropsError,
  insertEmbed,
  selectedEmbed,
  updateEmbed,
} from '@writeon/advanced/embed'
import { createEditor } from '@writeon/core'
import { basic } from '@writeon/core/presets'
import '@writeon/kit/style.css'
import { toSafeHTML } from '@writeon/server'

export const html = `
<style>
  .writeon-content .writeon-embed {
    margin: 8px 0; padding: 8px 12px; border: 1px dashed GrayText;
    border-radius: 6px; font-family: ui-monospace, monospace;
  }
  .writeon-content .writeon-embed.ProseMirror-selectednode { outline: 2px solid Highlight; }
  .your-page { padding: 4px 12px; border: 1px solid GrayText; border-radius: 6px; }
  .product-list {
    display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; padding: 0; list-style: none;
  }
  .product-list li { padding: 8px 12px; border: 1px solid GrayText; border-radius: 6px; }
</style>
<form class="embed-settings" novalidate>
  <label>Category <input name="category" value="drills"></label>
  <label>How many <input name="limit" type="number" value="3"></label>
  <button type="submit">Insert products</button>
  <button type="button" name="update" disabled>Change selected</button>
</form>
<p class="error" role="alert"></p>
<div class="writeon-root">
  <div class="writeon-content"></div>
</div>
<p>Your page, with the block replaced by your component:</p>
<div class="your-page"></div>
<p>HTML from toSafeHTML():</p>
<pre class="saved"></pre>`

// The blocks your front end knows how to render.
const extensions = [
  ...basic(),
  embed({
    kinds: [
      { id: 'pickup-branches', label: 'Pickup branches' },
      {
        id: 'product-list',
        label: 'Products',
        props: {
          category: {
            type: 'string',
            label: 'Category',
            required: true,
          },
          limit: {
            type: 'number',
            label: 'How many',
            integer: true,
            min: 1,
            max: 24,
            default: 8,
          },
        },
      },
    ],
  }),
]

// Your component. It builds elements with textContent, never HTML
// from the props, so a stored value cannot run as code on your page.
function productList(props: Record<string, unknown>): HTMLElement {
  const list = document.createElement('ul')
  list.className = 'product-list'
  const category =
    typeof props.category === 'string' ? props.category : '?'
  const limit = typeof props.limit === 'number' ? props.limit : 0
  for (let i = 1; i <= Math.min(limit, 24); i++) {
    const item = document.createElement('li')
    item.textContent = `${category} #${i}`
    list.append(item)
  }
  return list
}

// What your front end does with the saved HTML (made by toSafeHTML()
// on your server, so it holds only what the extensions allow): find
// each block by data-embed and put the component in its place. The
// [[Products]] text stays where there is no component (and without
// JavaScript).
function renderPage(target: HTMLElement, saved: string): void {
  const template = document.createElement('template')
  template.innerHTML = saved
  for (const block of template.content.querySelectorAll<HTMLElement>(
    '[data-embed="product-list"]',
  )) {
    let props: Record<string, unknown> = {}
    try {
      props = JSON.parse(block.dataset.props ?? '{}')
    } catch {
      continue
    }
    block.replaceWith(productList(props))
  }
  target.replaceChildren(template.content)
}

// `page` holds the markup above.
export default function demo(page: HTMLElement): () => void {
  const find = (selector: string) =>
    page.querySelector(selector) as HTMLElement
  const form = find('.embed-settings') as HTMLFormElement
  const category = form.elements.namedItem(
    'category',
  ) as HTMLInputElement
  const limit = form.elements.namedItem('limit') as HTMLInputElement
  const update = form.elements.namedItem('update') as HTMLButtonElement
  const error = find('.error')
  const editor = createEditor({
    element: find('.writeon-content'),
    extensions,
    label: 'Page',
    content: {
      type: 'doc',
      schemaVersion: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Our best drills:' }],
        },
        {
          type: 'embed',
          attrs: {
            kind: 'product-list',
            props: { category: 'drills', limit: 3 },
          },
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Click the block to select it.' },
          ],
        },
      ],
    },
  })
  const products = embedKinds(editor).find(
    (kind) => kind.id === 'product-list',
  )

  // The form's values. An empty field is left out, so its default is used.
  const read = (): EmbedProps => ({
    ...(category.value.trim()
      ? { category: category.value.trim() }
      : {}),
    ...(limit.value ? { limit: limit.valueAsNumber } : {}),
  })
  // Explains what is wrong, or runs the command.
  const apply = (run: (props: EmbedProps) => boolean): void => {
    const props = read()
    const problem = products ? embedPropsError(products, props) : null
    error.textContent = problem ?? ''
    if (!problem) run(props)
  }
  const onSubmit = (event: SubmitEvent): void => {
    event.preventDefault()
    apply((props) => editor.run(insertEmbed('product-list', props)))
  }
  const onUpdate = (): void => {
    apply((props) => editor.run(updateEmbed(props)))
  }
  form.addEventListener('submit', onSubmit)
  update.addEventListener('click', onUpdate)

  let shown: number | null = null
  const render = (): void => {
    // A newly selected block fills the form with its settings.
    const selected = selectedEmbed(editor)
    const at =
      selected?.kind.id === 'product-list' ? selected.pos : null
    if (selected && at !== null && at !== shown) {
      category.value = String(selected.props.category ?? '')
      limit.value = String(selected.props.limit ?? '')
    }
    shown = at
    update.disabled = at === null
    // Your server does this when it sends the page.
    const saved = toSafeHTML(editor.getJSON(), { extensions })
    find('.saved').textContent = saved
    renderPage(find('.your-page'), saved)
  }
  render()
  const off = editor.subscribe(render)

  return () => {
    off()
    form.removeEventListener('submit', onSubmit)
    update.removeEventListener('click', onUpdate)
    editor.destroy()
  }
}
