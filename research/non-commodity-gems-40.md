# 40 hidden non-commodity gems: plan and schedule

Requested 2026-12-18: find 40 hidden non-commodity gems and schedule 2 a day. This file is the plan; `research/gems40-schedule.json` holds the same rows with status.

## How the 40 were chosen
- Four keyword sweeps in Ubersuggest (US, December 2026): model MPG, EV range and charging, rankings/tank/fuel cost, reliability data and tools. About 94 keywords passed the bar; the best 40 are below.
- Bar: SD 15 or lower, weak SERP (dealer blogs, forums, single-year pages, DA under 40 in the top 10), and a page we can build from our own analysis of public data plus a tool.
- Variant volumes are not additive: Ubersuggest gives close variants the same bucketed number, so read each volume as the size of the intent.
- SD moves a lot between word orders of the same query. Each primary below has SD 15 or lower and a checked SERP.
- Nothing here is a ranking promise.

## Pockets that failed the bar (do not retry without new data)
- 'Years to avoid', 'problems', 'reliability' for hybrids and EVs: all SD 20+.
- Most EV '[model] range', battery size, charging time and cost-to-charge keywords: SD 20-50.
- Class rankings (3-row, minivan, AWD, non-hybrid, luxury), '40 mpg' lists, cost per mile, EV vs gas calculators: SD 19-65.
- Subaru, Kia and Nissan Rogue/Versa model MPG keywords: SD 21-25.

## Quick wins on live pages (no new URL)
- 'trip gas calculator' 18,100/SD 11, 'calculate fuel cost for trip' 8,100/8, 'estimate gas for road trip' 6,600/7: check the title and H1 of the live gas-cost-calculator.
- 'l 100km to mpg' 4,400/12: add the reverse phrase to mpg-to-l-100km.
- Gas-model keywords for live pages: toyota camry miles per gallon 5,400/11, gas mileage for toyota rav4 6,600/12, miles per gallon honda accord 3,600/12, miles per gallon hyundai tucson 1,900/11: add a gas-years table to each live hybrid page.
- 'good car with good gas mileage' 18,100/12: overlaps most-fuel-efficient-cars; consider a retitle.

## Schedule (2 a day, UTC; Bangladesh time is UTC+6)

Rescheduled 2026-12-20: a usage limit stopped the builders on Dec 18, so Civic (Dec 19) and Lexus (Dec 20) missed their slots. Pages already committed keep their dates; the other 35 moved to Dec 21 - Jan 7.

Rescheduled 2026-12-25: publish times changed so the whole site runs at exactly 2 articles a day. Dates of these pages did not change; the older queue moved behind the gems (`research/non-commodity-gems-30.md`).

| # | Publish (UTC) | Slug | Primary keyword | Vol | SD | Format | Tool |
|---|---|---|---|---|---|---|---|
| 1 | 2026-12-18 12:42 | toyota-tacoma-mpg | toyota tacoma miles per gallon | 14,800 | 11 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 2 | 2026-12-18 20:17 | honda-pilot-mpg | honda pilot mpg | 8,100 | 15 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 3 | 2026-12-19 11:45 | kpa-to-psi | kpa to psi | 27,100 | 12 | Converter tool with our own chart | pressure-converter (new) |
| 4 | 2026-12-20 11:20 | most-fuel-efficient-trucks | what is the most fuel efficient truck | 4,400 | 10 | Ranking from the EPA file | state-fuel-cost |
| 5 | 2026-12-21 10:23 | honda-civic-mpg | honda civic mpg | 5,400 | 9 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 6 | 2026-12-21 19:19 | does-lexus-require-premium-gas | do lexus require premium gas | 1,600 | 12 | Premium gas by model (EPA fuel grade + AAA prices) | premium-gas-cost (new) |
| 7 | 2026-12-22 12:42 | honda-ridgeline-mpg | honda ridgeline mpg | 5,400 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 8 | 2026-12-22 20:08 | honda-prologue-range | honda prologue range | 2,400 | 13 | EV range and cost by state (EPA + EIA) | ev-range-cost (new) |
| 9 | 2026-12-23 12:29 | ford-f-150-gas-tank-size | ford f150 gas tank size | 1,000 | 8 | Tank size and range (maker specs x EPA MPG) | tank-range (new) |
| 10 | 2026-12-23 20:53 | chevy-equinox-mpg | chevy equinox mpg | 5,400 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 11 | 2026-12-24 12:31 | bar-to-psi | bar to psi | 33,100 | 14 | Converter tool with our own chart | pressure-converter |
| 12 | 2026-12-24 19:05 | toyota-4runner-mpg | toyota 4 runner mpg | 3,600 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 13 | 2026-12-25 12:08 | hybrid-battery-warranty | toyota hybrid battery warranty | 1,600 | 13 | Hybrid battery data (maker warranties, NHTSA) | hybrid-warranty (new) |
| 14 | 2026-12-25 16:47 | chevy-trax-mpg | chevrolet trax mpg | 5,400 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 15 | 2026-12-26 03:19 | honda-odyssey-mpg | honda odyssey mpg | 4,400 | 14 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 16 | 2026-12-26 10:43 | tesla-charging-cost-calculator | tesla charging calculator | 8,100 | 14 | EV range and cost by state (EPA + EIA) | ev-range-cost |
| 17 | 2026-12-27 03:18 | toyota-highlander-mpg | toyota highlander mpg | 4,400 | 13 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 18 | 2026-12-27 16:21 | most-fuel-efficient-used-cars | used cars with good gas mileage | 2,400 | 10 | Ranking from the EPA file | state-fuel-cost |
| 19 | 2026-12-28 01:46 | kw-to-hp | kw to hp | 18,100 | 11 | Converter tool with our own chart | power-converter (new) |
| 20 | 2026-12-28 09:53 | ford-explorer-mpg | ford explorer mpg | 3,600 | 12 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 21 | 2026-12-29 10:24 | mazda-cx-5-mpg | mazda cx 5 mpg | 3,600 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 22 | 2026-12-29 16:54 | does-acura-require-premium-gas | does acura take premium gas | 1,000 | 12 | Premium gas by model (EPA fuel grade + AAA prices) | premium-gas-cost |
| 23 | 2026-12-30 11:08 | how-long-do-hybrid-batteries-last | how long do hybrid batteries last | 4,400 | 15 | Hybrid battery data (maker warranties, NHTSA) | hybrid-warranty |
| 24 | 2026-12-30 13:18 | hyundai-kona-mpg | hyundai kona mpg | 2,900 | 11 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 25 | 2026-12-31 07:22 | kia-ev9-range | kia ev9 range | 2,900 | 15 | EV range and cost by state (EPA + EIA) | ev-range-cost |
| 26 | 2026-12-31 11:04 | toyota-tacoma-gas-tank-size | gas tank size toyota tacoma | 880 | 12 | Tank size and range (maker specs x EPA MPG) | tank-range |
| 27 | 2027-01-01 04:33 | chevy-colorado-mpg | chevy colorado mpg | 2,900 | 15 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 28 | 2027-01-01 16:46 | which-toyota-gets-the-best-gas-mileage | best gas mileage toyota | 720 | 11 | Ranking from the EPA file | state-fuel-cost |
| 29 | 2027-01-02 10:47 | volkswagen-atlas-mpg | volkswagen atlas mpg | 2,400 | 12 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 30 | 2027-01-02 16:24 | mustang-mach-e-range | mustang mach e range | 2,400 | 14 | EV range and cost by state (EPA + EIA) | ev-range-cost |
| 31 | 2027-01-03 07:53 | jeep-wrangler-mpg | jeep wrangler gas mileage | 2,400 | 11 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 32 | 2027-01-03 13:21 | mazda-cx-5-gas-tank-size | mazda cx 5 fuel capacity | 1,000 | 10 | Tank size and range (maker specs x EPA MPG) | tank-range |
| 33 | 2027-01-04 08:10 | honda-hr-v-mpg | honda hr v mpg | 1,900 | 10 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 34 | 2027-01-04 10:32 | does-bmw-require-premium-gas | do bmw require premium gas | 720 | 12 | Premium gas by model (EPA fuel grade + AAA prices) | premium-gas-cost |
| 35 | 2027-01-05 08:08 | nissan-altima-mpg | nissan altima mpg | 1,900 | 11 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 36 | 2027-01-05 14:26 | subaru-mpg | subaru best gas mileage | 880 | 9 | Ranking from the EPA file | state-fuel-cost |
| 37 | 2027-01-06 10:15 | f150-lightning-range | f150 lightning range | 1,900 | 15 | EV range and cost by state (EPA + EIA) | ev-range-cost |
| 38 | 2027-01-06 17:18 | honda-cr-v-gas-tank-size | honda crv gas tank size | 720 | 6 | Tank size and range (maker specs x EPA MPG) | tank-range |
| 39 | 2027-01-07 05:27 | hyundai-elantra-mpg | hyundai elantra mpg | 1,600 | 9 | Model MPG by year (EPA data) | hybrid-payback or state-fuel-cost |
| 40 | 2027-01-07 10:39 | which-honda-gets-the-best-gas-mileage | best gas mileage honda | 590 | 12 | Ranking from the EPA file | state-fuel-cost |

## Pipeline
- Assignment per page: scratchpad `g40/<slug>/assignment.md`; common rules: scratchpad `gems40/build-brief.md`.
- Each builder writes `claims.json`; the lead re-checks every claimed row against the raw EPA file and every calculation, views both graphics, tests the tool in a shadow build, then commits the page with its future date. The hourly publish workflow puts it live.
- New shared tools: pressure-converter, premium-gas-cost, tank-range, ev-range-cost, power-converter, hybrid-warranty.
