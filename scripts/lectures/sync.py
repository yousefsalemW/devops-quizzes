#!/usr/bin/env python3
"""Build the "Yousef Salem's Journey" lecture index from the public notes repo.

usage: python3 scripts/lectures/sync.py <path-to-Yousef-Salem-Journey-checkout> [--zips]

Writes src/content/lectures.json, preview images under public/lectures/,
and with --zips the download archives under build/zips/ (uploaded to a GitHub release by CI).
"""
import hashlib, json, os, re, sys, zipfile
from urllib.parse import quote
import pypdfium2 as pdfium

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CFG = json.load(open(os.path.join(os.path.dirname(__file__), 'config.json')))
SRC = os.path.abspath(sys.argv[1])
MAKE_ZIPS = '--zips' in sys.argv
OUT_IMG = os.path.join(ROOT, 'public', 'lectures')
OUT_ZIP = os.path.join(ROOT, 'build', 'zips')
PREVIEW_W, THUMB_W = 900, 360

def natkey(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]

def slug(s):
    s = re.sub(r'\.pdf$', '', s, flags=re.I)
    s = re.sub(r'^\d+[-_]', '', s)
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

def nice(name):
    return re.sub(r'[-_]+', ' ', re.sub(r'^\d+[-_]', '', re.sub(r'\.pdf$', '', name, flags=re.I))).strip()

def pdfs_under(d):
    out = []
    for base, dirs, files in os.walk(d):
        dirs.sort(key=natkey)
        for f in sorted(files, key=natkey):
            if f.lower().endswith('.pdf'):
                out.append(os.path.join(base, f))
    return sorted(out, key=lambda p: natkey(os.path.relpath(p, d)))

def save_webp(img, path, w, q):
    if img.width > w:
        img = img.resize((w, round(img.height * w / img.width)))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.convert('RGB').save(path, 'WEBP', quality=q, method=4)

def render(pdf, i, path, w, q=72):
    if os.path.exists(path) and os.path.getmtime(path) >= os.path.getmtime(pdf):
        return
    page = pdf_doc(pdf)[i]
    save_webp(page.render(scale=w / page.get_width() * 1.0).to_pil(), path, w, q)

_docs = {}
def pdf_doc(p):
    if p not in _docs:
        _docs[p] = pdfium.PdfDocument(p)
    return _docs[p]

_h = {}
def ver(p):  # images are cached for a year, so each URL carries the source PDF's hash
    if p not in _h:
        _h[p] = hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]
    return '?v=' + _h[p]

def raw_url(rel):
    return f"https://raw.githubusercontent.com/{CFG['repo']}/{CFG['branch']}/" + '/'.join(quote(s) for s in rel.split('/'))

def zip_url(name):
    return f"https://github.com/yousefsalemW/devops-quizzes/releases/download/{CFG['release']}/{name}"

zips = {}  # name -> [(abs, arcname)]

def lecture(p, topic_id, chapter_id):
    rel = os.path.relpath(p, SRC).replace(os.sep, '/')
    fn = os.path.basename(p)
    title, kw = CFG['lectures'].get(fn, [nice(fn), ''])
    lid = f"{topic_id}--{chapter_id}--{slug(fn)}"
    n = len(pdf_doc(p))
    prev = []
    for i in range(min(2, n)):
        name = f"{lid}-{i + 1}.webp"
        render(p, i, os.path.join(OUT_IMG, topic_id, name), PREVIEW_W)
        prev.append(f"/lectures/{topic_id}/{name}" + ver(p))
    return {'id': lid, 'title': title, 'kw': kw, 'pages': n, 'size': os.path.getsize(p), 'pdf': raw_url(rel), 'file': fn, 'prev': prev, '_abs': p, '_rel': rel}

topics = []
for t in CFG['topics']:
    tdir = os.path.join(SRC, t['path'])
    if not os.path.isdir(tdir):
        continue
    subdirs = sorted([d for d in os.listdir(tdir) if os.path.isdir(os.path.join(tdir, d))], key=natkey)
    loose = sorted([f for f in os.listdir(tdir) if f.lower().endswith('.pdf')], key=natkey)
    chapters = []
    groups = [(d, os.path.join(tdir, d)) for d in subdirs]
    if loose:  # a topic whose PDFs sit directly in its folder is one chapter named after the topic
        groups = [(None, None)] + groups
    for d, path in groups:
        crel = os.path.relpath(path, SRC).replace(os.sep, '/') if path else t['path']
        cid = slug(d) if d else 'all'
        ctitle = CFG['chapters'].get(d, nice(d)) if d else t['en']
        if crel in CFG['links']:
            chapters.append({'id': cid, 'title': ctitle, 'link': CFG['links'][crel]})
            continue
        files = [os.path.join(tdir, f) for f in loose] if d is None else pdfs_under(path)
        if not files:
            continue
        lects = [lecture(p, t['id'], cid) for p in files]
        thumb = f"/lectures/{t['id']}/{t['id']}--{cid}--thumb.webp"
        render(lects[0]['_abs'], 0, os.path.join(ROOT, 'public') + thumb, 220, 70)
        zname = f"{t['id']}--{cid}.zip"
        zips[zname] = [(l['_abs'], f"{t['en']}/{ctitle}/{l['file']}") for l in lects]
        chapters.append({'id': cid, 'title': ctitle, 'thumb': thumb + ver(lects[0]['_abs']), 'zip': zname, 'lectures': lects})
    if not chapters:
        continue
    cover_pdf = os.path.join(tdir, t['cover'])
    if not os.path.exists(cover_pdf):
        cover_pdf = next(l['_abs'] for c in chapters if 'lectures' in c for l in c['lectures'])
    cover = f"/lectures/{t['id']}/{t['id']}--cover.webp"
    render(cover_pdf, 0, os.path.join(ROOT, 'public') + cover, THUMB_W * 2 // 1, 72)
    tz = f"{t['id']}.zip"
    zips[tz] = [x for c in chapters if 'zip' in c for x in zips[c['zip']]]
    topics.append({'id': t['id'], 'en': t['en'], 'ar': t['ar'], 'cover': cover + ver(cover_pdf), 'zip': tz, 'chapters': chapters})

zips['all.zip'] = [x for t in topics for x in zips[t['zip']]]

def zsize(entries):
    return sum(os.path.getsize(a) for a, _ in entries)

sizes = {}
if MAKE_ZIPS:
    os.makedirs(OUT_ZIP, exist_ok=True)
    for name, entries in zips.items():
        dst = os.path.join(OUT_ZIP, name)
        with zipfile.ZipFile(dst, 'w', zipfile.ZIP_STORED) as z:  # scanned PDFs don't compress; fixed dates keep the archive reproducible
            for a, arc in entries:
                zi = zipfile.ZipInfo('Yousef Salem\'s Journey/' + arc, date_time=(2026, 1, 1, 0, 0, 0))
                z.writestr(zi, open(a, 'rb').read())
        sizes[name] = os.path.getsize(dst)
    digest = hashlib.sha256(json.dumps(sorted((n, [(hashlib.sha256(open(a, 'rb').read()).hexdigest(), arc) for a, arc in e]) for n, e in zips.items())).encode()).hexdigest()
    open(os.path.join(OUT_ZIP, 'manifest.txt'), 'w').write(digest + '\n')

def strip(o):
    if isinstance(o, dict):
        return {k: strip(v) for k, v in o.items() if not k.startswith('_')}
    if isinstance(o, list):
        return [strip(v) for v in o]
    return o

for t in topics:
    for c in t['chapters']:
        if 'zip' in c:
            c['zipSize'] = sizes.get(c['zip'], zsize(zips[c['zip']]))
            c['zipUrl'] = zip_url(c['zip'])
    t['zipSize'] = sizes.get(t['zip'], zsize(zips[t['zip']]))
    t['zipUrl'] = zip_url(t['zip'])
data = {'repo': f"https://github.com/{CFG['repo']}", 'all': {'zipUrl': zip_url('all.zip'), 'zipSize': sizes.get('all.zip', zsize(zips['all.zip']))}, 'topics': strip(topics)}
json.dump(data, open(os.path.join(ROOT, 'src', 'content', 'lectures.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
n = sum(len(c.get('lectures', [])) for t in topics for c in t['chapters'])
print(f"lectures: {len(topics)} topics, {n} lectures, zips {'built' if MAKE_ZIPS else 'sized'}")
