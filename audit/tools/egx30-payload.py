import json, gzip, datetime

H = json.load(open('/workspace/octa-prices/data/index_history.json'))
egx = H['indices']['EGX30']
rows = egx['rows']
pts = [[int(r[0]), float(r[1])] for r in rows]

def ds(series, max_points=1400):
    n = len(series)
    if n <= max_points: return series
    step = n / max_points
    out = []
    for i in range(max_points):
        a = int(i*step); b = int((i+1)*step)
        if b <= a: b = a+1
        chunk = series[a:b]
        if not chunk: continue
        out.append(chunk[-1])
    if series and (not out or out[-1] is not series[-1]):
        out.append(series[-1])
    return out

def d(ts): return datetime.datetime.utcfromtimestamp(int(ts)).strftime('%Y-%m-%d')

last = pts[-1][0]
sub1y = [p for p in pts if p[0] >= last - 365*86400]
print('MAX sub:', len(pts), d(pts[0][0]), '->', d(pts[-1][0]))
print('1Y  sub:', len(sub1y), d(sub1y[0][0]), '->', d(sub1y[-1][0]))

def payload(sub):
    vals = ds(sub,1400)
    base = vals[0][1] if vals else 1
    norm = [[t, round((v/base-1)*100,4)] for t,v in sub]
    dd = [[t, 0.0] for t,v in sub]
    body = {'values': vals, 'normalized': ds(norm,1400), 'drawdown': ds(dd,1400)}
    raw = json.dumps(body, separators=(',',':')).encode()
    gz = gzip.compress(raw,6)
    return len(vals), len(raw), len(gz)

for label, sub in (('MAX',pts),('1Y',sub1y)):
    n, raw, gz = payload(sub)
    print(f'{label}: values={n} raw={raw/1024:.1f}KB gzip={gz/1024:.1f}KB')

def value_at(series, ts):
    best = None
    for t,v in series:
        if t <= ts: best=(t,v)
        else: break
    return best

def ts_of(s): return int(datetime.datetime.strptime(s,'%Y-%m-%d').timestamp())

gold_to='2026-12-17'; egx_to=d(pts[-1][0])
common_to = min(gold_to, egx_to)
one_from = '2025-12-17'
print('common_to=',common_to,'one_from=',one_from)
for label, ser in (('MAX-ds',ds(pts,1400)), ('1Y-ds',ds(sub1y,1400))):
    a=value_at(ser, ts_of(one_from)); b=value_at(ser, ts_of(common_to))
    pct = (b[1]/a[1]-1)*100 if a and b else None
    print(f'{label}: start={d(a[0]) if a else None} {a[1] if a else None} | end={d(b[0]) if b else None} {b[1] if b else None} | pct={pct:.4f}' if pct is not None else f'{label}: None')
