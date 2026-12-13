"""Render original editorial sculptures in Blender 4.3. See render-cinematic-rings.py for the studio shader."""
import math
import os
from pathlib import Path
import runpy
import sys

import bpy
from mathutils import Vector

studio = runpy.run_path(str(Path(__file__).with_name("render-cinematic-rings.py")))
color, material, area = (studio[key] for key in ("color", "material", "area"))


def ribbon(name, form, width, thickness, closed=True, steps=160, sides=32):
    count = steps if closed else steps + 1
    vertices, faces = [], []
    for i in range(count):
        u = i / steps
        center = Vector(form(u))
        tangent = (Vector(form(u+.0001)) - Vector(form(u-.0001))).normalized()
        across = tangent.cross(Vector((.04, 1, .06))).normalized()
        normal = across.cross(tangent).normalized()
        twist = .38 * math.sin(math.tau * u)
        axis = across * math.cos(twist) + normal * math.sin(twist)
        depth = -across * math.sin(twist) + normal * math.cos(twist)
        for j in range(sides):
            theta = math.tau*j/sides
            c, s = math.cos(theta), math.sin(theta)
            vertices.append(center + axis * math.copysign(abs(c)**.70, c) * width(u) + depth * math.copysign(abs(s)**.62, s) * thickness)
            if closed or i < steps:
                nxt, ridge = (i+1) % count, (j+1) % sides
                faces.append((i*sides+j, i*sides+ridge, nxt*sides+ridge, nxt*sides+j))
    if not closed:
        faces.extend([tuple(reversed(range(sides))), tuple(range(steps*sides, count*sides))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for face in mesh.polygons:
        face.use_smooth = len(face.vertices) == 4
    return obj


def slab(name, location, size, rotation, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name, obj.rotation_euler, obj.scale = name, rotation, size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    rounding = obj.modifiers.new("Polished edges", "BEVEL")
    rounding.width, rounding.segments = bevel, 6
    obj.modifiers.new("Planar reflections", "WEIGHTED_NORMAL")
    return obj


def build(page):
    sin, cos, tau, pi = math.sin, math.cos, math.tau, math.pi
    if page == "solutions":
        return [ribbon(f"Spectral fold {i}", lambda u: (3.85*(u-.5), .7*sin(tau*u+i*.38), 1.07*sin(tau*u-.75+i*.09)+.30*i), lambda u: .024+.31*sin(pi*u)**1.1, .063, False) for i in range(4)]
    if page == "industries":
        return [slab(f"Distribution billet {i}", ((i-1.5)*.81, (i-1.5)*.32, (i-1.5)*.5), (1.66, 1.64, .48), (.06,-.12,-.55), .18) for i in range(4)]
    if page == "audit":
        return [ribbon(f"Control layer {i}", lambda u: (1.58*cos(tau*u)+i*.12, .95*sin(tau*u), .64*sin(tau*u) + (i-1)*.62), lambda u: .18+.075*sin(tau*u+.5)**2, .14) for i in range(3)]
    if page == "showroom":
        # Five curved blades frame an exhibition aperture.
        def blade(u, i):
            angle = tau / 5 * i + .97 * (u-.5)
            r = 1.23 + .66*u
            return r*cos(angle), .60*sin(pi*u)-.22, r*sin(angle)
        return [ribbon(f"Aperture blade {i}", lambda u: blade(u, i), lambda u: .027+.32*sin(pi*u)**.65, .125, False) for i in range(5)]
    if page == "partnerships":
        return [ribbon(f"Joined strand {side}", lambda u: (3.65*(u-.5), side*.62*cos(tau*u-.7), side*.82*sin(pi*(2*u-.53))), lambda u: .033+.26*sin(pi*u)**.72, .12, False) for side in (-1, 1)]
    if page == "about":
        return [ribbon(f"Unfurling fold {i}", lambda u: (.82*cos(tau*.82*u+i*.4)+.48*(u-.5), .64*sin(tau*.82*u+i*.3), 3.4*(u-.5)), lambda u: .043+(.53-i*.10)*sin(pi*u)**.8, .10, False) for i in range(2)]
    if page == "contact":
        return [ribbon(f"Open bracket {side}", lambda u: (side*(1.55*sin(pi*u)**2 + .23), .50*sin(tau*u)*side, 2.92*(u-.5)), lambda u: .024+.28*sin(pi*u)**.67, .118, False) for side in (-1, 1)]
    raise ValueError(page)


def render(out, page, theme):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = int(os.environ.get("ALVOREM_ART_SAMPLES", "64"))
    scene.cycles.use_denoising = False
    scene.cycles.adaptive_threshold = .035
    scene.cycles.max_bounces = 4
    scene.render.resolution_x, scene.render.resolution_y = 840, 672
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("Studio ambience")
    world.use_nodes = True
    scene.world = world
    background = world.node_tree.nodes.get("Background")
    night = theme == "dark"
    background.inputs["Color"].default_value = (*color("534267" if night else "D9D4EF"), 1)
    background.inputs["Strength"].default_value = .31 if night else .71
    camera_data = bpy.data.cameras.new("Portrait")
    camera = bpy.data.objects.new("Portrait", camera_data)
    bpy.context.collection.objects.link(camera)
    camera.location = (1.6, -8.8, 2.85) if page in {"audit", "industries"} else (.78, -8.8, 1.42)
    camera.rotation_euler = (-camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type, camera_data.ortho_scale = "ORTHO", 4.92
    scene.camera = camera
    palette = [
        ("DEDBFF", "BCA2EA", "D6BAF0", "FFE7F1"),
        ("AEC7EC", "BAACEF", "E2B1E4", "EAD8FC"),
        ("D5B3EC", "E5C3EF", "C4BFF6", "E7EAFF"),
    ] if not night else [
        ("463180", "7945B3", "7A38A9", "DA95E4"),
        ("5949A5", "42217F", "513BA8", "AD9FFA"),
        ("62367C", "7634B4", "9764CE", "F2B1EF"),
    ]
    for i, obj in enumerate(build(page)):
        obj.data.materials.append(material(obj.name, palette[i % 3], .88 if night else .72, .21, 432 if night else 520))
    area("Large key", (-2.45, -2.6, 4), 550, 3.8, .84, "FFF0F9")
    area("Violet edge", (3.3, -.35, 2.7), 640 if night else 470, .82, 4, "E4A1FF" if night else "EAC5FF")
    area("Pearl fill", (.7, -5, .15), 72 if night else 175, 4, 3.2, "BBA7FF" if night else "DFECFF")
    area("Rose edge", (-2.65, 1.55, .4), 560, .7, 3.2, "F484D9" if night else "FFACE3")
    area("Blue edge", (1.3, 1.45, -2.55), 510, 3.25, .92, "9A95FF" if night else "A3C5FF")
    out.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(out / f"{page}-{theme}.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    target, page, theme = sys.argv[sys.argv.index("--") + 1:]
    render(Path(target), page, theme)
