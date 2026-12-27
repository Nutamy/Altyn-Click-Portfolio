import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from asyk_shape import surface_nets
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
V, Fq = surface_nets(120)
print('verts', len(V), 'faces', len(Fq))
me = bpy.data.meshes.new('a'); me.from_pydata(V.tolist(), [], Fq.tolist()); me.update()
me.shade_smooth()
mat = bpy.data.materials.new('m'); mat.use_nodes = True
b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.83, .73, .58, 1); b.inputs['Roughness'].default_value = .42
me.materials.append(mat)
rots = [(0, 0, 0), (180, 0, 0), (0, 90, 0), (0, -90, 0), (90, 0, 0), (55, 20, 35)]
for i, r in enumerate(rots):
    o = bpy.data.objects.new('o%d' % i, me); bpy.context.collection.objects.link(o)
    o.rotation_euler = [math.radians(a) for a in r]; o.location = ((i % 3) * 2.3, -(i // 3) * 2.7, 0)
def light(loc, e, s):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s
    o = bpy.data.objects.new('l', l); o.location = loc; bpy.context.collection.objects.link(o)
    o.rotation_euler = (Vector((2.3, -1.3, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
light((-4, 4, 5), 900, 2); light((8, -4, 4), 160, 4)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.1, .12, .16, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 7.4
co = bpy.data.objects.new('c', cam); co.location = (2.3, -1.35, 12); bpy.context.collection.objects.link(co)
s = bpy.context.scene; s.camera = co; s.render.engine = 'BLENDER_EEVEE_NEXT'; s.render.resolution_x = 1300; s.render.resolution_y = 980
s.view_settings.view_transform = 'Standard'; s.render.filepath = out; bpy.ops.render.render(write_still=True)
