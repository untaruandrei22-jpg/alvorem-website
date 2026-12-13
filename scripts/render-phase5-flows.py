"""Render Phase 5 data-flow artwork from editable geometry with Blender 4.3."""
from math import sin, cos, pi, tau
from pathlib import Path
import runpy
import sys

import bpy
from mathutils import Vector

studio = runpy.run_path(str(Path(__file__).with_name("render-cinematic-rings.py")))
color = studio["color"]
area = studio["area"]
slab = runpy.run_path(str(Path(__file__).with_name("render-page-sculptures.py")))["slab"]


def metal(name, swatch, roughness, transmission):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color(swatch), 1)
    mat.use_nodes = True
    pbr = mat.node_tree.nodes["Principled BSDF"]
    for key, value in {
        "Base Color": (*color(swatch), 1), "Metallic": .5, "Roughness": roughness,
        "Coat Weight": .62, "Coat Roughness": .17, "Transmission Weight": transmission, "IOR": 1.45,
        "Anisotropic": .28,
    }.items():
        pbr.inputs[key].default_value = value
    return mat


def stream(index, mode):
    points, quads = [], []
    steps = 245
    for i in range(steps + 1):
        u = i/steps
        start, end = (-3.72, 4.8) if mode == "home" else (-4.65, 4.65)
        x = start + (end - start)*u
        fold = u * 1.12
        if mode == "solutions":
            fold += .24*sin(pi*u)*sin(tau*u + index*.49)
        smoothing = max(0, 1-u/.84)**1.65
        swing = smoothing * (.8*sin(1.65*tau*fold + index*1.27) + .32*sin(2.45*tau*u - index*.7))
        z = swing + (index-2.5)*(.21 - .085*smoothing) + (.10 if mode == "home" else .23)*u
        y = smoothing * .64*cos(1.72*tau*u + index*.94) + (index-2.5) * .081
        twist = smoothing*(.69 + .51*sin(tau*u-index)) + .05*u
        width = (.128 + .055*sin(pi*u)) if mode == "home" else (.162 + .077*sin(pi*u))
        for sign, depth in ((-1,-1),(1,-1),(1,1),(-1,1)):
            points.append((x, y+sign*width*sin(twist)+depth*.018*cos(twist), z+sign*width*cos(twist)-depth*.018*sin(twist)))
        if i:
            a,b=(i-1)*4,i*4
            quads.extend((a+j,a+(j+1)%4,b+(j+1)%4,b+j) for j in range(4))
    quads.extend(((3,2,1,0),(steps*4,steps*4+1,steps*4+2,steps*4+3)))
    mesh = bpy.data.meshes.new(f"Stream {index}")
    mesh.from_pydata(points,[],quads)
    mesh.update()
    shape = bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(shape)
    for poly in mesh.polygons:
        poly.use_smooth = True
    bevel = shape.modifiers.new("Polished edges","BEVEL")
    bevel.width, bevel.segments = .021, 3
    return shape


def portal(mat):
    for x in (-.45,.58):
        piece=slab("Brass portal upright",(x,.29,.12),(.04,.04,2.38),(0,-.045,0),.017)
        piece.data.materials.append(mat)
    for z in (-1.07,1.31):
        piece=slab("Brass crosspiece",(.065,.29,z),(1.05,.05,.046),(0,0,0),.018)
        piece.data.materials.append(mat)


def documents(mat):
    positions=[(-4.3,-.25,-.68),(-4.03,-.52,.62),(-3.79,.21,1.0),(-3.43,-.45,-.04),(-4.54,.21,.03)]
    for i,position in enumerate(positions):
        rotation = (.70 + .18*i, -.60 + .23*i, -.10 + .14*i)
        shape=slab("Source folio",position,(.66,.47,.026),rotation,.012)
        shape.data.materials.append(mat)
        for j in range(3):
            line=slab("Folio engraving",(0,0,0),(.30-.04*j,.010,.008),(0,0,0),.003)
            line.parent=shape
            line.location=(-.06, .09-j*.085, .015)
            line.data.materials.append(mat)


def render(out,subject,theme):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = 72
    s.cycles.adaptive_threshold = .035
    s.cycles.use_denoising = False
    s.cycles.max_bounces = 4
    s.render.resolution_x,s.render.resolution_y = 1500,740
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "AgX"
    s.world = bpy.data.worlds.new("Soft studio")
    s.world.use_nodes = True
    lamp = s.world.node_tree.nodes["Background"]
    dark=theme == "dark"
    lamp.inputs["Color"].default_value = (*color("445466" if dark else "ECE7DE"), 1)
    lamp.inputs["Strength"].default_value = .36 if dark else .76
    data = bpy.data.cameras.new("Product field")
    camera = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(camera)
    camera.location = (1.14,-17.5,4.0)
    target=Vector((.12,0,.08))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z","Y").to_euler()
    data.type,data.ortho_scale = "ORTHO",10.45
    s.camera=camera
    colors = ("7E948F","A1B2BA","BBA17D","A79EAE","879C9A","A9ACB0") if dark else ("7C978C","587888","BDA585","A69AAE","7D9BA4","DDD4C4")
    for i,c in enumerate(colors):
        stream(i,subject).data.materials.append(metal(f"Ribbon {i}",c,.24,.14))
    if subject == "home":
        gold=metal("Champagne frame","D4B48D",.24,0)
        shader=gold.node_tree.nodes["Principled BSDF"]
        shader.inputs["Emission Color"].default_value=(*color("E3B28A"),1)
        shader.inputs["Emission Strength"].default_value=.21 if dark else .04
        portal(gold)
        documents(metal("Pearl source material","D6D0C6",.39,.04))
    area("Large silk key",(-2.8,-4.7,5.9),940,7.8,1.5,"FFF5ED")
    area("Warm rim",(.58,2.8,4.15),1050,5.7,1.25,"F4DABF")
    area("Blue edge",(2.7,.1,-2.5),780,5.0,1.2,"B4CADB")
    area("Side reflection",(-5.4,1.3,1.2),710,2.1,3.8,"EBEDF5")
    out.mkdir(parents=True,exist_ok=True)
    s.render.filepath=str(out/f"{subject}-{theme}.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    directory, subject, theme = sys.argv[sys.argv.index("--")+1:]
    render(Path(directory),subject,theme)
