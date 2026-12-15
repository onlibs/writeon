---
description: "Write your own extension: a mark with a command, a keyboard shortcut and a Markdown-style input rule."
---

# Your own extension

An extension adds what the built-in ones do not have: a new kind of text, a new block, a shortcut, some behaviour. It is a factory made with `defineExtension()`.

This one adds a `kbd` mark for keyboard keys (<kbd>Ctrl+S</kbd>), with a command, a shortcut and a Markdown-style input rule. Try it below: select a word and press **Key**, or type `++Esc++`:

<Demo name="custom-extension">

<<< @/snippets/demo-custom-extension.ts

</Demo>

- A **mark** is a style on part of the text, like bold or a link. In HTML it is an element around that text, here `<kbd>`: `toDOM` writes it, `parseDOM` reads it back from loaded or pasted HTML.
- A **command** changes the document if it can and returns whether it could. `toggleMark()` from ProseMirror adds the mark to the selection or removes it; `editor.can()` asks without changing anything, which is how the button knows when it is `disabled`.
- An **input rule** watches what is typed. When the text before the cursor matches the regular expression, `markInputRule()` puts the mark on it and removes the `++`. It reads two groups: the whole `++…++` and the text inside.
- **Pick a shortcut the browser does not take.** `Mod-Alt-k` ("k" for key) opens the console of Firefox on a Mac, and a page cannot stop that. `Mod` is Cmd on Apple and Ctrl elsewhere.

The parts of an extension:

| Field             | What it does                                                  |
| ----------------- | ------------------------------------------------------------- |
| `name`            | Unique; two extensions with the same name are an error        |
| `nodes`, `marks`  | ProseMirror node and mark specs added to the schema           |
| `attributes`      | Attributes added to nodes of other extensions (see below)     |
| `keymap(ctx)`     | Shortcuts to commands (`Mod` is Cmd on Apple, Ctrl elsewhere) |
| `inputRules(ctx)` | Typed patterns that trigger changes                           |
| `plugins(ctx)`    | Any ProseMirror plugins                                       |
| `requires`        | Names of extensions that must also be present                 |
| `priority`        | Higher runs first for keymaps and plugins (default 100)       |

Remember:

- **Add it on the server too**, or `validate()` removes the new mark as unknown.
- Commands are factories returning a command, like the built-in ones, so `editor.run(toggleKbd())` and `editor.can(toggleKbd())` read the same.
- An extension with nodes or marks must be passed to `createEditor()`. `editor.extend()` only adds behaviour; for that, split the extension into a schema part and a behaviour part, like `@writeon/advanced` does.

## An attribute on an existing node

`attributes` adds an attribute to nodes another extension defines, without changing that extension. `textAlign()` is made this way. This one keeps an id that an older editor wrote on images:

<<< @/snippets/node-attribute.ts

- `validate` decides which values a document may hold; `validate()` on the server resets any other value to `default`.
- `parse` reads the value from HTML (`undefined` means the default); `render` writes it back, or `null` for nothing.
- Two extensions cannot add the same attribute to the same node.
