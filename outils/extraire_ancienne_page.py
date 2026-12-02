"""Extrait les cartes de commandes de index.html en JSON (section h2, titre h3, tags, code, contexte)."""
import re, json, sys, html
s = open(sys.argv[1], encoding='utf-8-sig').read().replace('\r\n', '\n')
tokens = [(m.start(), 'h', m.group(1), m.group(2)) for m in re.finditer(r'<h([23])[^>]*>(.*?)</h\1>', s, re.S)]
tokens += [(m.start(), 'c', m.end(), None) for m in re.finditer(r'<div class="command-card">', s)]
tokens.sort()
txt = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x))).strip()
h2 = h3 = None; out = []
for pos, kind, a, b in tokens:
    if kind == 'h':
        if a == '2': h2, h3 = txt(b), None
        else: h3 = txt(b)
        continue
    end = s.find('<div class="command-card">', a); end = len(s) if end < 0 else end
    card = s[pos:end]
    tags = [txt(t) for t in re.findall(r'<span class="tag[^"]*">(.*?)</span>', card, re.S)]
    code = re.search(r'<pre[^>]*><code[^>]*>(.*?)</code></pre>', card, re.S)
    ctx = re.search(r'<div class="context-box">(.*?)</div>', card, re.S)
    rub = []
    if ctx:
        for m in re.finditer(r'<strong>(.*?)</strong>(.*?)(?=<strong>|$)', ctx.group(1), re.S):
            rub.append([txt(m.group(1)).rstrip(' :'), txt(m.group(2))])
    out.append({'h2': h2, 'h3': h3, 'tags': tags, 'code': html.unescape(re.sub(r'</?(?:span|strong|br|b|i|em|a|div|code|mark)[^>]*>', '', code.group(1))) if code else '', 'contexte': rub})
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'cartes')
