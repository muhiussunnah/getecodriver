/**
 * GET ECO DRIVER — Master Custom Static Site Generator (SSG)
 * Architecture: 100% Strict Replication of seniorlearningnetwork.com Inner Page Engine
 * Compliant with: Koray Semantic SEO Framework & Campfire (AFF 200) Editorial Standard
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.json'), 'utf8'));

// Helper: Ensure directory exists
function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Clean and recreate dist
if (fs.existsSync(DIST)) {
  fs.rmSync(DIST, { recursive: true, force: true });
}
ensureDir(DIST);

// Copy assets
function copyDir(src, dest) {
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
const assetsSrc = path.join(ROOT, 'assets');
if (fs.existsSync(assetsSrc)) {
  copyDir(assetsSrc, path.join(DIST, 'assets'));
}
const staticDir = path.join(ROOT, 'static');
if (fs.existsSync(staticDir)) {
  for (const f of fs.readdirSync(staticDir)) fs.copyFileSync(path.join(staticDir, f), path.join(DIST, f));
}
const rootFav = path.join(ROOT, 'favicon.ico');
if (fs.existsSync(rootFav)) {
  fs.copyFileSync(rootFav, path.join(DIST, 'favicon.ico'));
}

// -------------------------------------------------------------
// HTML HEAD & SCHEMAS
// -------------------------------------------------------------

// Ahrefs Web Analytics (project "Getecodriver"), on every page including 404.
const AHREFS_ANALYTICS = '<script src="https://analytics.ahrefs.com/analytics.js" data-key="gR1AIPBkCw5jpP6T67CjeA" async></script>';

function renderHead(page) {
  const title = page.titleOverride || (page.isHome ? `${SITE.name} | ${SITE.tagline}` : `${page.title} | ${SITE.name}`);
  const desc = page.description || SITE.description;
  const canonical = page.canonical || `${SITE.url}${page.path || '/'}`;
  const ogType = page.isArticle ? 'article' : 'website';
  const prevTag = page.prevUrl ? `<link rel="prev" href="${page.prevUrl}">\n` : '';
  const nextTag = page.nextUrl ? `<link rel="next" href="${page.nextUrl}">\n` : '';

  let schemaBlocks = '';

  // 1. WebSite Schema
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": SITE.name,
    "url": SITE.url,
    "description": SITE.description
  };
  schemaBlocks += `<script type="application/ld+json">${JSON.stringify(websiteSchema)}</script>\n`;

  // 2. Article & FAQ Schemas
  if (page.isArticle) {
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": page.title,
      "description": desc,
      "mainEntityOfPage": canonical,
      "datePublished": page.datePublished || "2026-11-04T00:00:00+00:00",
      "dateModified": page.dateModified || page.datePublished || "2026-11-04T00:00:00+00:00",
      "author": {
        "@type": "Person",
        "name": page.author || SITE.author.name
      },
      "publisher": {
        "@type": "Organization",
        "name": SITE.name,
        "url": SITE.url
      }
    };
    schemaBlocks += `<script type="application/ld+json">${JSON.stringify(articleSchema)}</script>\n`;

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": SITE.url
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": page.categoryName || "Guides",
          "item": `${SITE.url}/${page.categorySlug}/`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": page.title,
          "item": canonical
        }
      ]
    };
    schemaBlocks += `<script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>\n`;

    if (page.faqs && page.faqs.length > 0) {
      const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": page.faqs.map(f => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      };
      schemaBlocks += `<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>\n`;
    }
  }

  return `<!-- Google tag (gtag.js) & GTM container -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-4NEK6JKTV1"></script>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-K3S3Q7WM"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-4NEK6JKTV1');
</script>
${AHREFS_ANALYTICS}
<meta charset="utf-8">
<meta name="yandex-verification" content="1cd8264b2c81ffaf">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
${prevTag}${nextTag}<link rel="icon" type="image/x-icon" href="/favicon.ico?v=3.0">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32x32.png?v=3.0">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/images/favicon-16x16.png?v=3.0">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/images/android-chrome-192x192.png?v=3.0">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/images/apple-touch-icon.png?v=3.0">
<meta property="og:locale" content="${SITE.language}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
${page.image ? `<meta property="og:image" content="${SITE.url}${page.image}">
` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1F4D3A">
<link rel="stylesheet" href="/assets/css/style.css?v=4.6">
${schemaBlocks}`;
}

// -------------------------------------------------------------
// SENIOR LEARNING NETWORK HEADER & FOOTER
// -------------------------------------------------------------

function renderHeader(currentPath = '/') {
  const navItems = SITE.navigation.map(n => {
    const isCurrent = currentPath === n.url ? ' aria-current="page"' : '';
    return `<a href="${n.url}"${isCurrent}>${n.name}</a>`;
  }).join('');

  return `<header class="site-header"><div class="wrap">
<a class="logo" href="/" aria-label="${SITE.name}"><picture><source srcset="/assets/images/logo.webp?v=3.0" type="image/webp"><img src="/assets/images/logo.png?v=3.0" alt="${SITE.name}" class="site-logo-img" width="260" height="52"></picture></a>
<nav class="nav" aria-label="Main">${navItems}</nav>
<details class="menu"><summary aria-label="Menu"><span class="bars" aria-hidden="true"></span><span class="m-open">Menu</span><span class="m-close">Close</span></summary><nav aria-label="Main menu">${navItems}</nav></details>
</div></header>`;
}

function renderFooter() {
  const catLinks = SITE.categories.map(c => `<li><a href="/${c.slug}/">${c.name}</a></li>`).join('');

  return `<footer class="site-footer"><div class="wrap">
<div class="brand"><a href="/" aria-label="${SITE.name}"><picture><source srcset="/assets/images/logo.webp?v=3.0" type="image/webp"><img src="/assets/images/logo.png?v=3.0" alt="${SITE.name}" class="site-footer-logo-img" width="220" height="44"></picture></a></div>
<p>${SITE.description}</p>
<ul class="links cats" aria-label="Guides">${catLinks}</ul>
<ul class="links">
  <li><a href="/about-us/">About Us</a></li>
  <li><a href="/contact/">Contact Us</a></li>
  <li><a href="/privacy-policy/">Privacy Policy</a></li>
  <li><a href="/terms-of-service/">Terms of Service</a></li>
  <li><a href="/sitemap.xml">XML Sitemap</a></li>
</ul>
<p class="disclaimer">${SITE.name} is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com. Additionally, we may participate in other affiliate programs and may be compensated for referring traffic and business to these companies at no cost to you.</p>
<p>&copy; ${new Date().getFullYear()} ${SITE.name}. All rights reserved.</p>
</div></footer>`;
}

// -------------------------------------------------------------
// AMAZON PRODUCT REGISTRY + TOPICAL MAP (getecodrivers-20)
// Products live in src/content/products.json. Articles list product keys in
// "products" (string or {key, score, bestFor, blurb}) and may place markers in
// section HTML: {{picks}} glance block, {{pick:key}} numbered product section,
// {{product:key}} inline product box. Info articles without markers get the
// boxes inserted automatically, so every page sends readers to Amazon.
// -------------------------------------------------------------

const PRODUCTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'content', 'products.json'), 'utf8'));
const TMAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'content', 'topical-map.json'), 'utf8'));
const TAG = SITE.affiliate.amazonTag;
const AMZ_REL = 'rel="nofollow sponsored noopener" target="_blank"';

const CLUSTER_OF = {};
TMAP.clusters.forEach(c => {
  CLUSTER_OF[c.lead] = c;
  c.support.forEach(s => { CLUSTER_OF[s] = c; });
});

const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const lcFirst = s => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const fmtScore = s => Number(s).toFixed(1);

function amzUrl(p) {
  return p.asin
    ? `https://www.amazon.com/dp/${p.asin}?tag=${TAG}`
    : `https://www.amazon.com/s?k=${encodeURIComponent(p.query || p.name)}&tag=${TAG}`;
}

function productList(art) {
  const refs = (art.products && art.products.length)
    ? art.products
    : (PRODUCTS.categoryDefaults[art.categorySlug] || PRODUCTS.categoryDefaults['eco-maintenance-and-gear']);
  return refs.map(r => {
    const ref = typeof r === 'string' ? { key: r } : r;
    const base = PRODUCTS.items[ref.key];
    if (!base) throw new Error(`Unknown product key "${ref.key}" in ${art.slug}`);
    return Object.assign({ key: ref.key }, base, ref);
  });
}

function pimg(p, size) {
  const alt = p.illustration ? `Illustration of the ${p.name}` : p.name;
  return `<img src="${p.image}" alt="${escAttr(alt)}" width="${size}" height="${size}" loading="lazy" decoding="async">`;
}

function renderGlance(list, title) {
  const top = list.slice(0, 3).map((p, i) => `
    <li class="g-card"><span class="g-rank">${i + 1}</span>
      <a class="g-img" href="${amzUrl(p)}" ${AMZ_REL} tabindex="-1" aria-hidden="true">${pimg(p, 140)}</a>
      <div class="g-body">
        <span class="badge">Best for ${lcFirst(p.bestFor)}</span>
        <p class="g-name"><a href="${amzUrl(p)}" ${AMZ_REL}>${p.name}</a></p>
        <p class="g-score"><b>${fmtScore(p.score)}</b>/10 our score</p>
        <a class="btn" href="${amzUrl(p)}" ${AMZ_REL}>See it on Amazon</a>
      </div>
    </li>`).join('');
  const rest = list.slice(3).map((p, i) => `
    <li class="g-row"><span class="g-rank">${i + 4}</span>${pimg(p, 56)}
      <div><a class="g-name" href="${amzUrl(p)}" ${AMZ_REL}>${p.name}</a><div class="g-badge">Best for ${lcFirst(p.bestFor)}</div></div>
      <a class="go" href="${amzUrl(p)}" ${AMZ_REL}>Check it</a>
    </li>`).join('');
  return `<section class="glance" id="picks" aria-label="${escAttr(title)}">
  <p class="glance-title">${title}</p>
  <ol class="g-top">${top}</ol>${rest ? `\n  <ol class="g-rest">${rest}</ol>` : ''}
  <p class="score-note">Scores compare each listing's published specs with the job in this guide. We do not run lab tests on these units.</p>
</section>`;
}

function renderPick(p, rank) {
  const li = a => (a || []).map(x => `<li>${x}</li>`).join('');
  return `<section class="product" id="pick-${rank}">
  <div class="product-head"><span class="rank">${rank}</span><h3>${p.name}: Best for ${lcFirst(p.bestFor)}</h3></div>
  <div class="product-body">
    <a class="pic" href="${amzUrl(p)}" ${AMZ_REL} tabindex="-1" aria-hidden="true">${pimg(p, 220)}</a>
    <div class="info">
      <div class="score"><span class="num">${fmtScore(p.score)}<small>/10</small></span> Our score</div>
      <ul class="feats">${li(p.specs)}</ul>
      <div class="summary"><p>${p.blurb}</p></div>
      <a class="btn" href="${amzUrl(p)}" ${AMZ_REL}>See it on Amazon</a>
    </div>
  </div>
  <div class="pc"><div class="pros"><h4>Pros</h4><ul>${li(p.pros)}</ul></div><div class="cons"><h4>Cons</h4><ul>${li(p.cons)}</ul></div></div>
</section>`;
}

function renderPbox(p, kicker = 'Recommended for this step') {
  return `<aside class="pbox" aria-label="Recommended product">
  <a href="${amzUrl(p)}" ${AMZ_REL} tabindex="-1" aria-hidden="true">${pimg(p, 96)}</a>
  <div><p class="ap-kicker">${kicker}</p><p class="pbox-name"><a href="${amzUrl(p)}" ${AMZ_REL}>${p.name}</a> <span class="pbox-score"><b>${fmtScore(p.score)}</b>/10</span></p>
  <p class="why">${p.blurb}</p>
  <a class="btn" href="${amzUrl(p)}" ${AMZ_REL}>See it on Amazon</a></div>
</aside>`;
}

function renderAnswerPick(p) {
  return `<div class="answer-pick">
  <a class="ap-img" href="${amzUrl(p)}" ${AMZ_REL} tabindex="-1" aria-hidden="true">${pimg(p, 72)}</a>
  <div><p class="ap-kicker">Our top pick for this</p><p class="ap-name"><a href="${amzUrl(p)}" ${AMZ_REL}>${p.name}</a></p><p class="ap-score"><b>${fmtScore(p.score)}</b>/10 our score</p></div>
  <a class="btn" href="${amzUrl(p)}" ${AMZ_REL}>See it on Amazon</a>
</div>`;
}

// Calculators: an article with "calculator": "<kind>" gets a working tool as its centerpiece,
// inside the content (see calculatorAfter). Defaults are sourced in the article text (EIA 2025 averages).
// Built-in kinds: mpg, ev-cost. Every other kind is a module in src/calculators/<kind>.js that
// exports { title, render(h) }; render gets the helpers below and returns the tool's
// <section class="calc"> plus its <script>. See src/calculators/README.md.
const CALC_TITLES = { 'mpg': 'MPG calculator', 'ev-cost': 'EV charging cost calculator' };
const CALC_DIR = path.join(ROOT, 'src', 'calculators');
const CALC_MODULES = {};
if (fs.existsSync(CALC_DIR)) {
  for (const f of fs.readdirSync(CALC_DIR).filter(f => f.endsWith('.js'))) {
    const kind = f.slice(0, -3);
    CALC_MODULES[kind] = require(path.join(CALC_DIR, f));
    CALC_TITLES[kind] = CALC_MODULES[kind].title;
  }
}
function calcSelect(id, label, options) {
  const opts = options.map(o => `<option value="${escAttr(o.value)}"${o.selected ? ' selected' : ''}>${o.label}</option>`).join('');
  return `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><select id="${id}">${opts}</select></span></label>`;
}
function calcSection(title, help, inner, note) {
  return `<section class="calc" id="calculator" aria-labelledby="calculator-h">
  <h2 id="calculator-h">${title}</h2>
  ${help ? `<p class="calc-help">${help}</p>` : ''}
  ${inner}
  ${note ? `<p class="calc-note">${note}</p>` : ''}
</section>`;
}
function calcField(id, label, value, step, unit) {
  return `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><input id="${id}" type="number" inputmode="decimal" min="0" step="${step}" value="${value}">${unit ? `<em>${unit}</em>` : ''}</span></label>`;
}
function calcOut(id, label) {
  return `<div class="calc-out"><span class="calc-val" id="${id}">-</span><span class="calc-lab">${label}</span></div>`;
}
function renderCalculator(kind, opts = {}) {
  if (CALC_MODULES[kind]) return CALC_MODULES[kind].render({ calcField, calcOut, calcSelect, calcSection, escAttr }, opts);
  if (kind === 'mpg') {
    return `<section class="calc" id="calculator" aria-labelledby="calculator-h">
  <h2 id="calculator-h">MPG calculator</h2>
  <p class="calc-help">Fill the tank, reset the trip meter, drive, then fill again. Enter the trip miles and the gallons from the second fill-up.</p>
  <div class="calc-grid">
    ${calcField('mpg-miles', 'Miles driven', 300, '1', 'mi')}
    ${calcField('mpg-gal', 'Gallons to refill', 10, '0.001', 'gal')}
    ${calcField('mpg-price', 'Price per gallon', 3.10, '0.01', '$')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${calcOut('mpg-out', 'miles per gallon')}
    ${calcOut('mpg-l100', 'liters per 100 km')}
    ${calcOut('mpg-cpm', 'fuel cost per mile')}
    ${calcOut('mpg-c100', 'fuel cost per 100 miles')}
  </div>
  <p class="calc-note">Default price: US average for regular gasoline in 2025, $3.10 a gallon (EIA). Liters per 100 km = 235.215 ÷ MPG.</p>
</section>
<script>
(function(){
  function v(id){var n=parseFloat(document.getElementById(id).value);return isFinite(n)?n:0;}
  function set(id,t){document.getElementById(id).textContent=t;}
  function run(){
    var mi=v('mpg-miles'),g=v('mpg-gal'),p=v('mpg-price');
    if(mi<=0||g<=0){['mpg-out','mpg-l100','mpg-cpm','mpg-c100'].forEach(function(i){set(i,'-');});return;}
    var mpg=mi/g;
    set('mpg-out',mpg.toFixed(1));
    set('mpg-l100',(235.215/mpg).toFixed(1));
    set('mpg-cpm','$'+(p/mpg).toFixed(3));
    set('mpg-c100','$'+(100*p/mpg).toFixed(2));
  }
  ['mpg-miles','mpg-gal','mpg-price'].forEach(function(i){document.getElementById(i).addEventListener('input',run);});
  run();
})();
</script>`;
  }
  if (kind === 'ev-cost') {
    return `<section class="calc" id="calculator" aria-labelledby="calculator-h">
  <h2 id="calculator-h">EV charging cost calculator</h2>
  <p class="calc-help">Use your car's kWh/100 mi rating from fueleconomy.gov and the price per kWh on your power bill. Set the share of fast charging if you use public DC chargers.</p>
  <div class="calc-grid">
    ${calcField('ev-miles', 'Miles per month', 1000, '10', 'mi')}
    ${calcField('ev-eff', 'Car efficiency', 30, '0.5', 'kWh/100 mi')}
    ${calcField('ev-home', 'Home electricity', 17.3, '0.1', '¢/kWh')}
    ${calcField('ev-dc', 'Fast-charger price', 0.48, '0.01', '$/kWh')}
    ${calcField('ev-share', 'Share fast-charged', 0, '5', '%')}
    ${calcField('ev-mpg', 'Gas car to compare', 30, '1', 'MPG')}
    ${calcField('ev-gas', 'Gas price', 3.10, '0.01', '$/gal')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${calcOut('ev-month', 'charging cost per month')}
    ${calcOut('ev-c100', 'cost per 100 miles')}
    ${calcOut('ev-full', 'per kWh you pay on average')}
    ${calcOut('ev-gasm', 'gas cost for the same miles')}
  </div>
  <p class="calc-note">Defaults: 17.3¢/kWh is the 2025 US average residential price (EIA); $3.10 is the 2025 average for regular gasoline (EIA); $0.48/kWh is a reported Electrify America non-member rate (prices vary by station). 30 kWh/100 mi is an example; enter your car's rating.</p>
</section>
<script>
(function(){
  var ids=['ev-miles','ev-eff','ev-home','ev-dc','ev-share','ev-mpg','ev-gas'];
  function v(id){var n=parseFloat(document.getElementById(id).value);return isFinite(n)?n:0;}
  function set(id,t){document.getElementById(id).textContent=t;}
  function money(n){return '$'+(n>=100?n.toFixed(0):n.toFixed(2));}
  function run(){
    var mi=v('ev-miles'),eff=v('ev-eff'),home=v('ev-home')/100,dc=v('ev-dc'),sh=Math.min(Math.max(v('ev-share'),0),100)/100,mpg=v('ev-mpg'),gas=v('ev-gas');
    var kwh=mi*eff/100,price=home*(1-sh)+dc*sh,cost=kwh*price;
    set('ev-month',money(cost));
    set('ev-c100',eff>0?money(eff*price):'-');
    set('ev-full','$'+price.toFixed(3));
    set('ev-gasm',mpg>0?money(mi/mpg*gas):'-');
  }
  ids.forEach(function(i){document.getElementById(i).addEventListener('input',run);});
  run();
})();
</script>`;
  }
  throw new Error('Unknown calculator: ' + kind);
}

function renderRail(list, isBest) {
  const shown = list.slice(0, 7);
  const items = shown.map((p, i) => `
    <li class="rail-row"><span class="rail-rank">${i + 1}</span>
      ${pimg(p, 64)}
      <div class="rail-body">
        <a class="rail-name" href="${amzUrl(p)}" ${AMZ_REL}>${p.short || p.name}</a>
        <span class="rail-meta"><span class="rail-score"><b>${fmtScore(p.score)}</b>/10 our score</span><a class="rail-go" href="${amzUrl(p)}" ${AMZ_REL}>Check it</a></span>
      </div>
    </li>`).join('');
  return `<aside class="rail-col" aria-label="${isBest ? 'Our top picks' : 'Products in this guide'}">
  <div class="rail">
    <p class="rail-title">${isBest ? 'Our top picks' : 'Products in this guide'}</p>
    <ol class="rail-list">${items}
    </ol>
    <a class="rail-more" href="#picks">See all ${list.length} picks</a>
  </div>
</aside>`;
}

function renderInfographic(ig, art, articleUrl) {
  const abs = `${SITE.url}${ig.src}`;
  const embed = `<a href="${SITE.url}${articleUrl}"><img src="${abs}" alt="${escAttr(ig.alt)}" width="${ig.width}" height="${ig.height}" style="max-width:100%;height:auto"></a><br>Infographic by <a href="${SITE.url}/">${SITE.name}</a>`;
  return `<figure class="infographic" id="infographic">
  <img src="${ig.src}" alt="${escAttr(ig.alt)}" width="${ig.width}" height="${ig.height}" loading="lazy" decoding="async">
  <figcaption>${ig.caption || ''} Free to share with a link back to ${SITE.name}.
    <details class="embed"><summary>Embed this infographic</summary><textarea readonly rows="4" onclick="this.select()">${escAttr(embed)}</textarea></details>
  </figcaption>
</figure>`;
}

// -------------------------------------------------------------
// PAGE GENERATORS
// -------------------------------------------------------------

const allUrls = [];

// 1. Generate Articles (seniorlearningnetwork roundup layout + Koray topical links)
const articlesDir = path.join(ROOT, 'src', 'content', 'articles');
ensureDir(articlesDir);
const articleFiles = fs.readdirSync(articlesDir).filter(f => f.endsWith('.json'));

const allArticles = articleFiles.map(f => {
  const content = JSON.parse(fs.readFileSync(path.join(articlesDir, f), 'utf8'));
  return content;
});

// Scheduling Engine: only articles whose datePublished has passed are built.
// The hourly GitHub Action (.github/workflows/scheduled-publish.yml) rebuilds and pushes
// when a new article becomes due. Set BUILD_ALL=true to preview every article locally.
const now = new Date();
const buildAll = process.env.BUILD_ALL === 'true';

const articles = allArticles.filter(art => {
  if (buildAll) return true;
  if (!art.datePublished) return true;
  return new Date(art.datePublished) <= now;
});
const LIVE = new Set(articles.map(a => a.slug));
const BY_SLUG = {};
articles.forEach(a => { BY_SLUG[a.slug] = a; });

console.log(`
========================================`);
console.log(`🕒 SCHEDULER ENGINE: Total Articles: ${allArticles.length} | Live Published: ${articles.length} | Scheduled Future: ${allArticles.length - articles.length}`);
console.log(`========================================
`);

// Sort newest first
articles.sort((a, b) => new Date(b.datePublished) - new Date(a.datePublished));

function renderTopicLinks(art, cat) {
  const c = CLUSTER_OF[art.slug];
  if (!c) return '';
  const items = [];
  if (c.lead !== art.slug && LIVE.has(c.lead)) {
    items.push(`<li class="topic-lead"><span class="topic-tag">Start here</span><a href="/${c.lead}/">${BY_SLUG[c.lead].title}</a></li>`);
  }
  const sibs = c.support.filter(s => s !== art.slug && LIVE.has(s)).slice(0, 6);
  sibs.forEach(s => items.push(`<li><a href="/${s}/">${BY_SLUG[s].title}</a></li>`));
  if (!items.length) return '';
  return `<section class="topic-links" aria-labelledby="more-in-topic">
  <h2 id="more-in-topic">More in ${c.name}</h2>
  <ul>${items.join('')}</ul>
  <p class="topic-hub">Part of our <a href="/${cat.slug}/">${cat.name} guides</a>.</p>
</section>`;
}

articles.forEach(art => {
  const articleUrl = `/${art.slug}/`;
  allUrls.push({ url: articleUrl, lastmod: art.dateModified || art.datePublished });

  const cat = SITE.categories.find(c => c.slug === art.categorySlug) || { name: 'Guides', slug: 'guides' };
  const isBest = art.type === 'best';
  const plist = productList(art);
  const state = { glance: false, boxes: 0 };

  const bust = html => (html || '').replace(/src="(\/assets\/images\/[^"?]+)(?:\?[^"]*)?"/g, 'src="$1?v=3.0"');
  const applyMarkers = html => html.replace(/\{\{link:([a-z0-9-]+)(?:\|([^}]+))?\}\}/g, (m, key, text) => {
    const p = plist.find(x => x.key === key) || (PRODUCTS.items[key] && Object.assign({ key }, PRODUCTS.items[key]));
    if (!p) throw new Error(`Link marker {{link:${key}}} in ${art.slug} has no product`);
    return `<a class="amz" href="${amzUrl(p)}" ${AMZ_REL}><b>${text || p.name}</b></a>`;
  }).replace(/(?:<p>\s*)?\{\{(picks|pick|product):?([a-z0-9-]*)\}\}(?:\s*<\/p>)?/g, (m, kind, key) => {
    if (kind === 'picks') { state.glance = true; return renderGlance(plist, 'Our picks at a glance'); }
    const idx = plist.findIndex(p => p.key === key);
    if (idx < 0) throw new Error(`Marker {{${kind}:${key}}} in ${art.slug} is not in its products list`);
    state.boxes++;
    return kind === 'pick' ? renderPick(plist[idx], idx + 1) : renderPbox(plist[idx]);
  });

  const headings = [];
  const sectionBlocks = (art.sections || []).map(sec => {
    const slugId = sec.heading.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    headings.push({ id: slugId, title: sec.heading.replace(/<[^>]+>/g, '') });
    return `<h2 id="${slugId}">${sec.heading}</h2>\n${applyMarkers(bust(sec.content))}\n`;
  });

  // Info articles without markers: product boxes after the 2nd and 4th sections.
  if (state.boxes === 0 && !isBest) {
    if (sectionBlocks.length > 1 && plist[1]) sectionBlocks[1] += renderPbox(plist[1]);
    if (sectionBlocks.length > 3 && plist[2]) sectionBlocks[3] += renderPbox(plist[2]);
  }
  // Tool pages: the tool sits inside the content, after `calculatorAfter` sections (default 1),
  // so readers get the answer and context first and the guide continues below the tool.
  const calcTitle = art.calculator ? ((art.calculatorOptions && art.calculatorOptions.title) || CALC_TITLES[art.calculator]) : '';
  if (art.calculator) {
    const after = Math.min(Math.max(Number.isInteger(art.calculatorAfter) ? art.calculatorAfter : 1, 0), sectionBlocks.length);
    sectionBlocks.splice(after, 0, renderCalculator(art.calculator, art.calculatorOptions || {}));
    headings.splice(after, 0, { id: 'calculator', title: calcTitle });
  }
  const sectionsHtml = sectionBlocks.join('');

  // Glance block: best pages put {{picks}} in the intro; info pages get a short
  // "Gear for this job" glance after the takeaways.
  const glanceHtml = state.glance ? '' : renderGlance(plist.slice(0, isBest ? plist.length : 3), isBest ? 'Our picks at a glance' : 'Gear that helps with this');
  if (!state.glance) headings.unshift({ id: 'picks', title: isBest ? 'Our picks at a glance' : 'Gear that helps with this' });

  // FAQs
  let faqHtml = '';
  if (art.faqs && art.faqs.length > 0) {
    const faqId = 'frequently-asked-questions';
    headings.push({ id: faqId, title: 'Frequently Asked Questions' });
    const faqItems = art.faqs.map(f => `
      <div class="faq-item">
        <h3>${f.question}</h3>
        <p>${f.answer}</p>
      </div>`).join('');
    faqHtml = `<h2 id="${faqId}">Frequently Asked Questions</h2>\n${faqItems}`;
  }

  const infographicHtml = art.infographic ? renderInfographic(art.infographic, art, articleUrl) : '';
  const topicHtml = renderTopicLinks(art, cat);
  const sourcesHtml = (art.sources && art.sources.length)
    ? `<section class="sources" aria-labelledby="sources-h"><h2 id="sources-h">Sources</h2><ol>${art.sources.map(s => `<li>${s.url ? `<a href="${s.url}" rel="nofollow noopener" target="_blank">${s.name}</a>` : s.name}${s.note ? ` (${s.note})` : ''}</li>`).join('')}</ol></section>`
    : '';

  const tocItems = headings.map(h => `<li><a href="#${h.id}">${h.title}</a></li>`).join('');

  const formattedDate = new Date(art.dateModified || art.datePublished).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const html = `<!doctype html>
<html lang="${SITE.language}">
<head>
${renderHead({
  title: art.title,
  description: art.description,
  path: articleUrl,
  isArticle: true,
  categoryName: cat.name,
  categorySlug: cat.slug,
  datePublished: art.datePublished,
  dateModified: art.dateModified,
  faqs: art.faqs,
  image: art.infographic ? art.infographic.src : art.featuredImage
})}
</head>
<body class="is-post">

<a class="skip" href="#main">Skip to content</a>
${renderHeader(articleUrl)}

<main id="main" class="wrap">
  <nav class="crumbs sr-only" aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Home</a></li>
      <li><a href="/${cat.slug}/">${cat.name}</a></li>
      <li aria-current="page">${art.title}</li>
    </ol>
  </nav>

  <div class="layout has-toc">
    <!-- 1. LEFT STICKY COLUMN: Table of Contents & Amazon Earning Box -->
    <aside class="toc-col">
      <div class="toc-stick">
        <nav class="toc-side" aria-label="On this page">
          <p class="toc-title">On this page</p>
          <ol>
            ${tocItems}
          </ol>
        </nav>
        <aside class="toc-earn" aria-label="Earning information">
          <p class="toc-earn-title">Earning information</p>
          <p>As an Amazon Associate, we earn from qualifying purchases, at no extra cost to you.</p>
        </aside>
      </div>
    </aside>

    <!-- 2. CENTER MAIN COLUMN: Article Header & Prose -->
    <div>
      <article class="article">
        <span class="kicker">${isBest ? 'Best picks' : cat.name}</span>
        <h1>${art.title}</h1>
        <p class="meta">Updated on <time datetime="${art.dateModified || art.datePublished}">${formattedDate}</time> · By <a href="/about-us/">${art.author || SITE.author.name}</a>${isBest ? '' : ` · <span>${art.readTime || '8 min read'}</span>`}</p>
        <p class="disclosure-inline">As an Amazon Associate, we earn from qualifying purchases, at no extra cost to you.</p>

        <div class="prose">
          ${art.intro ? applyMarkers(bust(art.intro)) : ''}
          ${art.directAnswer ? `
          <div class="answer">
            <div class="answer-label">
              <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="frame" d="M12 6h8M16 3v3M10 9h12l-1.5 3h-9z"/><rect class="frame" x="10" y="12" width="12" height="13" rx="3"/><ellipse class="glow" cx="16" cy="18.5" rx="3" ry="4"/><path class="frame" d="M9 28h14"/></svg>
              Direct Answer
            </div>
            <p class="answer-text">${art.directAnswer}</p>
            ${isBest ? '' : renderAnswerPick(plist[0])}
          </div>` : ''}
          ${art.calculator ? `<p class="calc-jump"><a href="#calculator">Jump to the ${escAttr(/^[A-Z][a-z]/.test(calcTitle) ? calcTitle.charAt(0).toLowerCase() + calcTitle.slice(1) : calcTitle)}</a></p>` : ''}

          <!-- Mobile Inline Accordion TOC -->
          <details class="toc toc-inline">
            <summary>On this page <span class="count">(${headings.length} sections)</span></summary>
            <ol>
              ${tocItems}
            </ol>
          </details>

          ${art.keyTakeaways && art.keyTakeaways.length > 0 ? `
          <div class="takeaways-box">
            <h2>Key takeaways</h2>
            <ul>
              ${art.keyTakeaways.map(t => `<li>${t}</li>`).join('')}
            </ul>
          </div>` : ''}

          ${glanceHtml}
          ${sectionsHtml}
          ${infographicHtml}
          ${faqHtml}
          ${topicHtml}
          ${sourcesHtml}
        </div>
      </article>
    </div>

    <!-- 3. RIGHT STICKY COLUMN: Our top picks -->
    ${renderRail(plist, isBest)}
  </div>
</main>

<script>
document.addEventListener('DOMContentLoaded', function() {
  const batterySelect = document.getElementById('calc-battery');
  const chargerSelect = document.getElementById('calc-charger');
  const windowSelect = document.getElementById('calc-window');
  const resTime = document.getElementById('res-time');
  const resSpeed = document.getElementById('res-speed');
  const resEff = document.getElementById('res-eff');
  const resCost = document.getElementById('res-cost');

  function updateCalc() {
    if (!batterySelect || !chargerSelect || !windowSelect) return;
    const battery = parseFloat(batterySelect.value);
    const kw = parseFloat(chargerSelect.value);
    const windowFactor = parseFloat(windowSelect.value);
    const kwhNeeded = battery * windowFactor;

    // Efficiency: Level 1 (1.4 kW) is 76%, Level 2 is 89-91%
    let efficiency = kw <= 1.5 ? 0.76 : (kw < 7 ? 0.86 : 0.895);
    const totalKwhFromWall = kwhNeeded / efficiency;
    const hours = (totalKwhFromWall / kw);
    const milesPerHour = (kw * efficiency) * 3.4;
    const cost = totalKwhFromWall * 0.16;

    if (resTime) resTime.textContent = hours.toFixed(1) + ' Hours';
    if (resSpeed) resSpeed.textContent = milesPerHour.toFixed(1) + ' Miles/Hr';
    if (resEff) resEff.textContent = (efficiency * 100).toFixed(1) + '%';
    if (resCost) resCost.textContent = '$' + cost.toFixed(2);
  }

  [batterySelect, chargerSelect, windowSelect].forEach(function(el) {
    if (el) el.addEventListener('change', updateCalc);
  });
  updateCalc();
});
</script>

${renderFooter()}
</body>
</html>`;

  const pageDir = path.join(DIST, art.slug);
  ensureDir(pageDir);
  fs.writeFileSync(path.join(pageDir, 'index.html'), html);
});

// 2. Generate Institutional Pages (About, Contact, Privacy, Terms)
const pagesDir = path.join(ROOT, 'src', 'content', 'pages');
if (fs.existsSync(pagesDir)) {
  const pageFiles = fs.readdirSync(pagesDir).filter(f => f.endsWith('.json'));
  pageFiles.forEach(f => {
    const pageData = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'));
    const pageUrl = `/${pageData.slug}/`;
    allUrls.push({ url: pageUrl, lastmod: new Date().toISOString().split('T')[0] });

    const html = `<!doctype html>
<html lang="${SITE.language}">
<head>
${renderHead({
  title: pageData.title,
  description: pageData.description,
  path: pageUrl
})}
</head>
<body class="is-post">

<a class="skip" href="#main">Skip to content</a>
${renderHeader(pageUrl)}

<main id="main" class="wrap">
  <div class="layout">
    <div>
      <article class="article">
        <span class="kicker">Institutional</span>
        <h1>${pageData.title}</h1>
        <div class="prose" style="margin-top:2rem;">
          ${pageData.contentHtml}
        </div>
      </article>
    </div>
  </div>
</main>

${renderFooter()}
</body>
</html>`;

    const targetDir = path.join(DIST, pageData.slug);
    ensureDir(targetDir);
    fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  });
}

// 2b. Calculators hub: every live article that carries a "calculator" tool, newest first.
{
  const tools = articles.filter(a => a.calculator);
  if (tools.length) {
    const hubUrl = '/calculators/';
    allUrls.push({ url: hubUrl, lastmod: new Date().toISOString().split('T')[0] });
    const items = tools.map(a => `
      <li class="tool-item"><a href="/${a.slug}/"><span class="tool-name">${(a.calculatorOptions && a.calculatorOptions.title) || CALC_TITLES[a.calculator] || a.title}</span><span class="tool-desc">${a.description}</span></a></li>`).join('');
    const hubHtml = `<!doctype html>
<html lang="${SITE.language}">
<head>
${renderHead({
  title: 'Free Fuel Economy and EV Calculators',
  description: `Free calculators for drivers: trip gas cost, MPG, fuel economy unit converters, EV charging time and cost, and tire pressure. Each tool shows its formula and sources.`,
  path: hubUrl
})}
</head>
<body class="is-post">

<a class="skip" href="#main">Skip to content</a>
${renderHeader(hubUrl)}

<main id="main" class="wrap">
  <div class="layout">
    <div>
      <article class="article">
        <span class="kicker">Calculators</span>
        <h1>Free Fuel Economy and EV Calculators</h1>
        <div class="prose" style="margin-top:1.5rem;">
          <p>Each calculator runs in your browser, needs no sign-up, and shows the formula and the sources behind its default numbers. Pick a tool:</p>
          <ul class="tool-list">${items}
          </ul>
        </div>
      </article>
    </div>
  </div>
</main>

${renderFooter()}
</body>
</html>`;
    const hubDir = path.join(DIST, 'calculators');
    ensureDir(hubDir);
    fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml);
  }
}

// 3. Generate Category Hubs (pillar pages). Each hub lists its topic clusters from
// src/content/topical-map.json: the cluster lead first ("Start here"), then its
// supporting guides. Only published articles are listed.
function hubCard(a, cat, isLead) {
  return `
          <li>
            <article class="card${isLead ? ' card-lead' : ''}">
              <div class="card-body">
                <span class="tag">${isLead ? 'Start here' : cat.name}</span>
                <h3><a href="/${a.slug}/">${a.title}</a></h3>
                <p>${a.description}</p>
                <time datetime="${a.datePublished}">${new Date(a.datePublished).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time>
              </div>
            </article>
          </li>`;
}

SITE.categories.forEach(cat => {
  const catUrl = `/${cat.slug}/`;
  allUrls.push({ url: catUrl, lastmod: new Date().toISOString().split('T')[0] });

  const catArticles = articles.filter(a => a.categorySlug === cat.slug);
  const clusters = TMAP.clusters.filter(c => c.pillar === cat.slug);
  const listed = new Set();

  const clusterSections = clusters.map(c => {
    const slugs = [c.lead, ...c.support].filter(s => LIVE.has(s));
    if (!slugs.length) return '';
    slugs.forEach(s => listed.add(s));
    const cards = slugs.map(s => hubCard(BY_SLUG[s], cat, s === c.lead)).join('');
    return `
  <section class="hub-cluster" id="${c.id}" aria-labelledby="${c.id}-h">
    <h2 class="section-title" id="${c.id}-h">${c.name} <span class="hub-count">(${slugs.length})</span></h2>
    <ul class="cards">${cards}
    </ul>
  </section>`;
  }).join('');

  // Articles of this category that sit in another pillar's cluster still show here.
  const others = catArticles.filter(a => !listed.has(a.slug));
  const otherSection = others.length ? `
  <section class="hub-cluster" aria-labelledby="more-${cat.slug}">
    <h2 class="section-title" id="more-${cat.slug}">More ${cat.name} guides (${others.length})</h2>
    <ul class="cards">${others.map(a => hubCard(a, cat, false)).join('')}
    </ul>
  </section>` : '';

  const clusterNav = clusters.filter(c => [c.lead, ...c.support].some(s => LIVE.has(s)))
    .map(c => `<a class="chip" href="#${c.id}">${c.name}</a>`).join('');

  const body = (clusterSections || otherSection)
    ? `${clusterNav ? `<nav class="chips hub-nav" aria-label="Topics in ${cat.name}">${clusterNav}</nav>` : ''}${clusterSections}${otherSection}`
    : '<p style="color:var(--muted);padding:2rem 0;">Comprehensive technical guides for this cluster are currently being published. Check back shortly.</p>';

  const html = `<!doctype html>
<html lang="${SITE.language}">
<head>
${renderHead({
  title: `${cat.name} Guides & Optimization`,
  description: cat.description,
  path: catUrl
})}
</head>
<body>

<a class="skip" href="#main">Skip to content</a>
${renderHeader(catUrl)}

<main id="main" class="wrap">
  <section class="hero">
    <span class="kicker">${SITE.name} Category Hub</span>
    <h1>${cat.name}</h1>
    <p class="lead">${cat.description}</p>
  </section>
${body}
</main>

${renderFooter()}
</body>
</html>`;

  const catDir = path.join(DIST, cat.slug);
  ensureDir(catDir);
  fs.writeFileSync(path.join(catDir, 'index.html'), html);
});

// -------------------------------------------------------------
// PAGINATION COMPONENT & ARTICLE CARDS RENDERER
// -------------------------------------------------------------

function renderPagination(currentPage, totalPages, basePath = '') {
  if (totalPages <= 1) return '';

  const getPageUrl = (page) => {
    if (page === 1) return basePath ? `${basePath}/#guides` : '/#guides';
    return basePath ? `${basePath}/page/${page}/#guides` : `/page/${page}/#guides`;
  };

  const prevUrl = currentPage > 1 ? getPageUrl(currentPage - 1) : null;
  const nextUrl = currentPage < totalPages ? getPageUrl(currentPage + 1) : null;

  let pageNumbersHtml = '';
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      pageNumbersHtml += `<li class="pagination-item"><span class="pagination-link active" aria-current="page">${i}</span></li>`;
    } else {
      pageNumbersHtml += `<li class="pagination-item"><a href="${getPageUrl(i)}" class="pagination-link">${i}</a></li>`;
    }
  }

  const prevBtn = prevUrl
    ? `<a href="${prevUrl}" class="pagination-btn pagination-prev" aria-label="Previous page">&larr; Prev</a>`
    : `<span class="pagination-btn pagination-prev disabled" aria-disabled="true">&larr; Prev</span>`;

  const nextBtn = nextUrl
    ? `<a href="${nextUrl}" class="pagination-btn pagination-next" aria-label="Next page">Next &rarr;</a>`
    : `<span class="pagination-btn pagination-next disabled" aria-disabled="true">Next &rarr;</span>`;

  return `
  <nav class="pagination-nav" aria-label="Guides pagination">
    <div class="pagination">
      ${prevBtn}
      <ul class="pagination-list">
        ${pageNumbersHtml}
      </ul>
      ${nextBtn}
    </div>
  </nav>
  `;
}

function renderArticlesCards(items) {
  return items.map(a => {
    const cat = SITE.categories.find(c => c.slug === a.categorySlug) || { name: 'Guides' };
    return `
      <li>
        <article class="card">
          <div class="card-body">
            <span class="tag">${cat.name}</span>
            <h3><a href="/${a.slug}/">${a.title}</a></h3>
            <p>${a.description}</p>
            <time datetime="${a.datePublished}">Updated ${new Date(a.dateModified || a.datePublished).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time>
          </div>
        </article>
      </li>
    `;
  }).join('');
}

// 4. Generate Paginated Homepage (9 Posts Per Page)
const POSTS_PER_PAGE = 9;
const totalHomePages = Math.ceil(articles.length / POSTS_PER_PAGE);

const homeCatCards = SITE.categories.map(c => {
  const count = articles.filter(a => a.categorySlug === c.slug).length;
  return `
    <a href="/${c.slug}/" class="cat-card">
      <div class="cat-card__icon">${c.icon}</div>
      <div class="cat-card__title">${c.name}</div>
      <div class="cat-card__desc">${c.description}</div>
      <div style="margin-top:auto;padding-top:1rem;font-size:0.85rem;font-weight:700;color:var(--primary);">
        Explore ${count} Guides &rarr;
      </div>
    </a>
  `;
}).join('');

// Homepage hero slider. Each slide points at a live article; its title and text
// come from that article's JSON so the slider can never link to a missing page.
// If a slug is not live, the newest live article in the same category is used.
const HERO_SLIDES = [
  { slug: 'how-much-does-cold-weather-reduce-ev-range', category: 'ev-charging-and-range',
    img: 'slide-1-ev-charging.webp', alt: 'Electric vehicle charging at modern rapid station',
    badge: '⚡ EV Charging & Range', btn: 'Read the EV range guide' },
  { slug: 'most-fuel-efficient-highway-speed', category: 'fuel-economy-and-hypermiling',
    img: 'slide-2-aerodynamic-hypermiling.webp', alt: 'Aerodynamic hybrid vehicle cruising along coastal highway',
    badge: '🌱 Fuel Economy & Hypermiling', btn: 'Read the highway speed guide' },
  { slug: 'signs-hybrid-battery-is-dying', category: 'hybrid-powertrains',
    img: 'slide-3-hybrid-telemetry.webp', alt: 'Driver cockpit view showing hybrid regenerative telemetry',
    badge: '🔋 Hybrid Powertrains', btn: 'Read the hybrid battery guide' },
];
const heroSlides = HERO_SLIDES.map(s => {
  const art = BY_SLUG[s.slug] || articles.find(a => a.categorySlug === s.category);
  if (!art) { console.warn(`⚠️ Hero slide skipped: no live article for ${s.slug}`); return null; }
  if (art.slug !== s.slug) console.warn(`⚠️ Hero slide ${s.slug} is not live; using ${art.slug}`);
  return { ...s, art };
}).filter(Boolean);
const heroSliderHtml = heroSlides.length === 0 ? '' : `
  <section class="hero-slider" aria-label="Featured Efficiency Highlights">
    <div class="slider-track">
${heroSlides.map((s, i) => `      <div class="slide${i === 0 ? ' active' : ''}">
        <img src="/assets/images/${s.img}?v=3.0" alt="${escAttr(s.alt)}" class="slide-img" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
        <div class="slide-overlay">
          <div class="slide-content">
            <span class="slide-badge">${s.badge}</span>
            <h2 class="slide-title">${escAttr(s.art.title).replace(/ ([^ ]+)$/, '&nbsp;$1')}</h2>
            <p class="slide-desc">${escAttr(s.art.description)}</p>
            <a href="/${s.art.slug}/" class="slide-btn">${s.btn} &rarr;</a>
          </div>
        </div>
      </div>`).join('\n')}
    </div>
    <button class="slider-arrow prev" aria-label="Previous slide" onclick="moveSlide(-1)">&#10094;</button>
    <button class="slider-arrow next" aria-label="Next slide" onclick="moveSlide(1)">&#10095;</button>
    <div class="slider-dots">
${heroSlides.map((s, i) => `      <button class="dot${i === 0 ? ' active' : ''}" onclick="setSlide(${i})" aria-label="Go to Slide ${i + 1}"></button>`).join('\n')}
    </div>
  </section>`;

for (let pageNum = 1; pageNum <= totalHomePages; pageNum++) {
  const isFirstPage = pageNum === 1;
  const pageArticles = articles.slice((pageNum - 1) * POSTS_PER_PAGE, pageNum * POSTS_PER_PAGE);
  const pageCards = renderArticlesCards(pageArticles);
  const paginationHtml = renderPagination(pageNum, totalHomePages, '');

  const pagePath = isFirstPage ? '/' : `/page/${pageNum}/`;
  const canonicalUrl = isFirstPage ? `${SITE.url}/` : `${SITE.url}/page/${pageNum}/`;
  const prevUrl = pageNum > 1 ? (pageNum === 2 ? `${SITE.url}/` : `${SITE.url}/page/${pageNum - 1}/`) : null;
  const nextUrl = pageNum < totalHomePages ? `${SITE.url}/page/${pageNum + 1}/` : null;

  const titleOverride = isFirstPage ? null : `${SITE.name} | Page ${pageNum} | ${SITE.tagline}`;
  const descOverride = isFirstPage ? SITE.description : `Page ${pageNum} of practical eco-driving, EV range optimization, and fuel-saving guides from Get Eco Driver.`;
  const sectionTitle = isFirstPage ? 'Latest Efficiency & Range Guides' : `Latest Efficiency & Range Guides (Page ${pageNum} of ${totalHomePages})`;

  const homeHtml = `<!doctype html>
<html lang="${SITE.language}">
<head>
${renderHead({
  isHome: isFirstPage,
  path: pagePath,
  canonical: canonicalUrl,
  titleOverride: titleOverride,
  description: descOverride,
  prevUrl: prevUrl,
  nextUrl: nextUrl
})}
</head>
<body>

<a class="skip" href="#main">Skip to content</a>
${renderHeader(pagePath)}

<main id="main" class="wrap">
  <!-- Hero Featured Slider (built from HERO_SLIDES) -->${heroSliderHtml}

  <!-- Custom Core Categories Grid -->
  <section style="margin: 2rem 0;">
    <h2 style="text-align:center;margin-bottom:1.5rem;font-family:var(--font-head);font-size:1.8rem;">Core Efficiency Knowledge Hubs</h2>
    <div class="grid-cards">
      ${homeCatCards}
    </div>
  </section>

  <!-- Latest Guides Full-Width 3-Column Grid -->
  <section id="guides" style="margin-top:3.5rem;">
    <h2 class="section-title" style="margin-bottom:1.5rem;">${sectionTitle}</h2>
    <ul class="cards">
      ${pageCards}
    </ul>
    ${paginationHtml}
  </section>
</main>

<script>
(function() {
  let current = 0;
  const slides = document.querySelectorAll('.hero-slider .slide');
  const dots = document.querySelectorAll('.hero-slider .dot');
  const total = slides.length;
  let timer = null;

  function showSlide(index) {
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      if (dots[i]) dots[i].classList.toggle('active', i === index);
    });
    current = index;
  }

  window.moveSlide = function(step) {
    let next = (current + step + total) % total;
    showSlide(next);
    resetTimer();
  };

  window.setSlide = function(index) {
    showSlide(index);
    resetTimer();
  };

  function startTimer() {
    timer = setInterval(() => {
      showSlide((current + 1) % total);
    }, 5000);
  }

  function resetTimer() {
    clearInterval(timer);
    startTimer();
  }

  const sliderEl = document.querySelector('.hero-slider');
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', () => clearInterval(timer));
    sliderEl.addEventListener('mouseleave', () => startTimer());
  }

  startTimer();
})();
</script>

${renderFooter()}
</body>
</html>`;

  if (isFirstPage) {
    allUrls.unshift({ url: '/', lastmod: new Date().toISOString().split('T')[0] });
    fs.writeFileSync(path.join(DIST, 'index.html'), homeHtml);
    const page1Dir = path.join(DIST, 'page', '1');
    ensureDir(page1Dir);
    fs.writeFileSync(path.join(page1Dir, 'index.html'), homeHtml);
  } else {
    allUrls.push({ url: `/page/${pageNum}/`, lastmod: new Date().toISOString().split('T')[0] });
    const pageDir = path.join(DIST, 'page', String(pageNum));
    ensureDir(pageDir);
    fs.writeFileSync(path.join(pageDir, 'index.html'), homeHtml);
  }
}

// 5. Generate Sitemaps & Robots.txt
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url><loc>${SITE.url}${u.url}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml);

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt);

// 6. Generate 404 Page
const notFoundHtml = `<!doctype html>
<html lang="${SITE.language}">
<head>
<meta charset="utf-8">
${AHREFS_ANALYTICS}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page Not Found | ${SITE.name}</title>
<meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/assets/css/style.css?v=4.6">
</head>
<body>

<a class="skip" href="#main">Skip to content</a>
${renderHeader('/')}
<main id="main" class="wrap" style="text-align:center;padding:5rem 1rem;">
  <div style="font-size:4rem;margin-bottom:1rem;">🔋 404</div>
  <h1>Page Not Found</h1>
  <p style="color:var(--muted);max-width:500px;margin:1rem auto 2rem;font-size:1.1rem;line-height:1.6;">
    The requested eco-driving guide has been moved or does not exist. Return to our homepage to explore all efficiency topics.
  </p>
  <a href="/" class="btn" style="display:inline-flex;">Return to Homepage</a>
</main>
${renderFooter()}
</body>
</html>`;

fs.writeFileSync(path.join(DIST, '404.html'), notFoundHtml);

console.log(`\n========================================`);
console.log(`✅ BUILD COMPLETE: getecodriver.com`);
console.log(`Total URLs Generated: ${allUrls.length}`);
console.log(`Output Directory: ${DIST}`);
console.log(`========================================\n`);
