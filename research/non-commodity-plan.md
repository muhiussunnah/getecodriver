# Non-commodity content plan for getecodriver.com

Written 2026-12-12 at the user's request. The user's goal is to cover the niche from angles others cannot copy, because commodity content can be written by anyone.

## 1. What "non-commodity" means, and what is proven
- **Google's own guidance** ("Creating helpful, reliable, people-first content", developers.google.com/search/docs/fundamentals/creating-helpful-content) asks creators whether their content provides "original information, reporting, research, or analysis". It also asks whether the content goes beyond the obvious.
  - This is a self-check list for writers. Google does not describe it as a scoring formula.
- **Information gain:**
  - Google holds a patent, "Contextual estimation of link information gain" (filed 2018, granted 2022).
  - It scores how much new information a document adds beyond what a searcher has already seen.
  - Google has never confirmed that it ranks pages with it. Treat it as a strong hint, not a rule. Sources: Ahrefs and Search Engine Land write-ups on information gain.
- **Our reading:**
  - Pages that repeat what the top 10 already say give Google, and AI answers, no reason to pick us.
  - Pages that carry a number, table or tool found nowhere else do.
  - We claim no ranking guarantee.

## 2. Our honest assets (what we can do that others don't)
We cannot road-test cars. So, no "we tested" claims, ever. What we can do:

| Asset | Source | Access (checked 2026-12-12) |
|---|---|---|
| Every EPA rating since 1984 (~49,000 rows): label MPG, lab (unadjusted) MPG, class, drive, fuel type, EV kWh/100 mi | fueleconomy.gov vehicles.csv | fueleconomy.gov resets all connections today; Wayback copy of 2026-11-29 works |
| Today's gas price in every state | AAA gasprices.aaa.com | works (curl) |
| Electricity price by state | EIA Electric Power Monthly table 5.6.A | works (curl) |
| Complaints and recalls by model year | NHTSA api.nhtsa.gov | works |
| Charging stations by state | AFDC / NREL API | NREL DEMO_KEY call returned nothing; use AFDC pages |
| Physics and studies | DOE, ORNL, NREL, INL, SAE | read and cite |
| Our own tools | src/calculators (10 modules after today) | ours |
| Our own graphics | graphics-src + infographic_pro | ours, CC BY embed code earns links |

## 3. Seven non-commodity formats that cover the whole niche

1. **Model MPG data pages** (query template "[model] mpg" / "[model] range"). Each page has:
   - every model year and trim from EPA data;
   - lab vs label;
   - the real-world gap explained with sourced causes;
   - gas vs hybrid payback at today's AAA prices;
   - the reusable `hybrid-payback` tool.
   - First page: rav4-hybrid-mpg (2026-12-12).
2. **Data rankings by class.** Every model year ranked from the full dataset, with a method box and the dollar cost in the reader's state through the `state-fuel-cost` tool.
   - Examples: most fuel efficient cars, SUVs, 3-row SUVs, pickups, minivans, non-hybrids.
   - First page: most-fuel-efficient-cars (2026-12-12).
3. **State-by-state cost pages.** AAA gas plus EIA electricity, multiplied by EPA efficiency.
   - Examples: cost to charge a Tesla by state, EV vs gas cost per mile by state.
   - Refresh prices monthly; the dated data is the freshness moat.
4. **Personalized tools** on every data page. There are 8 live tool pages, plus 2 new modules today.
5. **Public-records analysis.** NHTSA complaint and recall counts by model year, for example hybrid battery, 12V or TPMS complaints.
   - Wording rule: complaint counts are not failure rates. Say so on the page.
6. **Original graphics from our own numbers**, with CC BY embed code and a brand anchor. These are linkable assets for backlinks.
7. **"Our data" blocks added to existing guides.** For example:
   - the cold-weather pages get an EPA-based hybrid list;
   - the cost-to-charge page gets a state table.
   - Update score without new URLs.

Not possible honestly without real people: owner surveys, test drives, interviews.
- A later option is a reader MPG submission form (for example a Google Form) that grows into our own dataset. It needs the user's go-ahead.

## 4. Rules for every non-commodity page
- At least 3 findings computed by us, labeled "(our analysis of EPA data)" or "(our arithmetic)". Each must be reproducible from a kept script.
- A "How we built these numbers" section: dataset, date, filters, exclusions.
- Dated data in the text: "EPA data as of …", "AAA prices on …".
- One personalizing tool, placed after the first H2 section.
- The page answers the real complaint behind the query (for example the Reddit thread "my 41 MPG RAV4 gets 25-29").
- All other rules in CONTENT-STANDARD.md still apply.

## 5. Next candidates (Ubersuggest US, 2026-12-12)

Check the SERP before writing: several have SD above 15, and the user's rule is that the SERP decides.

| Keyword | Searches/mo | SD | Format | Note |
|---|---|---|---|---|
| how much does it cost to charge a tesla | 18,100 | 32 | 3 | tesla.com holds 3 spots; rest DA 31-55 |
| prius mpg | 8,100 | 24 | 1 | |
| toyota sienna mpg | 5,400 | 25 | 1 | many "[year] sienna mpg" long tails (300-480 each) |
| honda crv hybrid mpg | 5,400 | 35 | 1 | hard |
| most fuel efficient suv | 4,400 | 21 | 2 | |
| ford maverick hybrid mpg | 3,600 | 17 | 1 | |
| tesla model 3 range | 3,600 | 23 | 1 (EV) | |
| camry hybrid mpg | 2,900 | 15 | 1 | |
| highlander hybrid mpg | 2,900 | 25 | 1 | |
| grand highlander hybrid mpg | 2,400 | 23 | 1 | |
| corolla hybrid mpg | 1,900 | 24 | 1 | |
| calculator hybrid vs gas | 320 | 7 | 4 | hybrid-payback tool page |
| prius years to avoid | 320 | 24 | 5 | NHTSA data study |

Topical map: a new cluster, "Real MPG by vehicle (EPA data)", under the fuel-economy-and-hypermiling pillar. Its lead is most-fuel-efficient-cars; the model pages support it.
