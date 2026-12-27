"""Generic standalone VR headset, three material meshes from distance fields. Lies on its back strap, visor up (+Z)."""
import bpy, sys, os, math
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import asyk_shape as A
from asyk_shape import smin, smax, ellipsoid, rbox
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def shell(x, y, z):
    zz = z + .16 * x * x                                              # visor wraps around the face
    d = rbox(x, y, zz, (0, 0, .36), (.92, .47, .27), .235)
    d = smax(d, -ellipsoid(x, y, zz, (0, -.52, .30), (.20, .17, .26)), .10)   # nose
    arm = rbox(abs(x), y, z, (.93, .03, .02), (.055, .085, .34), .05)
    return smin(d, arm, .09)
def gasket(x, y, z):
    zz = z + .16 * x * x
    d = rbox(x, y, zz, (0, 0, .06), (.80, .40, .14), .13)
    d = smax(d, -rbox(x, y, zz, (0, 0, -.02), (.66, .28, .16), .12), .05)
    d = smax(d, -ellipsoid(x, y, zz, (0, -.46, .06), (.19, .17, .30)), .07)
    for cx, cy in ((.74, .30), (-.74, .30), (.74, -.30), (-.74, -.30)):   # tracking cameras
        d = np.minimum(d, ellipsoid(x, y, zz, (cx * .92, cy, .585), (.052, .052, .030)))
    return d
def strap(x, y, z):
    t = np.sqrt((x / .97) ** 2 + ((z + .30) / .80) ** 2); ring = np.abs(t - 1) * .86 - .022
    side = np.maximum(ring, np.abs(y - .03) - .10); side = smax(side, z - .02, .03)
    top = np.maximum(np.abs(np.sqrt(((y - .10) / .62) ** 2 + ((z + .34) / .82) ** 2) - 1) * .7 - .020, np.abs(x) - .085); top = np.maximum(top, .02 - y); top = smax(top, z - .30, .03)
    return np.minimum(side, top)
for name, f, col, n in (('shell', shell, (.86, .87, .90), 5200), ('gasket', gasket, (.05, .05, .07), 3400), ('strap', strap, (.12, .10, .22), 3000)):
    A.sdf = f; V, F = A.surface_nets(190, (-1.15, -.80, -1.25), (1.15, .85, .80))
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); me.update(); me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); m = bpy.data.materials.new(name); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .35; me.materials.append(m)
    bpy.context.view_layer.objects.active = o; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, n / (len(F) * 2)); bpy.ops.object.modifier_apply(modifier='d'); o.data.shade_smooth()
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'headset.glb'), export_yup=False)
from mathutils import Vector
for i, loc in enumerate(((-3, 3, 5), (4, -3, 3))):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = (420, 150)[i]; l.size = 2; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
w = bpy.data.worlds.new('w'); s = bpy.context.scene; s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .2, .4, 1)
c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); c.data.lens = 60; c.location = (1.6, -4.2, 3.4); c.rotation_euler = (Vector((0, 0, -.1)) - c.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(c)
s.camera = c; s.render.engine = 'BLENDER_EEVEE_NEXT'; s.render.resolution_x = 900; s.render.resolution_y = 640; s.view_settings.view_transform = 'Standard'; s.render.filepath = os.path.join(out, 'headset.png'); bpy.ops.render.render(write_still=True)
