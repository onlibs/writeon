---
source: 69eb3407
---

# O'z extension'ingiz

Extension (kengaytma) ichki o'rnatilganlarida yo'q narsani qo'shadi: yangi turdagi matn, yangi blok, tezkor tugma, qandaydir xatti-harakat. U `defineExtension()` bilan yasalgan fabrika funksiyadir.

Quyidagisi klaviatura tugmalari (<kbd>Ctrl+S</kbd>) uchun `kbd` mark'ini command, tezkor tugma va Markdown uslubidagi input rule bilan birga qo'shadi. Pastda sinab ko'ring: so'zni belgilab **Key**'ni bosing yoki `++Esc++` deb yozing:

<Demo name="custom-extension">

<<< @/snippets/l10n/uz/demo-custom-extension.ts

</Demo>

- **Mark** — matnning bir qismidagi uslub, masalan qalin yozuv yoki havola. HTML'da u o'sha matnni o'rab turgan element, bu yerda `<kbd>`: `toDOM` uni yozadi, `parseDOM` esa yuklangan yoki joylangan (paste) HTML'dan qaytib o'qiydi.
- **Command** iloji bo'lsa hujjatni o'zgartiradi va uddalagan-uddalamaganini qaytaradi. ProseMirror'dagi `toggleMark()` belgilangan joyga mark qo'yadi yoki olib tashlaydi; `editor.can()` hech narsani o'zgartirmasdan so'raydi, tugma qachon `disabled` bo'lishini shundan biladi.
- **Input rule** yozilayotgan matnni kuzatadi. Kursordan oldingi matn regular expression'ga mos kelsa, `markInputRule()` unga mark qo'yadi va `++`'larni olib tashlaydi. U ikki guruhni o'qiydi: butun `++…++` va ichidagi matn.
- **Brauzer band qilmagan tezkor tugmani tanlang.** `Mod-Alt-k` ("key"dagi k) Mac'dagi Firefox'da konsolni ochadi, sahifa buni to'xtata olmaydi. `Mod` Apple'da Cmd, boshqa joyda Ctrl.

Extension qismlari:

| Maydon            | Nima qiladi                                                              |
| ----------------- | ------------------------------------------------------------------------ |
| `name`            | Yagona bo'lishi kerak; bir xil nomli ikkita extension xato hisoblanadi   |
| `nodes`, `marks`  | Schema'ga qo'shiladigan ProseMirror node va mark spec'lari               |
| `attributes`      | Boshqa extension'larning node'lariga qo'shiladigan atributlar (pastda)   |
| `keymap(ctx)`     | Command'larga tezkor tugmalar (`Mod` Apple'da Cmd, boshqa joyda Ctrl) |
| `inputRules(ctx)` | Yozilganda o'zgarish chaqiradigan andozalar                              |
| `plugins(ctx)`    | Istalgan ProseMirror plaginlari                                          |
| `requires`        | Birga bo'lishi shart bo'lgan extension'lar nomlari                       |
| `priority`        | Keymap va plaginlarda kattasi birinchi ishlaydi (sukut bo'yicha 100)     |

Esda tuting:

- **Uni serverga ham qo'shing**, aks holda `validate()` yangi mark'ni noma'lum deb olib tashlaydi.
- Command'lar xuddi ichki o'rnatilganlari kabi command qaytaradigan fabrikalardir, shuning uchun `editor.run(toggleKbd())` va `editor.can(toggleKbd())` bir xil o'qiladi.
- Node yoki mark'i bor extension `createEditor()`'ga berilishi shart. `editor.extend()` faqat xatti-harakat qo'shadi; buning uchun extension'ni `@writeon/advanced` qilganidek schema qismi va xatti-harakat qismiga ajrating.

## Mavjud node'ga atribut

`attributes` boshqa extension yaratgan node'larga, o'sha extension'ni o'zgartirmasdan, atribut qo'shadi. `textAlign()` shunday yasalgan. Quyidagisi eski editor rasmlarga yozgan id'ni saqlab qoladi:

<<< @/snippets/l10n/uz/node-attribute.ts

- `validate` hujjatda qaysi qiymatlar bo'lishi mumkinligini belgilaydi; serverdagi `validate()` boshqa har qanday qiymatni `default`'ga qaytaradi.
- `parse` qiymatni HTML'dan o'qiydi (`undefined` sukut bo'yicha qiymatni bildiradi); `render` uni qayta yozadi yoki hech narsa yozmaslik uchun `null` qaytaradi.
- Ikki extension bir node'ga bir xil atributni qo'sha olmaydi.
