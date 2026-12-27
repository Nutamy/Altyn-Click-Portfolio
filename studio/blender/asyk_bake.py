"""High-res bone -> low-poly GLBs + normal map + mask map (AO, edge wear, pores). Also rest poses for the four sides."""
import bpy, bmesh, sys, os, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from asyk_shape import surface_nets, sdf
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e: print('cpu', e)

def obj(name, V, F):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); me.update(); me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
hi = obj('hi', *surface_nets(230)); lo = obj('lo', *surface_nets(110))
def only(o):
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def decimate(o, n):
    only(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / (len(o.data.polygons) * 2); m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='d'); o.data.shade_smooth()
def curvature(V, r):
    dirs = np.array([(i, j, k) for i in (-1, 0, 1) for j in (-1, 0, 1) for k in (-1, 0, 1) if (i, j, k) != (0, 0, 0)], float); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    return sum(sdf(*(V + d * r).T) for d in dirs) / len(dirs)
hv = np.empty(len(hi.data.vertices) * 3); hi.data.vertices.foreach_get('co', hv); cv = curvature(hv.reshape(-1, 3), .07); print('curv', np.percentile(cv, [2, 25, 50, 75, 90, 98]).round(4))
at = hi.data.attributes.new('curv', 'FLOAT', 'POINT'); lo_, hi_ = np.percentile(cv, [62, 97]); at.data.foreach_set('value', np.clip((cv - lo_) / (hi_ - lo_), 0, 1).astype(np.float32))
decimate(lo, 7000)
only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=0.012, area_weight=0.3); bpy.ops.object.mode_set(mode='OBJECT')

def nodes(mat): mat.use_nodes = True; return mat.node_tree
mh = bpy.data.materials.new('hi'); nt = nodes(mh); N = nt.nodes; L = nt.links; N.clear()
def new(t, **k):
    n = N.new(t)
    for a, v in k.items(): setattr(n, a, v)
    return n
O = new('ShaderNodeOutputMaterial'); D = new('ShaderNodeBsdfDiffuse'); tc = new('ShaderNodeTexCoord')
def tex(t, scale, **inp):
    n = new(t); L.new(tc.outputs['Object'], n.inputs['Vector']); n.inputs['Scale'].default_value = scale
    for k, v in inp.items(): n.inputs[k].default_value = v
    return n
def math_(op, a, b, clamp=False):
    n = new('ShaderNodeMath', operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: L.new(v, n.inputs[i])
    return n.outputs[0]
def ramp(v, a, b):
    n = new('ShaderNodeMapRange', clamp=True, interpolation_type='SMOOTHSTEP'); L.new(v, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
# relief: soft casting waves, pores, hand scratches
wave = tex('ShaderNodeTexNoise', 5.5, Detail=3.0).outputs[0]
vor = tex('ShaderNodeTexVoronoi', 34).outputs['Distance']
patch = ramp(tex('ShaderNodeTexNoise', 3.2, Detail=2.0).outputs[0], .50, .66)
pores = math_('MULTIPLY', math_('SUBTRACT', 1.0, ramp(vor, .08, .30)), patch)
grain = tex('ShaderNodeTexNoise', 60, Detail=4.0).outputs[0]
mp = new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); mp.inputs['Rotation'].default_value = (.4, .7, .3); mp.inputs['Scale'].default_value = (3, 90, 60)
sn = new('ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 1.0; L.new(mp.outputs[0], sn.inputs['Vector'])
scr = ramp(sn.outputs[0], .70, .74)
h = math_('ADD', math_('MULTIPLY', wave, .022), math_('MULTIPLY', grain, .0016))
h = math_('SUBTRACT', h, math_('MULTIPLY', pores, .012)); h = math_('SUBTRACT', h, math_('MULTIPLY', scr, .0022))
bmp = new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 1; bmp.inputs['Distance'].default_value = 1; L.new(h, bmp.inputs['Height'])
L.new(bmp.outputs[0], D.inputs['Normal'])
# masks
ao = new('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = .55
at_ = new('ShaderNodeAttribute', attribute_name='curv'); wear = ramp(at_.outputs['Fac'], .05, .95)
wear = math_('MULTIPLY', wear, ramp(tex('ShaderNodeTexNoise', 9, Detail=5.0).outputs[0], .26, .58))
cmb = new('ShaderNodeCombineColor'); L.new(ao.outputs['AO'], cmb.inputs[0]); L.new(wear, cmb.inputs[1]); L.new(math_('MAXIMUM', pores, math_('MULTIPLY', scr, .6)), cmb.inputs[2])
em = new('ShaderNodeEmission'); L.new(cmb.outputs[0], em.inputs[0])
hi.data.materials.append(mh)

ml = bpy.data.materials.new('asyk'); nl = nodes(ml); lo.data.materials.append(ml); img = nl.nodes.new('ShaderNodeTexImage'); nl.nodes.active = img
sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = .05; sc.render.bake.max_ray_distance = .12; sc.render.bake.margin = 12
def bake(name, kind, samples, link):
    im = bpy.data.images.new(name, 1024, 1024, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; img.image = im
    L.new(link, O.inputs['Surface']); sc.cycles.samples = samples
    only(hi); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    bpy.ops.object.bake(type=kind); im.filepath_raw = os.path.join(out, name + '.png'); im.file_format = 'PNG'; im.save()
bake('asyk_n', 'NORMAL', 8, D.outputs[0]); bake('asyk_m', 'EMIT', 48, em.outputs[0])
nl.nodes.remove(img)

# rest poses: which convex-hull facet each side lies on
bm = bmesh.new(); bm.from_mesh(lo.data); hull = bmesh.ops.convex_hull(bm, input=bm.verts)
fs = [(f.normal.copy(), f.calc_area(), f.calc_center_median().dot(f.normal)) for f in hull['geom'] if isinstance(f, bmesh.types.BMFace)]
poses = {}
for name, d in dict(alshy=(-1, 0, 0), tayke=(1, 0, 0), buk=(0, 0, 1), shik=(0, 0, -1), ompy=(0, -1, 0)).items():
    d = Vector(d); best = max((f for f in fs if f[0].dot(d) > .86), key=lambda f: sum(g[1] for g in fs if g[0].dot(f[0]) > .995) * f[0].dot(d) ** 4, default=None)
    n = sum((g[0] * g[1] for g in fs if g[0].dot(best[0]) > .995), Vector()).normalized() if best else d
    hgt = max(v.co.dot(n) for v in lo.data.vertices); poses[name] = dict(down=[round(c, 4) for c in n], h=round(hgt, 4)); print(name, poses[name])
json.dump(poses, open(os.path.join(out, 'asyk_poses.json'), 'w'))

def exp(o, name):
    only(o); bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), use_selection=True, export_materials='NONE', export_yup=False, export_tangents=False)
exp(lo, 'asyk')
sm = lo.copy(); sm.data = lo.data.copy(); bpy.context.collection.objects.link(sm); decimate(sm, 1300); print('small', len(sm.data.polygons)); exp(sm, 'asyk_s')
