#!/usr/bin/env python3
"""Ubah halaman dokumentasi yang disimpan (HTML) menjadi baris katalog. Pemakaian: python import_docs.py <jenis> <file.html>"""
import re, json, html, sys

def T(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def cat(s):
    s = str(s).strip().replace('-', ' ').replace('_', ' ')
    return ' '.join('AI' if w.lower() == 'ai' else w[:1].upper() + w[1:] for w in s.split()) or 'Lainnya'
def row(p, c, n, path, params, desc='', method='GET', ph=None):
    spec = []
    for q in params:
        nm = str(q.get('name', '')).strip()
        if not re.fullmatch(r'[A-Za-z0-9_\-]{1,40}', nm) or nm.lower() == 'apikey': continue
        spec.append(nm + ('@' if q.get('type') == 'file' else '') + ('?' if q.get('required') is False else ''))
    phs = {}
    for q in params:
        v = q.get('example') or q.get('description')
        if isinstance(v, (str, int, float)) and str(v).strip() and q.get('name'): phs[str(q['name'])] = str(v)[:90]
    m = 'POST JSON' if str(method).upper() not in ('GET', 'ALL', '') else 'GET'
    return [p, c, n, path, ','.join(spec) or '__q', (desc or '')[:160], 0, m, phs]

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
