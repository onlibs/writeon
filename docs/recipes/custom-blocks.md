---
description: "Custom blocks your front end renders: a placeholder in the editor, a component on the page, checked on the server."
---

# Custom blocks

Some content is not text: a list of pickup branches, a product carousel, a map. Store it as a **custom block** (an embed) and let your front end render the component.

::: warning Experimental
The `@writeon/advanced/embed` API can still change in a minor release (see [Stability](../guide/stability)). Stored blocks keep loading either way.
:::

Try it below: press **Insert products**, or click the block to select it, change **How many** and press **Change selected**. Under the editor is the same document as your page shows it, with a list in place of the block.

<Demo name="custom-blocks">

<<< @/snippets/demo-custom-blocks.ts

</Demo>

- **The document stores** `{ type: 'embed', attrs: { kind: 'product-list', props: { category: 'drills', limit: 8 } } }`. The user cannot break it by typing: the editor shows it as a `[[Products]]` placeholder that can be selected, moved and deleted.
- **Your front end** finds the block by `kind`, in the JSON or in the HTML from `toHTML()`: `<div data-embed="product-list" data-props="{…}">[[Products]]</div>`. Replace that element with the component (`renderPage()` in the example, with HTML made by [`toSafeHTML()`](../guide/security#rendering-stored-documents) on the server); the `[[Products]]` text is the fallback without JavaScript. Build the component from the props with `textContent` or your framework's normal rendering, never as HTML.
- **Settings** (`props`) are typed fields: `string`, `number` (with `min`, `max`, `integer`), `boolean` and `enum` (fixed `options`), each `required` or with a `default`. `embedPropsError(kind, props)` explains what is wrong, for your form: clear **Category** in the example and press **Insert products**. `insertEmbed()` and `updateEmbed()` return `false` and change nothing while the props are wrong.
- **On the server**, `validate()` removes a block whose kind is not configured or whose props do not fit it (unknown fields, wrong types, a missing required field). Props are always a flat object of plain values.
- **Markdown**: `[[product-list {"category":"drills","limit":8}]]` on its own line, read back by `fromMarkdown()`.
- **UI**: `embedKinds(editor)` lists the kinds for your menu; `selectedEmbed(editor)` gives the selected block for a settings form.
