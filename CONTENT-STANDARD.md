# Get Eco Driver article standard

Every article in `src/content/articles/<slug>.json` must meet this standard before it publishes. Check it with:

```
python -I tools/check_articles.py <slug>
```

It must print `OK`. Fix WARN lines too where it makes sense.

The goal is to rank in Google and to be quoted by AI answers: Google AI Overviews and AI Mode, ChatGPT, Copilot, Perplexity, Gemini and Claude. That means clear answers, real numbers from named sources, tables and one fact per sentence.

Reference articles that meet the standard:
- `how-often-to-rotate-tires.json` (info)
- `how-much-does-it-cost-to-charge-an-electric-car.json` (info with a calculator)
- `car-battery-replacement-cost.json` (info)

## 1. Rewriting a scheduled article

- Keep `slug`, `datePublished`, `categorySlug` and `categoryName` exactly as they are.
- Set `dateModified` equal to `datePublished`.
- Delete the old fields `author`, `authorCredentials` and `featuredImage`. The site byline is the editorial board.
- Throw the old text away. The old template content is keyword-stuffed filler with made-up tables. Write from your own research.
- Answer the query in the slug, from the angle of this site: cut fuel and energy cost per mile, and keep the car efficient and safe. If another article already owns the same query, take the angle given in your task brief.

## 2. Facts and sources (most important rule)

- Every number, spec and claim must come from a source you found with WebSearch. List each source in `sources` with a real URL.
- Prefer primary sources:
  - fueleconomy.gov (DOE/EPA), energy.gov, afdc.energy.gov, epa.gov, eia.gov and nhtsa.gov
  - FMVSS text on law.cornell.edu
  - AAA, Consumer Reports, SAE, INL, NREL and ORNL
  - Owner manuals and maker sites: Toyota, Honda, Ford, Hyundai, Tesla, Bridgestone, Michelin, Goodyear and Schrader
  - Charging networks
  - Recurrent and Geotab for EV battery data
  - Then good trade press: Car and Driver, Edmunds, MotorTrend, Tire Review and InsideEVs.
- Name the source in the sentence: "fueleconomy.gov says…", "AAA found…".
- Your own calculations are fine. Mark them "(our arithmetic)" and show the inputs.
- Never invent:
  - numbers, studies, test results or quotes
  - model years, part numbers or prices
- If you cannot source something, leave it out.
- When sources disagree, give the range and say who says what.

## 3. Honesty and safety

- No first-person testing. Never write "we tested", "our test", "we measured" or "we drove". Review-style slugs ("…review", "…mpg-test") become "what the specs and published data say" pages.
- No prices and no star ratings in product text. Product scores (8.5 to 9.7) only rank the listings on the page.
- Put safety first wherever it applies:
  - Hybrid and EV high-voltage systems: orange cables are dangerous; say so, and send readers to a qualified technician.
  - Home charging electrical work: a licensed electrician and NEC/permit.
  - Jack stands and other work under the car.
  - Drafting trucks, coasting in neutral and running out of fuel.
- Never encourage illegal or unsafe acts.
- No health claims. No pork, alcohol, gambling or adult topics.

## 4. Info article structure (`"type": "info"`)

| Field | Rule |
|---|---|
| `title` | 50-70 chars. Main keyword first, then the answer or a hook, e.g. "How Often Should You Rotate Your Tires? Every 5,000 Miles Is a Safe Default". No year. |
| `description` | 110-160 chars. Contains the answer and a number. |
| `readTime` | "N min read" (about 230 words a minute). |
| `products` | 3-6 items: `{"key", "score", "bestFor"?}`. The first two get a `bestFor`. |
| `intro` | 2-3 short `<p>`. The first sentence states the problem or answer. Include one `{{link:key|anchor text}}` Amazon link to the most useful product. |
| `directAnswer` | 40-80 words. The complete answer, with the key number and the source name. Must be quotable on its own. |
| `keyTakeaways` | 4-5 items, each `<b>Label:</b> one fact with a number`. |
| `sections` | 6-7 `{heading, content}`. Each heading is a real question people search (People Also Ask style), ending in "?". |
| `infographic` | `{src, width, height, alt, caption}`. See section 7. |
| `faqs` | 5 `{question, answer}`. These are other questions people ask, not repeats of the H2s. Answers are 25-60 words, self-contained, and restate the key fact. |
| `sources` | 4-8 `{name, url}`. A last item without `url` may credit "Get Eco Driver arithmetic". |

Section rules:
- **Answer first.** The first paragraph under each H2 answers the heading in 1-3 sentences (under 60 words). Then add conditions, numbers, steps and exceptions.
- **One fact per sentence.** Declarative, short sentences with explicit subjects. Use units and conditions. No filler: no "in today's world", "it's important to note", "comprehensive" or "ultimate".
- **Table.** At least one real data table with sourced numbers, wrapped like this: `<div class="scroll"><table><thead>…</thead><tbody>…</tbody></table></div>`.
- **Steps.** Use `<ol>` for procedures and `<ul>` for lists.
- **Diagram.** On info pages the 2nd section holds the one diagram, after its first paragraph. Exact markup:
  `<figure class="diagram"><img src="/assets/images/<file>.webp" alt="Diagram: <what it shows, with the numbers>" width="1600" height="900" loading="lazy" decoding="async"><figcaption>…</figcaption></figure>`
- **Products.** Place 2-3 `{{product:key}}` boxes, each right after the paragraph where that product helps. Every key must be in `products`.
- **Internal links.** 2-6 links `<a href="/slug/">descriptive anchor</a>` to related articles that are live on or before this article's `datePublished`; the checker enforces this. Links go in the body, not in the first sentence of a section. The last section is a good place for "related" links.
- **Repeat the key fact.** It appears in the direct answer, in the body and in one FAQ, with the same number every time.

## 5. Best page structure (`"type": "best"`)

- Title: "Best <thing> for <job>: N Picks Compared" style. 5-8 products.
- `intro`: 2 short `<p>` (what matters when choosing, and who the list is for), then `{{picks}}` on its own.
- One section per product, in rank order. Heading = the product's short name and its best-for. Content = `{{pick:key}}` first, then 1-2 `<p>` of sourced detail: specs from the maker and who should skip it. Every product appears exactly once as `{{pick:key}}`.
- Then 2-3 sections:
  - "How to choose …" with a criteria table
  - one data section that holds the diagram (on best pages the diagram goes here, after the picks, never inside a pick section)
  - FAQs
- No prices, no star ratings, no "we tested". Specs come from maker pages.

## 6. Products

- Existing keys are in `src/content/products.json`. Reuse them when they fit.
- Do NOT edit `products.json`. For a new product, add it to your own file `research/products-new/<your-batch-id>.json` as `{"key": {…}}`, with the same fields as `products.json` items:
  - `name`, `short`, `image`, `illustration: true` and `query` (Amazon search words)
  - `bestFor`, `score`, `specs` (4) and `blurb`
  - `pros` (3) and `cons` (2)
- Only real products you confirmed exist (search the maker and model). Use descriptive keys like `obdlink-mx-plus`.
- Each new product needs an image: a flat SVG illustration you draw at `assets/images/products/<key>.svg`.
  - 400x400, no text, no gradients.
  - Palette: #1F4D3A #40916C #9FD3B5 #E3A042 #23201B #5A544B #C0392B, on a #F4F1EA rounded background.
  - Look at `assets/images/products/torque-wrench.svg` for the style.

## 7. Graphics (every article gets both)

Run the tools from `graphics-src/`. Copy the spec style of the examples there: `battery-cost-*`, `rotate-*`, `ev-cost-*`, `tpms-flash-*`, `better-mpg-*` and `cold-tire-*`.

**Diagram** (1600x900):
- Spec: `graphics-src/<slug>-diagram.json`.
- Output: `"file": "../assets/images/<slug>-<short-name>.webp"`.
- Set `"brand_name": "Get Eco Driver"`, `"site": "getecodriver.com"` and `"size": "wide"`.
- Run `python -I ../../graphics-tools/diagram.py <slug>-diagram.json`.
- Block types: stats, bars, ranges (each item may set `"text"`), timeline, steps, table, compare and callout.

**Infographic** (1200 wide, tall):
- Spec: `graphics-src/<slug>-infographic.json`, with `"brand": "getecodriver"` and `"file": "../assets/images/<slug>-infographic.webp"`.
- Run `python -I ../../graphics-tools/infographic_pro.py <slug>-infographic.json`.
- Sections: bars, stats, compare, steps, table and fact. A fact section needs a title.
- Icons: alert car check clock dollar drop eye flashlight info law layers moon percent shield spark sun thermo tool windshield wiper.

**Check every render.** Open each rendered image with the Read tool and look at it. Fix and re-render until:
- No text is clipped. The diagram engine exits with code 2 on overflow; cut items or shorten text.
- No single word sits alone on a line in titles, subtitles, hero labels, stat labels or bar labels. Reword so lines break evenly.
- Hero `value` stays on one line. Keep it short, use a non-breaking space (write ` ` in the JSON spec) inside values like `"5,000 mi"`, and avoid a space-hyphen combination that wraps.
- Every number matches the article text exactly.

**Then update the article JSON:**
- The infographic `width`/`height` must equal the real file size (read it with PIL).
- Infographic `alt` starts "Infographic:" and gives the key data (100+ chars).
- Diagram `alt` starts "Diagram:" and describes the data.

Set `PYTHONIOENCODING=utf-8` if the console fails to print a character.

## 8. Tool pages (calculators and converters)

A tool page is an info article (section 4 still applies) whose centerpiece is a working tool.
- Set `"calculator": "<kind>"`. Build the tool as `src/calculators/<kind>.js`; the contract is in `src/calculators/README.md`.
- The tool must do something the pages ranking now do not: personal inputs, real-world adjustments or a second useful output. Say what it does in the intro's first two sentences.
- The tool sits inside the content: after the first H2 section by default (`calculatorAfter` moves it). Write that first section as the lead-in (definition or formula) and keep the rest of the guide below the tool.
- Show the formula in the body, with a worked example "(our arithmetic)".
- Defaults come from named sources (EIA, EPA, DOE, maker specs) and appear in the tool's note.
- One section holds a reference table that answers the query without the tool, such as a conversion chart.
- Results that rest on a simplified model say so. Never present an estimate as a measurement.
- The checker renders the module with node; it must pass.

## 9. Working rules

- Write JSON with a Python script (`json.dump(…, indent=2, ensure_ascii=False)`). Keep your generator scripts outside the repo (your scratch folder).
- Only touch your own articles' JSON, your `graphics-src/<slug>-*.json` specs, your images, your `research/products-new/<batch-id>.json` and, for tool pages, your own `src/calculators/<kind>.js`.
- Never edit `build.js`, CSS, `products.json`, `topical-map.json` or other articles.
- Do not run `node build.js`, and do not commit or push. The lead does that.
- Work through your articles in `datePublished` order, earliest first.
