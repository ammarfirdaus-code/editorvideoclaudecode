import json, re, subprocess

FPS = 30
CARD = 2.2
texts = {}
cur = None
for line in open('SKRIP.md'):
    m = re.match(r'^(S\d) ', line)
    if m:
        cur = m.group(1); texts[cur] = ''
    elif cur and line.strip():
        texts[cur] += line.strip()

def dur(f):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))

def silences(f):
    out = subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=n=-38dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    return list(zip(st, en + [dur(f)] * (len(st) - len(en))))

titles = {'S1':'ASAP SEBELUM API','S2':'30 NOVEMBER','S3':'SEHARI SEBELUM','S4':'MACAM MANA BOLEH BOCOR?','S5':'2 DISEMBER','S6':'YANG MENANGGUNG'}
scenes = []
t0 = 0.0
for i in range(8):
    sid = f'S{i}'
    f = f'vo/s{i}.wav'
    d = dur(f)
    sil = silences(f)
    lead = CARD + 0.3 if sid in titles else (0.5 if i == 0 else 0.8)
    tail = 2.8 if i == 0 else (4.5 if i == 7 else 0.8)
    # speech span
    sp_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    sp_end = sil[-1][0] if sil and sil[-1][1] >= d - 0.05 else d
    sents = [s.strip() for s in re.split(r'(?<=[.?])\s+', texts[sid]) if s.strip()]
    total = sum(len(s) for s in sents)
    mids = [(a + b) / 2 for a, b in sil if a > sp_start + 0.3 and b < sp_end - 0.3]
    caps = []
    acc = sp_start
    for k, s in enumerate(sents):
        st = acc
        acc += (sp_end - sp_start) * len(s) / total
        en = acc
        if k < len(sents) - 1 and mids:
            near = min(mids, key=lambda m: abs(m - en))
            if abs(near - en) < 1.5 and near > st + 0.6:
                en = near; acc = near
        caps.append({'t': round(lead + st, 3), 'e': round(lead + en, 3), 'text': s})
    D = round(lead + d + tail, 3)
    D = round(round(D * FPS) / FPS, 4)
    scenes.append({'id': sid, 'start': round(t0, 4), 'dur': D, 'vo': f, 'voAt': lead, 'voDur': d,
                   'title': titles.get(sid), 'caps': caps})
    t0 += D

json.dump({'fps': FPS, 'scenes': scenes, 'total': t0}, open('timeline.json', 'w'), indent=1, ensure_ascii=False)
open('timeline.js', 'w').write('window.TL=' + json.dumps({'fps': FPS, 'scenes': scenes, 'total': t0}, ensure_ascii=False) + ';')
print('total', round(t0, 2))
for s in scenes:
    print(s['id'], s['start'], s['dur'], len(s['caps']), [c['t'] for c in s['caps']])
