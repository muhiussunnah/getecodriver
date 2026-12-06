# Get Eco Driver topical map

Machine-readable source: `src/content/topical-map.json` (build.js reads it for hub pages and the "More in <cluster>" block at the end of every article).

- **Central entity:** Vehicle energy efficiency (MPG for gas and hybrid cars, miles per kWh and range for EVs)
- **Source context:** Independent US information site that helps drivers cut fuel and energy cost per mile, funded by Amazon links to the gear that measures and maintains efficiency.
- **Pillars:** the 4 category hubs. Each pillar holds topic clusters; each cluster has one lead article ("Start here") and supporting articles.

## Link rules

1. Every article ends with "More in <cluster>": the cluster lead, up to 6 live siblings, and the pillar hub.
2. Supporting articles link up to their lead in the body where it fits; leads link down to the strongest supporting pages.
3. Only live (published) articles are linked; scheduled ones join the network automatically on their publish date.
4. One canonical query per URL. If two pages answer the same query, merge them (301 the weaker).

## Clusters

### Fuel-saving driving habits (pillar: fuel-economy-and-hypermiling, 10 articles)

- **Lead:** `how-to-get-better-gas-mileage`
- `coasting-in-neutral-vs-in-gear-fuel-consumption` (scheduled 2026-12-15)
- `does-cruise-control-save-gas-in-hilly-terrain`
- `does-cruise-control-waste-gas`
- `does-drafting-a-semi-truck-save-gas-safely` (scheduled 2026-12-12)
- `does-engine-braking-save-fuel-or-waste-gas` (scheduled 2026-12-30)
- `fuel-efficiency-differences-between-eco-mode-and-normal` (scheduled 2026-12-19)
- `how-much-does-idling-your-car-waste-gas` (scheduled 2026-12-22)
- `pulse-and-glide-driving`
- `pulse-and-glide-driving-technique-explained-with-automatic` (scheduled 2026-12-06)

### Speed, load and aerodynamic drag (pillar: fuel-economy-and-hypermiling, 8 articles)

- **Lead:** `most-fuel-efficient-highway-speed`
- `best-driving-speed-for-fuel-economy-in-pickup-trucks` (scheduled 2026-12-24)
- `does-tire-width-affect-gas-mileage` (scheduled 2026-12-27)
- `driving-70-vs-80-mph-gas-mileage-difference` (scheduled 2027-01-01)
- `driving-with-tailgate-down-gas-mileage-mythbusters` (scheduled 2026-12-08)
- `how-driving-uphill-and-downhill-affects-mpg` (scheduled 2026-12-23)
- `how-much-does-ac-really-reduce-gas-mileage` (scheduled 2026-12-07)
- `how-much-weight-does-it-take-to-reduce-mpg` (scheduled 2026-12-14)

### Measuring real MPG and fuel trims (pillar: fuel-economy-and-hypermiling, 10 articles)

- **Lead:** `mpg-calculator` (scheduled 2026-12-08)
- `how-to-calculate-real-mpg-without-trip-computer` (scheduled 2026-12-16)
- `best-bluetooth-obd2-adapter-for-real-time-mpg-tracking` (scheduled 2027-01-03)
- `does-premium-gas-give-better-mileage-in-regular-cars` (scheduled 2026-12-18)
- `how-cold-weather-affects-gas-car-mpg-compared-to-ev` (scheduled 2026-12-28)
- `how-to-read-instant-fuel-economy-on-obd2-scanner` (scheduled 2026-12-11)
- `how-to-read-long-term-fuel-trim-on-scan-tool` (scheduled 2026-12-31)
- `scangauge-ii-vs-scangauge-3-differences-review` (scheduled 2026-12-10)
- `why-does-my-car-get-better-mileage-in-summer-than-winter` (scheduled 2027-01-04)
- `why-is-my-gas-mileage-getting-worse-all-of-a-sudden` (scheduled 2026-12-20)

### Home charging: Level 1, Level 2 and circuits (pillar: ev-charging-and-range, 15 articles)

- **Lead:** `level-1-vs-level-2-charger`
- `how-much-does-it-cost-to-charge-an-electric-car` (scheduled 2026-12-08)
- `best-extension-cord-for-level-2-ev-charger` (scheduled 2027-01-02)
- `best-portable-level-2-ev-charger-for-road-trips` (scheduled 2026-12-11)
- `can-an-ev-charge-in-the-rain-outside-safely` (scheduled 2026-12-28)
- `can-you-leave-an-ev-plugged-in-when-going-on-vacation` (scheduled 2026-12-09)
- `how-long-does-a-40-amp-level-2-charger-take-to-charge` (scheduled 2026-12-23)
- `how-many-amps-do-i-need-for-level-2-home-charger` (scheduled 2026-12-12)
- `how-much-does-level-2-charger-increase-electric-bill` (scheduled 2026-12-29)
- `how-to-fix-j1772-ev-charging-handle-stuck-in-port` (scheduled 2027-01-05)
- `is-hardwired-ev-charger-better-than-plug-in` (scheduled 2026-12-24)
- `level-1-vs-level-2-charger-energy-efficiency-comparison` (scheduled 2026-12-08)
- `nema-14-50-vs-6-50-for-ev-charging-differences` (scheduled 2026-12-19)
- `solar-panel-setup-required-to-charge-an-electric-car` (scheduled 2026-12-31)
- `why-is-my-ev-charging-slower-at-home` (scheduled 2026-12-17)

### EV battery health and charging habits (pillar: ev-charging-and-range, 7 articles)

- **Lead:** `charging-ev-to-80-vs-100-daily-degradation-difference` (scheduled 2026-12-07)
- `does-dc-fast-charging-ruin-battery-health` (scheduled 2026-12-15)
- `ev-battery-preconditioning-before-fast-charging-time` (scheduled 2026-12-13)
- `how-to-test-ev-battery-health-before-buying-used` (scheduled 2026-12-16)
- `lfp-vs-nmc-battery-charging-habits-comparison` (scheduled 2026-12-27)
- `phantom-drain-in-electric-cars-causes-and-prevention` (scheduled 2026-12-25)
- `why-does-ev-charging-slow-down-after-80-percent`

### EV range in cold, heat and highway driving (pillar: ev-charging-and-range, 6 articles)

- **Lead:** `how-to-maximize-ev-range`
- `ev-heat-pump-vs-resistive-heater-energy-consumption` (scheduled 2026-12-20)
- `ev-tire-pressure-for-maximum-range-in-winter` (scheduled 2026-12-21)
- `how-much-does-cold-weather-reduce-ev-range`
- `what-is-ev-regenerative-braking-one-pedal-driving-efficiency` (scheduled 2027-01-04)
- `why-does-ev-range-drop-suddenly-on-the-highway` (scheduled 2027-01-01)

### Hybrid battery health, codes and replacement (pillar: hybrid-powertrains, 14 articles)

- **Lead:** `signs-hybrid-battery-is-dying`
- `best-aftermarket-hybrid-battery-replacement-companies` (scheduled 2027-01-04)
- `best-obd2-scanner-for-hybrid-battery-health` (scheduled 2026-12-28)
- `dr-prius-app-battery-health-test-accuracy` (scheduled 2026-12-09)
- `honda-civic-hybrid-ima-battery-bypass-switch` (scheduled 2026-12-12)
- `how-to-test-prius-hybrid-battery-with-multimeter`
- `hyundai-sonata-hybrid-battery-reset-switch-location` (scheduled 2027-01-02)
- `is-it-worth-replacing-cells-in-a-hybrid-battery` (scheduled 2026-12-20)
- `nickel-metal-hydride-vs-lithium-ion-hybrid-battery-life` (scheduled 2027-01-03)
- `p0a7f-hybrid-battery-pack-deterioration-fix` (scheduled 2026-12-21)
- `p0a80-replace-hybrid-battery-pack-reset-procedure` (scheduled 2026-12-06)
- `phev-battery-degradation`
- `reconditioning-hybrid-battery-cells-at-home` (scheduled 2026-12-16)
- `toyota-hybrid-battery-fan-cleaning-symptoms`

### Hybrid system operation, warning lights and 12V care (pillar: hybrid-powertrains, 14 articles)

- **Lead:** `can-a-hybrid-car-run-on-gas-only`
- `camry-hybrid-check-hybrid-system-warning-light-reset` (scheduled 2026-12-14)
- `can-you-drive-a-hybrid-car-with-a-bad-inverter` (scheduled 2026-12-10)
- `do-hybrid-brakes-last-longer-than-regular-brakes` (scheduled 2026-12-26)
- `ford-fusion-hybrid-wrench-light-comes-and-goes` (scheduled 2026-12-25)
- `how-long-can-a-hybrid-sit-without-driving` (scheduled 2026-12-13)
- `how-to-jumpstart-a-hybrid-car-dead-12v-battery` (scheduled 2026-12-24)
- `hybrid-car-hesitates-when-switching-from-electric-to-gas` (scheduled 2026-12-18)
- `hybrid-inverter-cooling-pump-symptoms-of-failure` (scheduled 2026-12-29)
- `prius-catalytic-converter-theft-prevention-shield` (scheduled 2026-12-22)
- `prius-red-triangle-of-death-causes-and-fixes` (scheduled 2027-01-01)
- `signs-of-weak-12v-battery-in-hybrid-car` (scheduled 2026-12-08)
- `toyota-hybrid-transmission-fluid-change-interval` (scheduled 2026-12-17)
- `what-happens-if-hybrid-car-runs-out-of-gas` (scheduled 2026-12-30)

### Tires, pressure and alignment (pillar: eco-maintenance-and-gear, 10 articles)

- **Lead:** `how-much-does-tire-pressure-affect-mpg`
- `best-digital-tire-pressure-gauge-with-bleeder-valve-review` (scheduled 2027-01-02)
- `best-low-rolling-resistance-tires-for-highway-mpg`
- `does-cold-weather-reduce-tire-pressure`
- `does-wheel-alignment-affect-gas-mileage` (scheduled 2026-12-14)
- `ev-and-hybrid-wheel-alignment-specifications-differences` (scheduled 2026-12-31)
- `how-to-reset-tire-pressure-light`
- `tire-pressure-light-flashing` (scheduled 2026-12-08)
- `tire-tread-depth-effect-on-gas-mileage` (scheduled 2026-12-25)
- `how-often-to-rotate-tires` (scheduled 2026-12-07)

### 12V battery: life, testing and replacement (pillar: eco-maintenance-and-gear, 2 articles)

- **Lead:** `how-long-does-a-car-battery-last` (scheduled 2026-12-07)
- `car-battery-replacement-cost` (scheduled 2026-12-07)

### Engine, oil, filters and sensors (pillar: eco-maintenance-and-gear, 13 articles)

- **Lead:** `does-synthetic-oil-improve-gas-mileage`
- `0w-20-vs-5w-30-gas-mileage-difference-in-hybrid` (scheduled 2026-12-06)
- `best-synthetic-0w-20-motor-oil-for-maximum-fuel-economy` (scheduled 2026-12-22)
- `dirty-engine-air-filter-reduce-gas-mileage-modern-cars` (scheduled 2026-12-09)
- `does-changing-fuel-filter-improve-gas-mileage` (scheduled 2026-12-27)
- `fuel-injector-cleaner-do-they-really-improve-gas-mileage` (scheduled 2026-12-17)
- `how-bad-spark-plugs-affect-gas-mileage-symptoms` (scheduled 2026-12-11)
- `how-often-should-you-change-transmission-fluid-for-best-mpg` (scheduled 2026-12-21)
- `how-oxygen-sensor-failure-causes-poor-gas-mileage` (scheduled 2026-12-23)
- `how-sticking-brake-caliper-ruins-gas-mileage` (scheduled 2026-12-18)
- `how-to-clean-egr-valve-on-toyota-hybrid-to-stop-engine-knock` (scheduled 2027-01-03)
- `how-to-clean-mass-air-flow-sensor-to-improve-mpg` (scheduled 2026-12-10)
- `how-to-test-for-a-dragging-brake-caliper-at-home` (scheduled 2026-12-29)

### Aerodynamic accessories and cargo carriers (pillar: eco-maintenance-and-gear, 8 articles)

- **Lead:** `do-roof-racks-hurt-gas-mileage`
- `aerodynamic-hubcaps-vs-alloy-wheels-ev-range-test` (scheduled 2026-12-15)
- `curt-18153-folding-hitch-cargo-carrier-review-mpg-test` (scheduled 2026-12-13)
- `do-roof-cargo-boxes-hurt-gas-mileage-more-than-hitch-carriers` (scheduled 2026-12-07)
- `front-air-dam-removal-effect-on-highway-mpg` (scheduled 2026-12-30)
- `how-much-mpg-do-you-lose-with-roof-rack` (scheduled 2026-12-26)
- `thule-canyon-xt-roof-basket-wind-noise-and-mpg-review` (scheduled 2026-12-26)
- `underbody-aerodynamic-panels-do-they-work` (scheduled 2026-12-19)

## Open issues

- `pulse-and-glide-driving` and `pulse-and-glide-driving-technique-explained-with-automatic` overlap; make the second an automatic-transmission angle only, or merge it.
- `do-roof-racks-hurt-gas-mileage` and `how-much-mpg-do-you-lose-with-roof-rack` target the same query. Merge the second into the first before it goes live, or retarget it.
- Scheduled `best-*` pages are short templates. Rewrite them with `type: "best"` and `{{picks}}` / `{{pick:key}}` markers before they publish.
- `best-extension-cord-for-level-2-ev-charger`: most charger makers say not to use extension cords with Level 2 chargers. Retarget it to a safety-first answer or drop it.
- `how-to-calculate-real-mpg-without-trip-computer` (Dec 16) now supports `mpg-calculator`. Keep it on the odometer-only angle (cars with no trip computer) and link up to the calculator, so the two do not compete for "how to calculate MPG".
- `how-much-does-level-2-charger-increase-electric-bill` (Dec 29) sits next to `how-much-does-it-cost-to-charge-an-electric-car`. Keep it on the monthly-bill angle for Level 2 owners and link to the cost page; do not repeat the per-100-mile tables.
