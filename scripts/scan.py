#!/usr/bin/env python3
"""Memindai dokumentasi API dan membuat catalog.generated.js (best-effort)."""
import re, json, time, html, urllib.request, urllib.parse

UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36'
MAXP, MAXT = 150, 20 * 60
P = {
 'lol': (['api.lolhuman.xyz'], ['https://api.lolhuman.xyz/feature/all']),
 'gen': (['gateway.gencipta.com'], ['https://api.gencipta.com/id/docs']),
 'fgsi': (['fgsi.dpdns.org'], ['https://fgsi.dpdns.org/feature/all']),
 'nex': (['api.nexray.eu.cc'], ['https://api.nexray.eu.cc/category']),
 'neo': (['api.neoxr.eu'], ['https://api.neoxr.eu/api']),
 'ana': (['anabot.my.id'], ['https://anabot.my.id/docs']),
 'cld': (['api-cloud.my.id'], ['https://api-cloud.my.id/']),
 'faa': (['api-faa.my.id'], ['https://api-faa.my.id/']),
 'rin': (['apiii-xrina.my.id'], ['https://apiii-xrina.my.id/docs']),
 'vel': (['velyn.hto.lol'], ['https://velyn.hto.lol/dashboard/apis']),
}
BAD = re.compile(r'\.(js|css|png|jpe?g|gif|svg|ico|woff2?|ttf|map|webp|json|txt|xml|html?|mp4|mp3)$|^/(_next|static|assets|docs|category|feature|statistic|tos|stats|status|faq|changelog|donate|premium|plans?|login|logout|register|signup|dashboard|pricing|payment|topup|profile|admin|auth|about|contact|terms|privacy|favicon)(/|$)|/(auth|login|register|admin|users?|payment|profile|session|token|me)(/|$)', re.I)
SKIPQ = {'apikey', 'key', 'api_key', 'token'}


def get(u):
    try:
        req = urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': 'text/html,application/json,*/*', 'Accept-Encoding': 'identity'})
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.read(3_000_000).decode('utf-8', 'ignore'), None
    except Exception as e:
        return None, type(e).__name__ + ' ' + str(getattr(e, 'code', ''))


def pathok(p):
    return 2 <= len(p) <= 80 and p.count('/') <= 5 and not BAD.search(p)


def addq(ps, qs):
    for k in urllib.parse.parse_qs(qs, keep_blank_values=True):
        if k.lower() not in SKIPQ and re.fullmatch(r'[A-Za-z0-9_\-]{1,30}', k):
            ps.add(k)


def extract_dp(txt):
    out = {}
    for blk in re.split(r'(?=data-path=")', txt)[1:]:
        m = re.match(r'data-path="(/[A-Za-z0-9_\-/]+)"', blk)
        if not m or not pathok(m.group(1).rstrip('/')):
            continue
        ps = {x for x in re.findall(r"""(?:name|data-param|data-name)=["']([A-Za-z0-9_\-]{1,30})["']""", blk[:3000]) if x.lower() not in SKIPQ | {'method', 'path', 'alias'}}
        out.setdefault(m.group(1).rstrip('/'), set()).update(ps)
    return out


def extract(txt, hosts):
    out = {}
    t = txt.replace('\\/', '/').replace('&amp;', '&').replace('\\u0026', '&')
    for h in hosts:
        for m in re.finditer(r"""https?://""" + re.escape(h) + r"""(/[A-Za-z0-9_\-./]*)(\?[^\s"'<>\\)`]*)?""", t):
            p = m.group(1).rstrip('/.')
            if pathok(p):
                addq(out.setdefault(p, set()), (m.group(2) or '?')[1:])
    for m in re.finditer(r"""["'(](/[A-Za-z0-9_\-/]+)\?([^"'\s<>)]*apikey=[^"'\s<>)]*)""", t, re.I):
        p = m.group(1).rstrip('/')
        if pathok(p):
            addq(out.setdefault(p, set()), m.group(2))
    for p, ps in extract_dp(t).items():
        out.setdefault(p, set()).update(ps)
    for m in re.finditer(r"""["'](?:path|endpoint|route|uri|url)["']\s*:\s*["'](/[A-Za-z0-9_\-/]+)["']""", t):
        p = m.group(1).rstrip('/')
        if pathok(p) and p.count('/') >= 2:
            out.setdefault(p, set())
    return out


def links(txt, base, hosts):
    out = set()
    for m in re.finditer(r"""(?:href|src)=["']([^"'#\s]+)""", txt):
        u = urllib.parse.urljoin(base, html.unescape(m.group(1)))
        pu = urllib.parse.urlparse(u)
        if 'apikey=' in pu.query.lower():
            continue
        if pu.netloc in hosts and not re.search(r'\.(png|jpe?g|gif|svg|ico|css|woff2?|ttf|webp|mp4|mp3|zip|apk)$', pu.path, re.I):
            out.add(u)
    return out


def entry(pid, p, ps):
    seg = [s for s in p.strip('/').split('/') if s and s.lower() not in ('api', 'v1', 'v2', 'v3', 'rest')]
    if not seg:
        return None
    cat = (seg[0] if len(seg) > 1 else 'Lainnya').replace('-', ' ').replace('_', ' ').title()
    name = seg[-1].replace('-', ' ').replace('_', ' ').title()
    return [pid, cat, name, p, ','.join(sorted(ps)[:8]) or '__q', '']


def load_manual():
    out = set()
    for f in ('catalog.js', 'catalog.docs.js'):
        try:
            t = open(f, encoding='utf-8').read()
        except OSError:
            continue
        out |= {(m.group(1), m.group(2)) for m in re.finditer(r"""\[\s*["'](\w+)["']\s*,\s*["'][^"']*["']\s*,\s*["'][^"']*["']\s*,\s*["'](/[^"'?]*)""", t)}
    return out


def load_old():
    try:
        t = open('catalog.generated.js', encoding='utf-8').read()
        return json.loads(t[t.index('=') + 1:].strip().rstrip(';'))
    except Exception:
        return []


def main():
    t0 = time.time()
    manual, old = load_manual(), load_old()
    gen, rep = [], {'updated': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'providers': {}}
    for pid, (hosts, starts) in P.items():
        ch = set(hosts) | {urllib.parse.urlparse(s).netloc for s in starts}
        seen, queue, found, errs, pages, smp = set(), list(starts), {}, [], 0, None
        while queue and pages < MAXP and time.time() - t0 < MAXT:
            u = queue.pop(0)
            if u in seen:
                continue
            seen.add(u)
            txt, err = get(u)
            time.sleep(.2)
            if txt is None:
                errs.append(u + ' -> ' + err)
                continue
            pages += 1
            if smp is None and re.search(r'ytmp3|tiktok', txt, re.I):
                i = re.search(r'ytmp3|tiktok', txt, re.I).start()
                smp = [u, txt[max(0, i - 350): i + 350]]
            for p, ps in extract(txt, hosts).items():
                found.setdefault(p, set()).update(ps)
            queue += [l for l in links(txt, u, ch) if l not in seen]
        ents = [e for p, ps in sorted(found.items()) if (pid, p) not in manual for e in [entry(pid, p, ps)] if e][:1500]
        r = {'pages': pages, 'errors': len(errs), 'endpoints': len(ents), 'contoh': [e[3] for e in ents[:5]], 'err_contoh': errs[:3]}
        if len(ents) < 5 and smp:
            r['sample'] = smp
        if ents:
            gen += ents
        else:
            keep = [e for e in old if e[0] == pid and pathok(e[3]) and not re.search(r'/(statistic|tos)$', e[3])]
            gen += keep
            r['dipakai'] = 'data lama (%d)' % len(keep)
        rep['providers'][pid] = r
        print(pid, r, flush=True)
    open('catalog.generated.js', 'w', encoding='utf-8').write('// Dibuat otomatis oleh scripts/scan.py. Jangan diedit manual.\nwindow.GENERATED=' + json.dumps(gen, ensure_ascii=False, separators=(',', ':')) + ';\n')
    json.dump(rep, open('scan-report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
