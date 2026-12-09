"""Quality gate for getecodriver articles (src/content/articles/<slug>.json).

Usage (from the repo root):
  python -I tools/check_articles.py <slug> [<slug> ...]
  python -I tools/check_articles.py --scheduled      # every article not live yet
  python -I tools/check_articles.py --all

Exit code 1 if any ERROR. WARN lines are advice. The standard itself is in CONTENT-STANDARD.md.
"""
import glob, json, os, re, subprocess, sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'src', 'content', 'articles')
IMG = os.path.join(ROOT, 'assets', 'images')

REQUIRED = ['slug', 'title', 'categorySlug', 'categoryName', 'type', 'description', 'datePublished',
            'dateModified', 'readTime', 'products', 'intro', 'directAnswer', 'keyTakeaways', 'sections',
            'infographic', 'faqs', 'sources']
FORBIDDEN = ['author', 'authorCredentials', 'featuredImage']
NOW = datetime.now(timezone.utc).isoformat()
STATIC_PATHS = {'', 'about-us', 'contact', 'privacy-policy', 'terms-of-service', 'ev-charging-and-range',
                'fuel-economy-and-hypermiling', 'hybrid-powertrains', 'eco-maintenance-and-gear', 'calculators'}
BUILTIN_CALCS = {'mpg', 'ev-cost'}
CALC_DIR = os.path.join(ROOT, 'src', 'calculators')


def check_calculator(kind, opts=None):
    """Render a calculator module with node and return a list of problems (empty = fine)."""
    if kind in BUILTIN_CALCS:
        return []
    mod = os.path.join(CALC_DIR, kind + '.js')
    if not os.path.exists(mod):
        return [f'calculator "{kind}" has no module at src/calculators/{kind}.js']
    js = (
        "const m=require(process.argv[1]);"
        "const esc=s=>String(s).replace(/&/g,'&amp;').replace(/\"/g,'&quot;').replace(/</g,'&lt;');"
        "const h={calcField:(id,l,v,s,u)=>`<input id=\"${id}\">`,calcOut:(id,l)=>`<span id=\"${id}\"></span>`,"
        "calcSelect:(id,l,o)=>`<select id=\"${id}\"></select>`,calcSection:(t,a,i,n)=>`<section class=\"calc\" id=\"calculator\"><h2>${t}</h2>${i}</section>`,escAttr:esc};"
        "if(!m.title)throw new Error('missing title');const out=m.render(h,JSON.parse(process.argv[2]||'{}'));"
        "if(!/id=\"calculator\"/.test(out))throw new Error('no #calculator section');"
        "if(!/<script>/.test(out))throw new Error('no <script>');"
        r"if(/\{\{/.test(out))throw new Error('contains {{ marker');"
        r"const scripts=[...out.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);"
        "for(const sc of scripts){new Function(sc);}"
        "console.log('OK');"
    )
    try:
        r = subprocess.run(['node', '-e', js, mod, json.dumps(opts or {})], capture_output=True, text=True, timeout=30)
    except FileNotFoundError:
        return []
    if r.returncode != 0 or 'OK' not in r.stdout:
        lines = r.stderr.strip().splitlines() or ['unknown error']
        msg = next((l.strip() for l in lines if 'Error' in l), lines[-1])
        return [f'calculator "{kind}" failed to render: {msg}']
    return []
TEMPLATE_PHRASES = ['engineering architecture', 'algorithmic summary', 'zero-fluff', 'telemetry',
                    'diagnostic protocol', 'diagnostic benchmarks', 'quick reference matrix', 'closed-loop stable',
                    'primary system metric', 'parasitic penalty', 'delta isolation', 'technical guide &',
                    'optimal nominal range', 'thermal saturation', 'execution protocol']
FIRST_PERSON_TEST = [r'\bwe tested\b', r'\bour tests?\b', r'\bwe measured\b', r'\bin our testing\b',
                     r'\bi tested\b', r'\bhands-on\b', r'\bwe drove\b', r'\bour test car\b', r'\bwe installed\b']


def load(slug):
    with open(os.path.join(ART, slug + '.json'), encoding='utf-8') as f:
        return json.load(f)


def all_articles():
    out = {}
    for p in glob.glob(os.path.join(ART, '*.json')):
        try:
            with open(p, encoding='utf-8') as f:
                a = json.load(f)
            out[a['slug']] = a
        except Exception:
            out[os.path.basename(p)[:-5]] = None
    return out


def product_keys():
    with open(os.path.join(ROOT, 'src', 'content', 'products.json'), encoding='utf-8') as f:
        keys = set(json.load(f)['items'])
    for p in glob.glob(os.path.join(ROOT, 'research', 'products-new', '*.json')):
        try:
            with open(p, encoding='utf-8') as f:
                keys |= set(json.load(f))
        except Exception as e:
            print(f'ERROR {os.path.basename(p)}: proposal file does not parse ({e})')
    return keys


def head_version(slug):
    try:
        raw = subprocess.run(['git', 'show', f'HEAD:src/content/articles/{slug}.json'], cwd=ROOT,
                             capture_output=True, check=True).stdout
        return json.loads(raw.decode('utf-8'))
    except Exception:
        return None


def img_size(src):
    path = os.path.join(ROOT, src.lstrip('/').split('?')[0].replace('/', os.sep))
    if not os.path.exists(path):
        return None
    from PIL import Image
    with Image.open(path) as im:
        return im.size


def text_of(html):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html or '')).strip()


def words(s):
    return len(text_of(s).split())


def check(slug, arts, pkeys):
    errs, warns = [], []
    E, W = errs.append, warns.append
    try:
        a = load(slug)
    except Exception as e:
        return [f'does not load: {e}'], []
    for k in REQUIRED:
        if not a.get(k):
            E(f'missing or empty "{k}"')
    for k in FORBIDDEN:
        if k in a:
            E(f'remove old field "{k}"')
    if a.get('slug') != slug:
        E('slug field does not match file name')
    if a.get('type') not in ('info', 'best'):
        E('type must be "info" or "best"')
    old = head_version(slug)
    if old:
        for k in ('slug', 'datePublished', 'categorySlug'):
            if old.get(k) != a.get(k):
                E(f'"{k}" changed from {old.get(k)!r}; keep it')
    d = a.get('description', '')
    if not 110 <= len(d) <= 160:
        E(f'description is {len(d)} chars (want 110-160)')
    if len(a.get('title', '')) > 78:
        W(f'title is {len(a["title"])} chars')
    if a.get('dateModified') and a.get('datePublished') and a['dateModified'] < a['datePublished']:
        E('dateModified is before datePublished')
    da = words(a.get('directAnswer', ''))
    if not 30 <= da <= 95:
        E(f'directAnswer is {da} words (want 30-95)')
    kt = a.get('keyTakeaways') or []
    if not 4 <= len(kt) <= 6:
        E(f'{len(kt)} keyTakeaways (want 4-6)')

    secs = a.get('sections') or []
    body = (a.get('intro') or '') + ''.join(s.get('content', '') for s in secs)
    low = text_of(body + ' '.join(s.get('heading', '') for s in secs) + a.get('title', '')).lower()
    for ph in TEMPLATE_PHRASES:
        if ph in low:
            E(f'old template phrase "{ph}"')
    for pat in FIRST_PERSON_TEST:
        if re.search(pat, low):
            E(f'first-person testing claim matches /{pat}/')
    kw = slug.replace('-', ' ')
    if len(kw.split()) >= 6 and low.count(kw) > 2:
        E(f'slug phrase "{kw}" repeated {low.count(kw)} times (keyword stuffing)')

    if a.get('calculator'):
        for msg in check_calculator(a['calculator'], a.get('calculatorOptions')):
            E(msg)

    isbest = a.get('type') == 'best'
    bw = words(re.sub(r'\{\{[^}]+\}\}', ' ', body))
    total = bw + words(a.get('directAnswer', '')) + sum(words(k) for k in kt) + sum(
        words(f.get('question', '')) + words(f.get('answer', '')) for f in (a.get('faqs') or []))
    min_total = 850 if a.get('calculator') else (1100 if isbest else 1150)
    if bw < (600 if a.get('calculator') else 800):
        E(f'body is {bw} words (want 800+)')
    if total < min_total:
        E(f'{total} words in total (want {min_total}+: body, direct answer, takeaways, FAQ)')
    if len(secs) < (4 if isbest else 5):
        E(f'only {len(secs)} sections')
    for s in secs:
        h = text_of(s.get('heading', ''))
        if not isbest and not h.endswith('?'):
            W(f'H2 not a question: "{h}"')
        first = re.search(r'<p>(.*?)</p>', s.get('content', ''), re.S)
        if first and words(first.group(1)) > 90:
            W(f'first paragraph under "{h[:40]}" is {words(first.group(1))} words (BLUF: keep it short)')
    if body.count('<table') < 1:
        E('no table')

    # products and markers
    plist = [(p if isinstance(p, str) else p.get('key')) for p in (a.get('products') or [])]
    for k in plist:
        if k not in pkeys:
            E(f'product "{k}" is not in products.json or research/products-new/*.json')
    if not 3 <= len(plist) <= (10 if isbest else 6):
        E(f'{len(plist)} products (want 3-6 for info, 5-10 for best)')
    for kind, key in re.findall(r'\{\{(pick|product):([a-z0-9-]+)\}\}', body):
        if key not in plist:
            E(f'marker {{{{{kind}:{key}}}}} is not in this article\'s products')
    for key in re.findall(r'\{\{link:([a-z0-9-]+)', body):
        if key not in pkeys:
            E(f'link marker key "{key}" unknown')
    if isbest:
        if '{{picks}}' not in (a.get('intro') or ''):
            E('best page: put {{picks}} in the intro')
        for k in plist:
            if body.count('{{pick:%s}}' % k) != 1:
                E(f'best page: {{{{pick:{k}}}}} must appear exactly once')
    elif '{{product:' not in body:
        W('no {{product:key}} box placed in the body')
    for m in re.findall(r'\{\{(?!picks\}\}|pick:|product:|link:)[^}]*\}\}', body):
        E(f'unknown marker {m}')

    # diagram
    figs = re.findall(r'<figure class="diagram"><img src="([^"]+)" alt="([^"]*)" width="(\d+)" height="(\d+)"', body)
    if len(figs) != 1:
        E(f'{len(figs)} diagram figures (want exactly 1)')
    elif not isbest and len(secs) > 1 and 'class="diagram"' not in secs[1].get('content', ''):
        E('diagram must sit in the 2nd section')
    elif isbest and any('class="diagram"' in secs[i].get('content', '') and '{{pick:' in secs[i].get('content', '')
                        for i in range(len(secs))):
        E('best page: put the diagram in a data section after the picks, not in a pick section')
    for src, alt, w, h in figs:
        sz = img_size(src)
        if not sz:
            E(f'diagram file missing: {src}')
        elif sz != (int(w), int(h)):
            E(f'diagram size {sz} does not match width/height {w}x{h}')
        if len(alt) < 60:
            E('diagram alt text too short (describe the data)')
    if body.count('<figcaption>') < len(figs):
        E('diagram needs a figcaption')

    # infographic
    ig = a.get('infographic') or {}
    if ig:
        sz = img_size(ig.get('src', ''))
        if not sz:
            E(f'infographic file missing: {ig.get("src")}')
        elif sz != (ig.get('width'), ig.get('height')):
            E(f'infographic size {sz} does not match {ig.get("width")}x{ig.get("height")}')
        alt = ig.get('alt', '')
        if not alt.startswith('Infographic:') or len(alt) < 100:
            E('infographic alt must start "Infographic:" and give the key data (100+ chars)')
        if not ig.get('caption'):
            E('infographic caption missing')

    # internal links: target must exist and be live by this article's date (or already live now)
    pub = a.get('datePublished', '')
    for target in re.findall(r'href="/([a-z0-9-]*)/?"', body):
        if target in STATIC_PATHS:
            continue
        t = arts.get(target)
        if not t:
            E(f'internal link to missing page /{target}/')
        elif t.get('datePublished', '') > pub and t.get('datePublished', '') > NOW:
            E(f'internal link to /{target}/ which publishes {t["datePublished"][:16]}, after this article')
    nlinks = len(set(re.findall(r'href="/([a-z0-9-]*)/?"', body)))
    if nlinks < 2:
        E(f'{nlinks} internal links (want 2-6 to live pages)')

    faqs = a.get('faqs') or []
    if len(faqs) < 5:
        E(f'{len(faqs)} FAQs (want 5)')
    for f in faqs:
        n = words(f.get('answer', ''))
        if not 12 <= n <= 90:
            W(f'FAQ answer {n} words: "{f.get("question", "")[:50]}"')
    srcs = a.get('sources') or []
    if sum(1 for s in srcs if str(s.get('url', '')).startswith('http')) < 3:
        E('fewer than 3 sources with a URL')
    return errs, warns


def main(argv):
    arts = all_articles()
    if not argv:
        print(__doc__)
        return 2
    now = datetime.now(timezone.utc).isoformat()
    if argv[0] == '--scheduled':
        slugs = sorted(s for s, a in arts.items() if a and a['datePublished'] > now)
    elif argv[0] == '--all':
        slugs = sorted(arts)
    else:
        slugs = argv
    pkeys = product_keys()
    bad = 0
    for s in slugs:
        errs, warns = check(s, arts, pkeys)
        status = 'FAIL' if errs else 'OK  '
        bad += bool(errs)
        print(f'{status} {s}')
        for e in errs:
            print(f'   ERROR {e}')
        for w in warns:
            print(f'   WARN  {w}')
    print(f'\n{len(slugs) - bad}/{len(slugs)} pass')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
