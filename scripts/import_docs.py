#!/usr/bin/env python3
"""Ubah halaman dokumentasi yang disimpan (HTML) menjadi baris katalog. Pemakaian: python import_docs.py <jenis> <file.html>"""
import re, json, html, sys, urllib.parse

def T(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def cat(s):
    s = str(s).strip().replace('-', ' ').replace('_', ' ')
    return ' '.join('AI' if w.lower() == 'ai' else w[:1].upper() + w[1:] for w in s.split()) or 'Lainnya'
def row(p, c, n, path, params, desc='', method='GET', ph=None, k=None):
    spec = []; phs = {}
    for q in params:
        nm = str(q.get('name', '')).strip()
        if not re.fullmatch(r'[A-Za-z0-9_\-]{1,40}', nm) or nm.lower() in ('apikey', 'credential'): continue
        opts = q.get('options') if isinstance(q.get('options'), list) and q.get('options') else None
        if opts:
            df = str(q.get('default')) if q.get('default') is not None else None
            sp = nm + '=' + '|'.join(re.sub(r'[|,*]', ' ', str(o)) + ('*' if df is not None and str(o) == df else '') for o in opts)
        else:
            sp = nm + ('@' if q.get('type') == 'file' else '')
        spec.append(sp + ('?' if q.get('required') is False else ''))
        v = q.get('example') or q.get('description')
        if isinstance(v, (str, int, float)) and str(v).strip(): phs[nm] = str(v)[:90]
    m = 'POST JSON' if str(method).upper() not in ('GET', 'ALL', '') else 'GET'
    r = [p, c, n, path, ','.join(spec) or '__q', (desc or '')[:160], 0, m, phs]
    if k is not None: r.append(k)
    return r

def anabot(h):
    d = json.loads(re.search(r'<script[^>]*id="__NEXT_DATA__"[^>]*>(.*?)</script>', h, re.S).group(1))
    out = []
    for e in d['props']['pageProps']['endpoints']:
        if not isinstance(e, dict) or not e.get('path'): continue
        ps = [q for q in (e.get('params') or []) if isinstance(q, dict)]
        out.append(row('ana', cat(e.get('category')), e.get('name') or e['path'], e['path'], ps, e.get('description', ''), e.get('method', 'GET')))
    return out

FR = [('Downloader', r'tiktok|youtube|instagram|facebook|twitter|spotify|pinterest|mediafire|drive|download|capcut|soundcloud|threads'),
      ('AI & Chat', r'\bai\b|gpt|bard|gemini|chat|llama|blackbox|deepseek|copilot|claude'),
      ('Maker & Canvas', r'brat|iqc|maker|canvas|ngl|quote|meme|sticker|welcome|card|banner|logo'),
      ('Game', r'game|tebak|quiz|akinator|susun'),
      ('Pencarian', r'search|cari|google|lirik|wiki'),
      ('Info & Utilitas', r'jadwal|cuaca|gempa|kurs|news|berita|kode|cek|resi'),
      ('Random', r'random|waifu|neko|anime|cosplay'),
      ('Tools', r'convert|ocr|qr|ssweb|shortlink|upscale|remini|removebg|translate|tts')]
def faacat(name, path):
    t = (name + ' ' + path).lower()
    for k, r in FR:
        if re.search(r, t): return k
    return 'Lainnya'

def faa(h):
    out = []
    parts = re.split(r'(?=data-category=")', h)[1:]
    for b in parts:
        c = re.match(r'data-category="([^"]*)"', b).group(1)
        m = re.search(r'data-api-path="([^"]*)"[^>]*?data-api-name="([^"]*)"[^>]*?data-api-desc="([^"]*)"(?:[^>]*?data-api-params="([^"]*)")?', b[:6000], re.S)
        if not m: continue
        path = html.unescape(m.group(1)); name = html.unescape(m.group(2)); desc = html.unescape(m.group(3))
        try: pj = json.loads(html.unescape(m.group(4) or '{}'))
        except Exception: pj = {}
        ps = [{'name': k, 'description': v} for k, v in (pj.items() if isinstance(pj, dict) else [])]
        if not ps and '?' in path: ps = [{'name': k} for k in re.findall(r'([A-Za-z0-9_\-]+)=', path.split('?', 1)[1])]
        out.append(row('faa', faacat(name, path), name, path.split('?')[0], ps, desc))
    return out

def cloud(h):
    out = []
    for sec in re.split(r'<div class="category-section">', h)[1:]:
        c = T(re.search(r'<h2[^>]*>(.*?)</h2>', sec, re.S).group(1))
        for b in re.split(r'(?=<div class="endpoint[ "])', sec)[1:]:
            cls = re.match(r'<div class="(endpoint[^"]*)"', b).group(1)
            if 'is-disabled' in cls: continue
            m = re.search(r'method-badge[^"]*">([A-Z]+)</span>.*?endpoint-name">(.*?)</div>.*?endpoint-path">(.*?)</div>', b, re.S)
            if not m: continue
            path = T(m.group(3)); note = (' (sedang maintenance)' if 'is-maintenance' in cls else '') + (' (butuh plan Pro)' if 'plan-pro' in cls else '') + (' (butuh plan Enterprise)' if 'plan-enterprise' in cls else '')
            ps = [{'name': k} for k in re.findall(r'([A-Za-z0-9_\-]+)=', path.split('?', 1)[1])] if '?' in path else []
            out.append(row('cld', cat(c), T(m.group(2)), path.split('?')[0], ps, note.strip(), m.group(1)))
    return out

def xrina(h):
    out = []
    for sec in re.split(r'<section class="category">', h)[1:]:
        c = T(re.sub(r'<span>.*?</span>', '', re.search(r'<h3 class="category-title">(.*?)</h3>', sec, re.S).group(1)))
        for b in sec.split('<article class="ep-row">')[1:]:
            m = re.search(r'class="method[^"]*">([A-Z]+)</span>.*?ep-path">(.*?)</span>.*?ep-desc">(.*?)</p>', b, re.S)
            if not m: continue
            live = T((re.search(r'ep-live">(.*?)</span>', b, re.S) or [0, 'active'])[1] if re.search(r'ep-live">', b) else 'active')
            if 'active' not in live.lower(): continue
            desc = T(m.group(3)); path = T(m.group(2))
            names = [w for w in re.findall(r'parameter\s+[`"\']?([a-z][A-Za-z0-9_]{1,20})', desc, re.I) if w.lower() not in ('apikey', 'nya', 'yang', 'dan', 'atau')]
            ps = [{'name': n} for n in dict.fromkeys(names)]
            out.append(row('rin', cat(c), path.strip('/').split('/')[-1].replace('-', ' ').title(), path, ps, desc, m.group(1)))
    return out

if __name__ == '__main__':
    kind, f = sys.argv[1], sys.argv[2]
    rows = {'anabot': anabot, 'faa': faa, 'cloud': cloud, 'xrina': xrina}[kind](open(f, encoding='utf-8', errors='ignore').read())
    print(json.dumps(rows, ensure_ascii=False))


# ---------- sumber baru ----------
def xrina_json(f):
    d = json.load(open(f, encoding='utf-8'))
    out = []
    for r in d['routes']:
        ps = [q for q in r.get('parameters', []) if isinstance(q, dict) and q.get('in') != 'header']
        note = (' (premium)' if r.get('premium') else '')
        out.append(row('rin', cat(r.get('category')), r['path'].strip('/').split('/')[-1].replace('-', ' ').title(), r['path'], ps, (r.get('description') or '') + note, r.get('method', 'GET'), None, 1 if any(str(p.get('name', '')).lower() == 'apikey' for p in r.get('parameters', [])) else 0))
    return out

def gencipta_index(f):
    d = json.load(open(f, encoding='utf-8'))
    out = []
    for e in d['endpoints']:
        if str(e.get('status', '')).upper() == 'OFFLINE': continue
        out.append(row('gen', cat(e.get('category')), e.get('name') or e['id'], '/api/%s/%s' % (e['slug'], e['id']), [], e.get('description', ''), e.get('method', 'GET')))
    return out

def renz(h):
    out = []; seen = set()
    for m in re.finditer(r'<a[^>]*data-cat="([^"]*)"[^>]*aria-label="([^"]*?) - (GET|POST|PUT|DELETE|PATCH) (/[^"]*)"', h):
        path = html.unescape(m.group(4))
        if path in seen: continue
        seen.add(path)
        d = re.search(r'<p[^>]*>(.*?)</p>', h[m.end(): m.end() + 1500], re.S)
        out.append(row('rnz', cat(m.group(1)), html.unescape(m.group(2)), path, [], T(d.group(1)) if d else '', m.group(3)))
    return out

def irengcloud(h):
    out = []; seen = set()
    for m in re.finditer(r'https://apiku\.irengcloud\.com(/api/v1/[A-Za-z0-9_\-/{}]+)', h):
        path = m.group(1)
        if path in seen: continue
        head = T(h[max(0, m.start() - 1300): m.start()])
        mm = re.search(r'(GET|POST|PUT|DELETE|PATCH)\s+(.+?)\s+(/\S+)\s+(\d+) param[^A-Za-z]*(?:(\d+) wajib)?\s*(.*)$', head)
        tb = re.search(r'<table.*?</table>', h[m.end(): m.end() + 9000], re.S)
        ps = []
        if tb:
            for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', tb.group(0), re.S)[1:]:
                td = [T(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)]
                if len(td) >= 4: ps.append({'name': td[0], 'in': td[1], 'required': ('ya' in td[3].lower() or 'wajib' in td[3].lower() or 'true' in td[3].lower()), 'default': td[4] if len(td) > 4 and td[4] not in ('-', '') else None, 'description': td[5] if len(td) > 5 else ''})
        seen.add(path)
        seg = path.replace('/api/v1/', '').split('/')
        out.append(row('irc', cat(seg[0]), mm.group(2) if mm else seg[-1].title(), path, [p for p in ps if p['in'] != 'header'], mm.group(6)[:160] if mm else '', mm.group(1) if mm else 'GET', None, 0))
    return out

def sanka(h):
    out = []
    for m in re.finditer(r'data-endpoint="([^"]*)"\s+data-api="([^"]*)"\s+data-desc="([^"]*)"', h):
        ep = html.unescape(m.group(1)); path = ep.split('?')[0]
        ps = [{'name': k} for k in re.findall(r'([A-Za-z0-9_\-]+)=', ep.split('?', 1)[1]) if k.lower() != 'apikey'] if '?' in ep else []
        out.append(row('snk', cat(path.strip('/').split('/')[0]), html.unescape(m.group(2)), path, ps, html.unescape(m.group(3))))
    return out


def onlym(h):
    out = []; seen = set()
    heads = [(m.end(), re.sub(r'\s+', ' ', T(h[max(0, m.start() - 400): m.start()])).rsplit('  ', 1)[-1]) for m in re.finditer(r'<div class="category-body">', h)]
    cats = []
    for m in re.finditer(r'<div class="category-body">', h):
        t = T(h[max(0, m.start() - 600): m.start()]); mm = re.search(r'([A-Za-z0-9][A-Za-z0-9\- &]{1,40}?)\s+\d+ endpoints\s*$', t)
        cats.append((m.start(), mm.group(1) if mm else None))
    for m in re.finditer(r'<article[^>]*endpoint-card[^>]*data-endpoint="([^"]*)"\s+data-fullpath="([^"]*)"', h):
        b = h[m.start(): m.start() + 9000]; nxt = b.find('data-endpoint=', len(m.group(0)))
        if nxt > 0: b = b[:nxt]
        try: meta = json.loads(html.unescape(re.search(r'data-meta="([^"]*)"', b).group(1)))
        except Exception: meta = {}
        full = html.unescape(m.group(2)); path = full.split('?')[0]
        if path in seen: continue
        seen.add(path)
        cs = [c for pos, c in cats if pos < m.start() and c]
        qs = urllib.parse.parse_qs(full.split('?', 1)[1], keep_blank_values=True) if '?' in full else {}
        ps = [{'name': k, 'example': (v[0] if v and v[0] else None)} for k, v in qs.items() if k.lower() != 'apikey']
        out.append(row('onl', cat(cs[-1] if cs else 'Lainnya'), meta.get('name') or path, path, ps, meta.get('desc', ''), 'GET', None, 0 if str(meta.get('key')).lower() == 'false' else 1))
    return out

def apiid(h):
    out = []; seen = set()
    for m in re.finditer(r'<form[^>]*data-try-form[^>]*data-method="([A-Z]+)"[^>]*data-path="([^"]+)"', h):
        path = html.unescape(m.group(2))
        if path in seen: continue
        seen.add(path)
        f = h[m.start(): h.find('</form>', m.start())]; ps = []
        for tag in re.findall(r'<(?:input|select)[^>]*name="([a-z]+):([A-Za-z0-9_\-]+)"[^>]*>', f):
            pass
        for t in re.finditer(r'<(input|select)[^>]*name="([a-z]+):([A-Za-z0-9_\-]+)"([^>]*)>(.*?)(?=<(?:input|select|/label))', f, re.S):
            kind, loc, nm, rest, inner = t.groups()
            if loc in ('header', 'credential'): continue
            opts = [html.unescape(o) for o in re.findall(r'<option[^>]*value="([^"]*)"', inner) if o] if kind == 'select' else None
            val = re.search(r'value="([^"]*)"', rest)
            ps.append({'name': nm, 'in': loc, 'required': 'required' in rest, 'options': opts or None, 'example': (val.group(1) if val and val.group(1) else None)})
        seg = path.strip('/').split('/')
        out.append(row('aid', cat(seg[2] if len(seg) > 2 else 'API'), ' '.join(seg[2:]).replace('-', ' ').title() or path, path, ps, '', m.group(1), None, 1))
    return out

def lumi(h):
    out = []
    names = [T(x) for x in re.findall(r'\U0001F4C1\s*([^<]+?)\s*(?:<|\d+ endpoints)', h)]
    names = [re.sub(r'\s*\d+ endpoints.*$', '', n).strip() for n in names] or []
    for m in re.finditer(r'<div class="ep-row" id="eprow-cat(\d+)-ep(\d+)">(.*?)(?=<div class="ep-row"|</body>)', h, re.S):
        ci, ei, blk = m.groups()
        meth = re.search(r'ep-method">([A-Z]+)<', blk); nm = re.search(r'class="ep-name">([^<]*)', blk); ds = re.search(r'ep-desc-inline">(.*?)</span>', blk, re.S)
        url = re.search(r"copyEndpoint\(event,'[^']*','([^']*)'\)", blk)
        if not url: continue
        u = urllib.parse.urlparse(html.unescape(url.group(1))); path = u.path
        tb = re.search(r'id="tab-cat%s-ep%s-params">(.*?)</table>' % (ci, ei), h, re.S)
        ps = []
        if tb:
            for a, b, c in re.findall(r'<td class="pn">(.*?)</td>\s*<td class="pt">.*?</td>\s*<td>(.*?)</td>\s*<td[^>]*>(.*?)</td>', tb.group(1), re.S):
                ps.append({'name': T(a), 'required': 'required' in b, 'description': T(c)})
        cname = names[int(ci)] if int(ci) < len(names) else (path.strip('/').split('/')[0])
        out.append(row('lum', cat(cname), T(nm.group(1)) if nm else path, path, ps, T(ds.group(1)).lstrip('— ').strip() if ds else '', meth.group(1) if meth else 'GET', None, 0))
    return out
