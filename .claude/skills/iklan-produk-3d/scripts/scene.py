# Blender 5.3 — plat 3D untuk iklan ebook Ammarcreava
# guna: blender -b --factory-startup --python scene.py -- <shot:1|7> <mode:still|anim> [scale%]
import bpy, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SHOT = argv[0]; MODE = argv[1]; SCALE = int(argv[2]) if len(argv) > 2 else 100
ROOT = os.path.dirname(os.path.abspath(__file__))
FONT = r'C:\Windows\Fonts\segoeuib.ttf'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
import addon_utils
addon_utils.enable('cycles', default_set=True)
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
SAMPLES = int(argv[3]) if len(argv) > 3 else 24
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.05
sc.cycles.use_denoising = True
sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 3
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 2
sc.cycles.transmission_bounces = 2
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = SCALE
sc.render.fps = 30
sc.eevee.taa_render_samples = 32
try:
    sc.eevee.use_shadows = True
    sc.eevee.shadow_ray_count = 2
    sc.eevee.shadow_step_count = 8
except Exception: pass
sc.view_settings.view_transform = 'Standard'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGB'

# ---------- helpers ----------
def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)

_mats = {}
def mat(name, color, rough=0.5, metal=0.0, emit=0.0):
    key = (name, color, rough, metal, emit)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = hexc(color)
        b.inputs['Emission Strength'].default_value = emit
    _mats[key] = m; return m

def img_mat(name, path, emit=1.0, rough=0.4):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    t.extension = 'CLIP'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if emit:
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emit
    return m

def box(name, size, loc, m, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3
    o.data.materials.append(m); return o

def cyl(name, r, h, loc, m, rot=(0, 0, 0), verts=40, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def sphere(name, r, loc, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=2)
    o = bpy.context.object; o.name = name; o.scale = scale; o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def plane_img(name, w, h, loc, rot, path, emit=1.0):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(img_mat(name + '_m', path, emit)); return o

def text(name, body, size, loc, rot, m):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    o.data.body = body; o.data.size = size; o.data.extrude = 0.004
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'
    o.data.font = bpy.data.fonts.load(FONT)
    o.data.materials.append(m); return o

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def laptop(name, loc, yaw, screen_png, w=0.62, open_deg=108):
    d = w * 0.68
    alu = mat('alu', '#c9c9d2', 0.35, 0.8)
    base = box(name + '_base', (w, d, 0.016), (0, 0, 0.008), alu, bevel=0.004)
    kb = box(name + '_kb', (w * 0.86, d * 0.42, 0.002), (0, d * 0.12, 0.017), mat('keys', '#1f1b2e', 0.6))
    pad = box(name + '_pad', (w * 0.3, d * 0.28, 0.001), (0, -d * 0.3, 0.0165), mat('pad', '#b9b9c4', 0.3, 0.7))
    piv = bpy.data.objects.new(name + '_hinge', None); sc.collection.objects.link(piv)
    piv.location = (0, d / 2, 0.016)
    lid = box(name + '_lid', (w, 0.01, d), (0, 0, d / 2), alu, bevel=0.004)
    bez = box(name + '_bez', (w * 0.985, 0.002, d * 0.975), (0, -0.0055, d / 2), mat('bezel', '#0d0b14', 0.3))
    scr = plane_img(name + '_scr', w * 0.93, d * 0.86, (0, -0.0068, d / 2 + d * 0.01), (math.radians(90), 0, 0), screen_png, 1.0)
    for o in (lid, bez, scr): o.parent = piv
    piv.rotation_euler = (math.radians(open_deg - 90), 0, 0)
    root = bpy.data.objects.new(name, None); sc.collection.objects.link(root)
    for o in (base, kb, pad, piv): o.parent = root
    root.location = loc; root.rotation_euler = (0, 0, math.radians(yaw))
    return root

def device(name, w, h, loc, rot, png, depth=0.008):
    body = box(name, (w, depth, h), loc, mat('devbody', '#16131f', 0.35), rot=rot, bevel=0.006)
    s = plane_img(name + '_scr', w * 0.92, h * 0.94, (0, -depth / 2 - 0.0008, 0), (math.radians(90), 0, 0), png, 1.0)
    s.parent = body; return body

def plant(loc, s=1.0):
    pot = cyl('pot', 0.06 * s, 0.1 * s, (loc[0], loc[1], loc[2] + 0.05 * s), mat('terracotta', '#c96a42', 0.8), r2=0.045 * s)
    g = mat('leaf', '#3f8a4f', 0.6)
    import random; random.seed(int(loc[0] * 100))
    for i in range(9):
        a = i / 9 * math.tau; rr = random.uniform(0.02, 0.05) * s
        sphere('leaf', 0.035 * s, (loc[0] + math.cos(a) * rr, loc[1] + math.sin(a) * rr, loc[2] + (0.13 + random.uniform(0, 0.12)) * s), g, (0.45, 0.45, 1.6))

def world(color, strength):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = hexc(color); bg.inputs[1].default_value = strength

def sun(rot, energy, color='#fff1dc', angle=0.6):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = energy; l.color = hexc(color)[:3]; l.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = [math.radians(r) for r in rot]; return o

def area(loc, target, energy, size, color='#e8e2ff'):
    l = bpy.data.lights.new('area', 'AREA'); l.energy = energy; l.size = size; l.color = hexc(color)[:3]
    o = bpy.data.objects.new('area', l); sc.collection.objects.link(o); o.location = loc; look_at(o, target); return o

def ease(t): return t * t * (3 - 2 * t)
def ease_out(t): return 1 - (1 - t) ** 3

C = lambda p: os.path.join(ROOT, p)

# ---------- SHOT 1: bilik belajar siang, dolly-in ke monitor ----------
if SHOT == '1':
    world('#b9b0e6', 0.35)
    box('floor', (20, 20, 0.02), (0, 0, -0.01), mat('floor', '#6e4a36', 0.55))
    box('wall', (20, 0.05, 6), (0, 3.0, 3), mat('wall', '#d8d2f2', 0.9))
    purple = mat('arch', '#5a43e0', 0.8)
    box('arch_body', (1.7, 0.03, 1.4), (0, 2.96, 1.5), purple)
    at = cyl('arch_top', 0.85, 0.026, (0, 2.966, 2.2), purple, rot=(math.radians(90), 0, 0), verts=96)
    bpy.ops.object.shade_flat()
    text('word', 'belajar.', 0.3, (0, 2.935, 2.3), (math.radians(90), 0, 0), mat('neon', '#ffffff', 0.3, emit=1.6))
    # poster ebook + bingkai
    box('frame', (0.5, 0.03, 0.66), (1.25, 2.965, 1.95), mat('frameW', '#f4f1ea', 0.6))
    plane_img('poster', 0.44, 0.6, (1.25, 2.945, 1.95), (math.radians(90), 0, 0), C('covers/07.png'), 0.6)
    # rak + buku
    box('shelf', (0.7, 0.22, 0.03), (1.45, 2.88, 1.4), mat('shelfW', '#f4f1ea', 0.6))
    cols = ['#6049e8', '#b644c9', '#f2a7c8', '#2b2160', '#8640e4']
    for i, c in enumerate(cols):
        box('book%d' % i, (0.04, 0.16, 0.2 + (i % 2) * 0.04), (1.2 + i * 0.05, 2.86, 1.52 + (i % 2) * 0.02), mat('bk' + c, c, 0.7))
    cyl('vase', 0.04, 0.12, (1.62, 2.86, 1.475), mat('vaseB', '#5a43e0', 0.3))
    # meja
    wood = mat('desk', '#d8a875', 0.5)
    box('desktop', (1.9, 0.8, 0.045), (0, 2.1, 0.75), wood, bevel=0.005)
    for x in (-0.9, 0.9):
        for y in (1.75, 2.45):
            box('leg', (0.04, 0.04, 0.73), (x, y, 0.365), mat('legM', '#2a2238', 0.4))
    # monitor
    dark = mat('mon', '#16131f', 0.35)
    box('stand', (0.22, 0.16, 0.01), (0, 2.3, 0.778), dark)
    box('neck', (0.05, 0.03, 0.3), (0, 2.34, 0.92), dark)
    box('monitor', (1.02, 0.03, 0.62), (0, 2.31, 1.2), dark, bevel=0.006)
    plane_img('screen', 0.98, 0.6125, (0, 2.294, 1.2), (math.radians(90), 0, 0), C('screens/reader.png'), 0.7)
    # papan kekunci, tetikus, mug, tablet, buku, pokok, lampu
    box('keyboard', (0.48, 0.15, 0.022), (0, 1.86, 0.784), mat('kb', '#2b2160', 0.5), bevel=0.004)
    for r in range(4):
        box('keys%d' % r, (0.44, 0.025, 0.006), (0, 1.81 + r * 0.033, 0.798), mat('keycap', '#e9e6f5', 0.6))
    sphere('mouse', 0.03, (0.36, 1.86, 0.785), mat('mouseW', '#f4f1ea', 0.4), (1, 1.5, 0.45))
    cyl('mug', 0.045, 0.1, (0.6, 1.95, 0.823), mat('mugP', '#5a43e0', 0.35))
    tab = box('tablet', (0.24, 0.17, 0.008), (0.58, 1.72, 0.777), dark, rot=(0, 0, math.radians(-12)), bevel=0.004)
    s = plane_img('tabscr', 0.16, 0.22, (0, 0, 0.0045), (0, 0, math.radians(90)), C('covers/08.png'), 0.9); s.parent = tab
    for i, c in enumerate(['#6049e8', '#f2a7c8', '#b644c9']):
        box('stack%d' % i, (0.22, 0.3, 0.035), (-0.5, 1.8, 0.79 + i * 0.036), mat('st' + c, c, 0.7), rot=(0, 0, math.radians(8 - i * 6)), bevel=0.003)
    plant((-0.78, 2.3, 0.773), 1.2)
    lampM = mat('lampM', '#ece8f5', 0.5)
    cyl('lbase', 0.08, 0.02, (-1.45, 2.5, 0.01), mat('lb', '#2a2238', 0.4))
    cyl('lpole', 0.012, 1.45, (-1.45, 2.5, 0.73), mat('lb', '#2a2238', 0.4))
    cyl('lshade', 0.22, 0.32, (-1.45, 2.5, 1.55), lampM, r2=0.17)
    # bidai tingkap (bayang jalur di dinding)
    for i in range(16):
        box('slat%d' % i, (0.02, 0.08, 3.2), (-2.6, 0.6 + i * 0.18, 2.0), mat('slat', '#ffffff', 0.9), rot=(math.radians(-18), 0, 0))
    sun((52, 0, -62), 3.2, '#ffe9cc', 0.4)
    area((0, -1.5, 2.4), (0, 2.3, 1.2), 70, 3.0)
    area((1.8, 1.0, 1.6), (0, 2.6, 1.4), 60, 1.5, '#c9bcff')
    # kad notifikasi (pop di depan skrin)
    import json
    CFG = json.load(open(C('s1path.json'))); CAM = json.load(open(C('cam.json')))
    cards = []
    for i, (dx, dz) in enumerate(CFG['cards']):
        m = bpy.data.materials.new('notif%d' % i); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(C('notif/n%d.png' % i)); tx.extension = 'CLIP'
        nt.links.new(tx.outputs['Color'], b.inputs['Base Color']); nt.links.new(tx.outputs['Color'], b.inputs['Emission Color'])
        nt.links.new(tx.outputs['Alpha'], b.inputs['Alpha']); b.inputs['Emission Strength'].default_value = 0.6
        bpy.ops.mesh.primitive_plane_add(size=1, location=(dx, CFG['screen'][1] - 0.012 - i * 0.004, CFG['screen'][2] + dz), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.name = 'card%d' % i; o.data.materials.append(m)
        o.scale = (CFG['cardW'], CFG['cardH'], 1); cards.append(o)
        # bayang lembut di belakang kad
        sm = bpy.data.materials.new('nshadow%d' % i); sm.use_nodes = True; sb = sm.node_tree.nodes['Principled BSDF']
        sb.inputs['Base Color'].default_value = hexc('#2b1f8f'); sb.inputs['Alpha'].default_value = 0.35; sb.inputs['Roughness'].default_value = 1
        bpy.ops.mesh.primitive_plane_add(size=1, location=(dx + 0.006, CFG['screen'][1] - 0.010 - i * 0.004, CFG['screen'][2] + dz - 0.008), rotation=(math.radians(90), 0, 0))
        so = bpy.context.object; so.name = 'cshadow%d' % i; so.data.materials.append(sm); so.scale = (CFG['cardW'] * 1.04, CFG['cardH'] * 1.12, 1)
        so['base'] = (CFG['cardW'] * 1.04, CFG['cardH'] * 1.12); o['shadow'] = so.name
    # kamera: spline Catmull-Rom (sama dengan versi Three.js)
    def cr(pts, s):
        n = len(pts) - 1; x = s * n; i = min(int(x), n - 1); t = x - i
        P = [pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n, i + 2)]]
        return Vector([0.5 * ((2 * P[1][k]) + (-P[0][k] + P[2][k]) * t + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * t * t + (-P[0][k] + 3 * P[1][k] - 3 * P[2][k] + P[3][k]) * t ** 3) for k in range(3)])
    def smoother(u): return u * u * u * (u * (u * 6 - 15) + 10)
    def back(x):
        c1 = 1.70158; c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
    camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); sc.collection.objects.link(cam); sc.camera = cam
    camd.dof.use_dof = True; camd.dof.aperture_fstop = 2.2
    tgt = bpy.data.objects.new('focus', None); sc.collection.objects.link(tgt); tgt.location = (0, 2.29, 1.2)
    camd.dof.focus_object = tgt
    sc.frame_start, sc.frame_end = 1, 134
    for f in range(1, 135):
        u = (f - 1) / 133.0; s_ = smoother(u); tsec = (f - 1) / 30.0
        K = CAM['s1'][f - 1]; cam.location = Vector(K['P']); look_at(cam, Vector(K['L'])); camd.lens = K['lens']
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f); camd.keyframe_insert('lens', frame=f)
        for i, o in enumerate(cards):
            a = min(1, max(0, (tsec - (CFG['cardT0'] + i * CFG['cardDT'])) / CFG['cardDur']))
            k = back(a) if a > 0 else 0.0
            o.scale = (CFG['cardW'] * max(k, 0.001), CFG['cardH'] * max(k, 0.001), 1)
            o.keyframe_insert('scale', frame=f)
            if 'y0' not in o: o['y0'] = o.location.y
            fw = CFG['cardFwd'] * (1 - (1 - a) ** 3); o.location.y = o['y0'] - fw; o.keyframe_insert('location', frame=f)
            so = bpy.data.objects[o['shadow']]
            if 'y0' not in so: so['y0'] = so.location.y
            so.location.y = so['y0'] - fw * 0.85; so.keyframe_insert('location', frame=f)
            so.scale = (so['base'][0] * max(k, 0.001), so['base'][1] * max(k, 0.001), 1); so.keyframe_insert('scale', frame=f)
    STILL = 70

# ---------- SHOT 7: meja pelbagai peranti ----------
if SHOT == '7':
    world('#c8c0f0', 0.45)
    box('floor', (20, 20, 0.02), (0, 0, -0.01), mat('floor', '#6e4a36', 0.55))
    box('wall', (20, 0.05, 6), (0, 2.4, 3), mat('wall', '#c9c3ee', 0.9))
    box('desk', (4, 1.6, 0.05), (0, 1.55, 0.725), mat('desk', '#b9824f', 0.45))
    box('shelf', (1.3, 0.22, 0.025), (0.55, 2.28, 1.72), mat('shelfW', '#f4f1ea', 0.6))
    for i, c in enumerate(['#6049e8', '#f2c14e', '#b644c9', '#e8558a', '#2b2160']):
        box('book%d' % i, (0.05, 0.17, 0.24), (0.2 + i * 0.06, 2.27, 1.855), mat('bk' + c, c, 0.7))
    box('frame', (0.48, 0.02, 0.36), (-0.95, 2.37, 1.75), mat('frameW', '#f4f1ea', 0.6))
    plane_img('art', 0.44, 0.32, (-0.95, 2.355, 1.75), (math.radians(90), 0, 0), C('screens/landing.png'), 0.5)
    laptop('lapL', (-0.78, 1.55, 0.75), 14, C('screens/landing.png'))
    laptop('lapC', (0.0, 1.85, 0.75), 0, C('screens/reader.png'))
    laptop('lapR', (0.78, 1.55, 0.75), -14, C('screens/library.png'))
    device('tablet', 0.22, 0.29, (-0.36, 1.22, 0.9), (math.radians(-12), 0, math.radians(8)), C('screens/tablet.png'))
    device('phone', 0.085, 0.17, (0.4, 1.18, 0.84), (math.radians(-14), 0, math.radians(-8)), C('screens/phone.png'))
    nb = box('notebook', (0.24, 0.32, 0.025), (0.05, 0.98, 0.763), mat('nbN', '#1f2a5c', 0.6), rot=(0, 0, math.radians(-14)), bevel=0.004)
    band = box('band', (0.025, 0.322, 0.027), (0.06, 0, 0), mat('band', '#e8783a', 0.6)); band.parent = nb
    cyl('pen', 0.006, 0.18, (0.27, 0.98, 0.76), mat('penM', '#e8c25a', 0.4), rot=(0, math.radians(90), math.radians(55)))
    cyl('cup', 0.05, 0.11, (-1.25, 1.35, 0.805), mat('cupY', '#f2c14e', 0.5))
    for i in range(5):
        cyl('pencil', 0.006, 0.18, (-1.25 + (i - 2) * 0.012, 1.35, 0.9), mat('pc%d' % i, ['#6049e8', '#e8558a', '#2b2160', '#3f8a4f', '#f4f1ea'][i], 0.5), rot=(math.radians((i - 2) * 6), 0, 0))
    # bayang daun (gobo)
    import random; random.seed(7)
    for i in range(40):
        sphere('gobo', 0.12, (random.uniform(-3, 1), random.uniform(-0.5, 2), random.uniform(3.2, 4.2)), mat('gob', '#000000', 1), (1.6, 0.6, 0.1))
    sun((38, 0, -35), 2.8, '#ffe6c4', 1.5)
    area((0, -1.2, 2.2), (0, 1.6, 0.9), 80, 3.5)
    camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); sc.collection.objects.link(cam); sc.camera = cam
    camd.dof.use_dof = True; camd.dof.aperture_fstop = 3.2
    tgt = bpy.data.objects.new('focus', None); sc.collection.objects.link(tgt); tgt.location = (0, 1.5, 0.95)
    camd.dof.focus_object = tgt
    sc.frame_start, sc.frame_end = 1, 82
    import json; CAM = json.load(open(C('cam.json')))
    camd.dof.aperture_fstop = 4.0
    for f in range(1, 83):
        K = CAM['s7'][f - 1]; cam.location = Vector(K['P']); look_at(cam, Vector(K['L'])); camd.lens = K['lens']
        tgt.location = K['L']; tgt.keyframe_insert('location', frame=f)
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f); camd.keyframe_insert('lens', frame=f)
    STILL = 40

out = C('plates/s%s/' % SHOT)
os.makedirs(out, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=C('shot%s.blend' % SHOT))
if MODE == 'still':
    FR = [int(x) for x in os.environ.get('FRAMES', str(STILL)).split(',')]
    for fr in FR:
        sc.frame_set(fr); sc.render.filepath = C('test_s%s_%03d.png' % (SHOT, fr))
        try: bpy.ops.render.render(write_still=True)
        except Exception as e:
            print('RETRY no-denoise', e); sc.cycles.use_denoising = False; bpy.ops.render.render(write_still=True)
else:
    step = int(os.environ.get('STEP', '1'))
    for fr in range(sc.frame_start, sc.frame_end + 1, step):
        p = os.path.join(out, '%04d.png' % fr)
        if os.path.exists(p): continue
        sc.frame_set(fr); sc.render.filepath = p
        try: bpy.ops.render.render(write_still=True)
        except Exception as e:
            print('RETRY no-denoise', e); sc.cycles.use_denoising = False; bpy.ops.render.render(write_still=True)
        print('FRAME_OK', fr, flush=True)
print('DONE_SHOT', SHOT)
