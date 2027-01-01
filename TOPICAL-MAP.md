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
- `coasting-in-neutral-vs-in-gear-fuel-consumption`
- `does-cruise-control-save-gas-in-hilly-terrain`
- `does-cruise-control-waste-gas`
- `does-drafting-a-semi-truck-save-gas-safely`
- `does-engine-braking-save-fuel-or-waste-gas` (scheduled 2027-02-02)
- `fuel-efficiency-differences-between-eco-mode-and-normal`
- `how-much-does-idling-your-car-waste-gas`
- `pulse-and-glide-driving`
- `pulse-and-glide-driving-technique-explained-with-automatic`

### Speed, load and aerodynamic drag (pillar: fuel-economy-and-hypermiling, 8 articles)

- **Lead:** `most-fuel-efficient-highway-speed`
- `best-driving-speed-for-fuel-economy-in-pickup-trucks`
- `does-tire-width-affect-gas-mileage` (scheduled 2027-01-10)
- `driving-70-vs-80-mph-gas-mileage-difference` (scheduled 2027-01-12)
- `driving-with-tailgate-down-gas-mileage-mythbusters`
- `how-driving-uphill-and-downhill-affects-mpg`
- `how-much-does-ac-really-reduce-gas-mileage`
- `how-much-weight-does-it-take-to-reduce-mpg`

### Measuring real MPG and fuel trims (pillar: fuel-economy-and-hypermiling, 14 articles)

- **Lead:** `mpg-calculator`
- `best-bluetooth-obd2-adapter-for-real-time-mpg-tracking` (scheduled 2027-02-07)
- `does-premium-gas-give-better-mileage-in-regular-cars`
- `gallons-to-liters` (scheduled 2027-01-16)
- `gas-cost-calculator`
- `how-cold-weather-affects-gas-car-mpg-compared-to-ev` (scheduled 2027-01-27)
- `how-to-calculate-real-mpg-without-trip-computer`
- `how-to-read-instant-fuel-economy-on-obd2-scanner`
- `how-to-read-long-term-fuel-trim-on-scan-tool` (scheduled 2027-02-04)
- `mpg-to-km-per-liter`
- `mpg-to-l-100km`
- `scangauge-ii-vs-scangauge-3-differences-review`
- `why-does-my-car-get-better-mileage-in-summer-than-winter` (scheduled 2027-01-28)
- `why-is-my-gas-mileage-getting-worse-all-of-a-sudden`

### Real MPG by vehicle (EPA data) (pillar: fuel-economy-and-hypermiling, 42 articles)

- **Lead:** `most-fuel-efficient-cars`
- `acura-mdx-mpg` (scheduled 2027-02-23)
- `camry-hybrid-mpg`
- `chevy-blazer-mpg` (scheduled 2027-03-06)
- `chevy-colorado-mpg`
- `chevy-equinox-mpg`
- `chevy-tahoe-mpg` (scheduled 2027-03-10)
- `chevy-trax-mpg`
- `chrysler-pacifica-mpg` (scheduled 2027-01-21)
- `ford-bronco-mpg` (scheduled 2027-02-18)
- `ford-edge-mpg` (scheduled 2027-03-01)
- `ford-escape-mpg` (scheduled 2027-01-22)
- `ford-explorer-mpg`
- `ford-f-150-mpg` (scheduled 2027-01-14)
- `ford-maverick-mpg`
- `honda-accord-hybrid-mpg`
- `honda-civic-mpg`
- `honda-cr-v-mpg` (scheduled 2027-01-11)
- `honda-hr-v-mpg` (scheduled 2027-01-04)
- `honda-odyssey-mpg`
- `honda-pilot-mpg`
- `honda-ridgeline-mpg`
- `hyundai-elantra-mpg` (scheduled 2027-01-07)
- `hyundai-kona-mpg`
- `hyundai-tucson-hybrid-mpg`
- `jeep-wrangler-mpg` (scheduled 2027-01-03)
- `mazda-3-mpg` (scheduled 2027-01-26)
- `mazda-cx-5-mpg`
- `most-fuel-efficient-trucks`
- `most-fuel-efficient-used-cars`
- `nissan-altima-mpg` (scheduled 2027-01-05)
- `prius-mpg`
- `rav4-hybrid-mpg`
- `subaru-mpg` (scheduled 2027-01-05)
- `toyota-4runner-mpg`
- `toyota-corolla-mpg` (scheduled 2027-01-17)
- `toyota-highlander-mpg`
- `toyota-sienna-mpg`
- `toyota-tacoma-mpg`
- `volkswagen-atlas-mpg` (scheduled 2027-01-02)
- `which-honda-gets-the-best-gas-mileage` (scheduled 2027-01-07)
- `which-toyota-gets-the-best-gas-mileage` (scheduled 2027-01-01)

### Fuel grade, tank size and range (EPA and maker data) (pillar: fuel-economy-and-hypermiling, 8 articles)

- **Lead:** `does-lexus-require-premium-gas`
- `does-acura-require-premium-gas`
- `does-bmw-require-premium-gas` (scheduled 2027-01-04)
- `ford-f-150-gas-tank-size`
- `fuel-weight-per-gallon` (scheduled 2027-01-25)
- `honda-cr-v-gas-tank-size` (scheduled 2027-01-06)
- `mazda-cx-5-gas-tank-size` (scheduled 2027-01-03)
- `toyota-tacoma-gas-tank-size`

### Drivetrain and fuel choice (EPA data) (pillar: fuel-economy-and-hypermiling, 9 articles)

- **Lead:** `awd-vs-fwd` (scheduled 2027-01-08)
- `diesel-vs-gas-truck` (scheduled 2027-01-11)
- `diesel-vs-gasoline` (scheduled 2027-01-18)
- `e85-gas-price` (scheduled 2027-01-20)
- `fwd-vs-rwd` (scheduled 2027-02-26)
- `is-the-honda-civic-awd` (scheduled 2027-03-07)
- `is-the-nissan-rogue-awd` (scheduled 2027-01-16)
- `is-the-toyota-corolla-awd` (scheduled 2027-03-02)
- `what-is-a-cvt-transmission` (scheduled 2027-01-22)

### Power, gearing and speed calculators (pillar: fuel-economy-and-hypermiling, 4 articles)

- **Lead:** `torque-calculator` (scheduled 2027-02-21)
- `horsepower-calculator` (scheduled 2027-02-25)
- `quarter-mile-calculator` (scheduled 2027-03-04)
- `tire-size-gear-ratio-calculator` (scheduled 2027-03-09)

### Home charging: Level 1, Level 2 and circuits (pillar: ev-charging-and-range, 20 articles)

- **Lead:** `level-1-vs-level-2-charger`
- `amps-to-kw` (scheduled 2027-02-22)
- `best-extension-cord-for-level-2-ev-charger` (scheduled 2027-02-06)
- `best-portable-level-2-ev-charger-for-road-trips`
- `can-an-ev-charge-in-the-rain-outside-safely` (scheduled 2027-01-27)
- `can-you-leave-an-ev-plugged-in-when-going-on-vacation`
- `how-long-does-a-40-amp-level-2-charger-take-to-charge`
- `how-long-to-charge-an-electric-car`
- `how-many-amps-do-i-need-for-level-2-home-charger`
- `how-much-does-it-cost-to-charge-an-electric-car`
- `how-much-does-level-2-charger-increase-electric-bill` (scheduled 2027-02-01)
- `how-to-fix-j1772-ev-charging-handle-stuck-in-port` (scheduled 2027-02-08)
- `is-hardwired-ev-charger-better-than-plug-in`
- `level-1-vs-level-2-charger-energy-efficiency-comparison`
- `mpg-vs-mpge`
- `nema-14-50-vs-6-50-for-ev-charging-differences`
- `solar-panel-setup-required-to-charge-an-electric-car` (scheduled 2027-02-03)
- `tesla-charging-cost-calculator`
- `watts-to-amps` (scheduled 2027-01-09)
- `why-is-my-ev-charging-slower-at-home`

### EV battery health and charging habits (pillar: ev-charging-and-range, 8 articles)

- **Lead:** `charging-ev-to-80-vs-100-daily-degradation-difference`
- `amp-hour-calculator` (scheduled 2027-03-10)
- `does-dc-fast-charging-ruin-battery-health`
- `ev-battery-preconditioning-before-fast-charging-time`
- `how-to-test-ev-battery-health-before-buying-used`
- `lfp-vs-nmc-battery-charging-habits-comparison` (scheduled 2027-01-30)
- `phantom-drain-in-electric-cars-causes-and-prevention` (scheduled 2027-01-29)
- `why-does-ev-charging-slow-down-after-80-percent`

### EV range in cold, heat and highway driving (pillar: ev-charging-and-range, 11 articles)

- **Lead:** `how-to-maximize-ev-range`
- `ev-heat-pump-vs-resistive-heater-energy-consumption`
- `ev-tire-pressure-for-maximum-range-in-winter`
- `f150-lightning-range` (scheduled 2027-01-06)
- `honda-prologue-range`
- `how-much-does-cold-weather-reduce-ev-range`
- `kia-ev9-range`
- `kw-to-hp`
- `mustang-mach-e-range` (scheduled 2027-01-02)
- `what-is-ev-regenerative-braking-one-pedal-driving-efficiency` (scheduled 2027-02-08)
- `why-does-ev-range-drop-suddenly-on-the-highway` (scheduled 2027-01-12)

### EV types, motors and lane access (pillar: ev-charging-and-range, 4 articles)

- **Lead:** `what-is-a-carpool-lane` (scheduled 2027-01-13)
- `do-electric-cars-have-a-transmission` (scheduled 2027-01-26)
- `tesla-horsepower` (scheduled 2027-01-25)
- `what-is-a-bev` (scheduled 2027-01-19)

### Hybrid battery health, codes and replacement (pillar: hybrid-powertrains, 18 articles)

- **Lead:** `signs-hybrid-battery-is-dying`
- `best-aftermarket-hybrid-battery-replacement-companies` (scheduled 2027-01-24)
- `best-obd2-scanner-for-hybrid-battery-health` (scheduled 2027-01-23)
- `dr-prius-app-battery-health-test-accuracy`
- `honda-civic-hybrid-ima-battery-bypass-switch`
- `how-long-do-hybrid-batteries-last`
- `how-to-test-prius-hybrid-battery-with-multimeter`
- `hybrid-battery-replacement-cost` (scheduled 2027-01-24)
- `hybrid-battery-warning-light` (scheduled 2027-02-28)
- `hybrid-battery-warranty`
- `hyundai-sonata-hybrid-battery-reset-switch-location` (scheduled 2027-02-06)
- `is-it-worth-replacing-cells-in-a-hybrid-battery`
- `nickel-metal-hydride-vs-lithium-ion-hybrid-battery-life` (scheduled 2027-01-23)
- `p0a7f-hybrid-battery-pack-deterioration-fix`
- `p0a80-replace-hybrid-battery-pack-reset-procedure`
- `phev-battery-degradation`
- `reconditioning-hybrid-battery-cells-at-home`
- `toyota-hybrid-battery-fan-cleaning-symptoms`

### Hybrid system operation, warning lights and 12V care (pillar: hybrid-powertrains, 15 articles)

- **Lead:** `can-a-hybrid-car-run-on-gas-only`
- `camry-hybrid-check-hybrid-system-warning-light-reset`
- `can-you-drive-a-hybrid-car-with-a-bad-inverter`
- `do-hybrid-brakes-last-longer-than-regular-brakes` (scheduled 2027-01-30)
- `ford-fusion-hybrid-wrench-light-comes-and-goes` (scheduled 2027-01-28)
- `how-long-can-a-hybrid-sit-without-driving`
- `how-to-jumpstart-a-hybrid-car-dead-12v-battery`
- `hybrid-car-hesitates-when-switching-from-electric-to-gas`
- `hybrid-inverter-cooling-pump-symptoms-of-failure` (scheduled 2027-02-01)
- `kia-sportage-plug-in-hybrid` (scheduled 2027-01-19)
- `prius-catalytic-converter-theft-prevention-shield`
- `prius-red-triangle-of-death-causes-and-fixes` (scheduled 2027-02-05)
- `signs-of-weak-12v-battery-in-hybrid-car`
- `toyota-hybrid-transmission-fluid-change-interval`
- `what-happens-if-hybrid-car-runs-out-of-gas` (scheduled 2027-02-03)

### Hybrids by brand (EPA data) (pillar: hybrid-powertrains, 13 articles)

- **Lead:** `lexus-hybrid` (scheduled 2027-02-09)
- `acura-hybrid` (scheduled 2027-02-19)
- `bmw-hybrid` (scheduled 2027-02-15)
- `buick-hybrid` (scheduled 2027-03-09)
- `chevy-hybrid` (scheduled 2027-02-21)
- `does-subaru-make-a-hybrid` (scheduled 2027-03-01)
- `kia-hybrid` (scheduled 2027-02-13)
- `lincoln-hybrid` (scheduled 2027-02-25)
- `mazda-cx-70-phev` (scheduled 2027-03-05)
- `mazda-hybrid` (scheduled 2027-02-17)
- `mercedes-hybrid` (scheduled 2027-02-27)
- `toyota-hybrid-cars` (scheduled 2027-02-11)
- `volvo-hybrid` (scheduled 2027-02-23)

### Tires, pressure and alignment (pillar: eco-maintenance-and-gear, 19 articles)

- **Lead:** `how-much-does-tire-pressure-affect-mpg`
- `bar-to-psi`
- `best-digital-tire-pressure-gauge-with-bleeder-valve-review` (scheduled 2027-02-05)
- `best-low-rolling-resistance-tires-for-highway-mpg`
- `does-cold-weather-reduce-tire-pressure`
- `does-wheel-alignment-affect-gas-mileage`
- `ev-and-hybrid-wheel-alignment-specifications-differences` (scheduled 2027-02-04)
- `hot-vs-cold-tire-pressure-calculator`
- `how-often-to-rotate-tires`
- `how-to-reset-tire-pressure-light`
- `kpa-to-psi`
- `nm-to-ft-lbs` (scheduled 2027-01-13)
- `tire-load-index` (scheduled 2027-02-14)
- `tire-load-range-chart` (scheduled 2027-01-18)
- `tire-pressure-light-flashing`
- `tire-size-comparison-calculator` (scheduled 2027-01-15)
- `tire-speed-rating` (scheduled 2027-01-10)
- `tire-tread-depth-chart` (scheduled 2027-01-21)
- `tire-tread-depth-effect-on-gas-mileage` (scheduled 2027-01-09)

### 12V battery: life, testing and replacement (pillar: eco-maintenance-and-gear, 3 articles)

- **Lead:** `how-long-does-a-car-battery-last`
- `car-battery-replacement-cost`
- `cold-cranking-amps` (scheduled 2027-03-03)

### Engine, oil, filters and sensors (pillar: eco-maintenance-and-gear, 13 articles)

- **Lead:** `does-synthetic-oil-improve-gas-mileage`
- `0w-20-vs-5w-30-gas-mileage-difference-in-hybrid`
- `best-synthetic-0w-20-motor-oil-for-maximum-fuel-economy`
- `dirty-engine-air-filter-reduce-gas-mileage-modern-cars`
- `does-changing-fuel-filter-improve-gas-mileage` (scheduled 2027-01-31)
- `fuel-injector-cleaner-do-they-really-improve-gas-mileage`
- `how-bad-spark-plugs-affect-gas-mileage-symptoms`
- `how-often-should-you-change-transmission-fluid-for-best-mpg`
- `how-oxygen-sensor-failure-causes-poor-gas-mileage`
- `how-sticking-brake-caliper-ruins-gas-mileage`
- `how-to-clean-egr-valve-on-toyota-hybrid-to-stop-engine-knock` (scheduled 2027-02-07)
- `how-to-clean-mass-air-flow-sensor-to-improve-mpg`
- `how-to-test-for-a-dragging-brake-caliper-at-home` (scheduled 2027-01-31)

### Aerodynamic accessories and cargo carriers (pillar: eco-maintenance-and-gear, 8 articles)

- **Lead:** `do-roof-racks-hurt-gas-mileage`
- `aerodynamic-hubcaps-vs-alloy-wheels-ev-range-test`
- `curt-18153-folding-hitch-cargo-carrier-review-mpg-test`
- `do-roof-cargo-boxes-hurt-gas-mileage-more-than-hitch-carriers`
- `front-air-dam-removal-effect-on-highway-mpg` (scheduled 2027-02-02)
- `how-much-mpg-do-you-lose-with-roof-rack` (scheduled 2027-01-15)
- `thule-canyon-xt-roof-basket-wind-noise-and-mpg-review` (scheduled 2027-01-29)
- `underbody-aerodynamic-panels-do-they-work`

### Maintenance intervals by maker (owner manuals) (pillar: eco-maintenance-and-gear, 9 articles)

- **Lead:** `oil-change-interval` (scheduled 2027-01-08)
- `brake-fluid-change-interval` (scheduled 2027-02-24)
- `car-maintenance-schedule` (scheduled 2027-01-14)
- `ford-maintenance-schedule` (scheduled 2027-03-05)
- `how-long-do-brakes-last` (scheduled 2027-02-16)
- `hyundai-maintenance-schedule` (scheduled 2027-01-17)
- `kia-maintenance-schedule` (scheduled 2027-02-27)
- `mazda-maintenance-schedule` (scheduled 2027-01-20)
- `subaru-maintenance-schedule` (scheduled 2027-03-07)

### Weight, payload and towing limits (pillar: eco-maintenance-and-gear, 18 articles)

- **Lead:** `chevy-silverado-1500-towing-capacity` (scheduled 2027-02-22)
- `chevy-colorado-towing-capacity` (scheduled 2027-02-28)
- `curb-weight` (scheduled 2027-02-15)
- `dodge-durango-towing-capacity` (scheduled 2027-02-11)
- `ford-explorer-towing-capacity` (scheduled 2027-02-17)
- `ford-f150-gvwr` (scheduled 2027-03-04)
- `ford-f150-towing-capacity` (scheduled 2027-02-10)
- `ford-f250-towing-capacity` (scheduled 2027-02-26)
- `ford-maverick-towing-capacity` (scheduled 2027-02-12)
- `ford-ranger-towing-capacity` (scheduled 2027-02-20)
- `gcwr-meaning` (scheduled 2027-03-06)
- `jeep-grand-cherokee-towing-capacity` (scheduled 2027-03-02)
- `jeep-wrangler-towing-capacity` (scheduled 2027-02-24)
- `payload-capacity` (scheduled 2027-02-18)
- `ram-2500-towing-capacity` (scheduled 2027-02-19)
- `toyota-highlander-towing-capacity` (scheduled 2027-02-13)
- `toyota-tacoma-towing-capacity` (scheduled 2027-02-09)
- `trailer-gvwr` (scheduled 2027-03-08)

### Emissions tests, inspections and fees by state (pillar: eco-maintenance-and-gear, 7 articles)

- **Lead:** `new-york-inspection-cost` (scheduled 2027-03-08)
- `car-registration-cost` (scheduled 2027-02-16)
- `colorado-emissions-test` (scheduled 2027-02-20)
- `ct-emissions-testing` (scheduled 2027-03-03)
- `emissions-test-by-state` (scheduled 2027-02-10)
- `smog-check` (scheduled 2027-02-12)
- `vehicle-inspection-cost` (scheduled 2027-02-14)

## Open issues

- `pulse-and-glide-driving` and `pulse-and-glide-driving-technique-explained-with-automatic` overlap; make the second an automatic-transmission angle only, or merge it.
- `do-roof-racks-hurt-gas-mileage` and `how-much-mpg-do-you-lose-with-roof-rack` target the same query. Merge the second into the first before it goes live, or retarget it.
- Scheduled `best-*` pages are short templates. Rewrite them with `type: "best"` and `{{picks}}` / `{{pick:key}}` markers before they publish.
- `best-extension-cord-for-level-2-ev-charger`: most charger makers say not to use extension cords with Level 2 chargers. Retarget it to a safety-first answer or drop it.
- `how-to-calculate-real-mpg-without-trip-computer` (Dec 16) now supports `mpg-calculator`. Keep it on the odometer-only angle (cars with no trip computer) and link up to the calculator, so the two do not compete for "how to calculate MPG".
- `how-much-does-level-2-charger-increase-electric-bill` (Dec 29) sits next to `how-much-does-it-cost-to-charge-an-electric-car`. Keep it on the monthly-bill angle for Level 2 owners and link to the cost page; do not repeat the per-100-mile tables.
