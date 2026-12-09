# Calculator modules

An article becomes a tool page when its JSON has `"calculator": "<kind>"`. The build places the tool inside the content, after the first H2 section by default (set `"calculatorAfter": <number of sections before the tool>` to move it), adds a "Jump to the calculator" link under the Direct Answer, adds it to the table of contents and lists the page on `/calculators/`. Write the first section so it leads into the tool (the definition or the formula), and keep real guide content after it.

`mpg` and `ev-cost` are built into `build.js`. Every other kind is a file here: `src/calculators/<kind>.js`.

## Module contract

```js
module.exports = {
  title: 'Gas cost calculator',            // TOC entry and /calculators/ label
  render(h, opts) {                        // opts = the article's "calculatorOptions" object, or {}
    const inner = `
  <div class="calc-grid">
    ${h.calcField('gc-miles', 'Trip distance', 300, '1', 'mi')}
    ${h.calcSelect('gc-trip', 'Trip type', [
      { value: '1', label: 'One way', selected: true },
      { value: '2', label: 'Round trip' },
    ])}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('gc-cost', 'total fuel cost')}
  </div>`;
    return h.calcSection('Gas cost calculator', 'One-line help text.', inner, 'Defaults and their sources.')
      + `<script>
(function(){
  /* plain ES5 here */
})();
</script>`;
  },
};
```

Helpers passed in `h`:

| Helper | Output |
|---|---|
| `calcField(id, label, value, step, unit)` | a number input |
| `calcSelect(id, label, [{value, label, selected}])` | a select |
| `calcOut(id, label)` | a result tile; set its text from the script |
| `calcSection(title, help, inner, note)` | the `<section class="calc" id="calculator">` wrapper |
| `escAttr(s)` | escapes text for attributes |

An article can pass `"calculatorOptions": {...}`, for example a default direction for a converter or `"title"` to rename the TOC entry. That lets one module serve several pages.

## Rules

- Prefix every element id with a short code for the tool (`gc-`, `fec-`). Ids must be unique on the page.
- Scripts are plain ES5 inside an IIFE: no libraries, no network calls, no cookies or localStorage.
- Recalculate on every `input` and `change` event, and once on load.
- Bad or empty input shows `-`, never `NaN` or `Infinity`.
- Every default number is sourced in the `note` and in the article text.
- A result that rests on a simplified model says so in the note, and the article explains the model.
- Extra tables or charts go in `inner`. Wrap tables in `<div class="calc-table-wrap">`.
- Check a module with `python -I tools/check_articles.py <slug>`. It renders the module with node and parses its scripts.
