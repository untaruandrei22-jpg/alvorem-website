"""Render ALVOREM's original hero sculpture with Blender 4.3, outside the browser."""

import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Vector


def color(hex_value):
    values = (int(hex_value[i:i + 2], 16) / 255 for i in range(0, 6, 2))
    return tuple(value / 12.92 if value < .04045 else ((value + .055) / 1.055) ** 2.4 for value in values)


def ring(name, x, tilt, roll, phase):
    length_steps, tube_steps = 224, 56
    rotation = Euler((tilt, roll, .03), "XYZ").to_matrix()
    verts, faces = [], []
    for i in range(length_steps):
        t = i * math.tau / length_steps
        radius = 1.17 * (1 + .055 * math.cos(2 * t + phase))
        radial = Vector((math.cos(t), 0, math.sin(t)))
        normal = Vector((0, -1, 0))
        twist = .39 * math.sin(t * 2 + phase) + .25 * math.cos(t + phase)
        side = radial * math.cos(twist) + normal * math.sin(twist)
        depth = -radial * math.sin(twist) + normal * math.cos(twist)
        tube = .27 * (1 + .13 * math.cos(2 * t + phase))
        center = radius * radial
        for j in range(tube_steps):
            angle = j * math.tau / tube_steps
            width, height = math.cos(angle), math.sin(angle)
            width = math.copysign(abs(width) ** .82, width)
            height = math.copysign(abs(height) ** .87, height)
            point = center + side * width * tube * 1.12 + depth * height * tube * .81
            verts.append(rotation @ point + Vector((x, 0, 0)))
            near = i * tube_steps + j
            next_ring = (i + 1) % length_steps * tube_steps
            around = (j + 1) % tube_steps
            faces.append((near, next_ring + j, next_ring + around, i * tube_steps + around))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for poly in mesh.polygons:
        poly.use_smooth = True
    return obj


def material(name, colors, metallic, roughness, film):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    anisotropy = shader.inputs.get("Anisotropic")
    if anisotropy:
        anisotropy.default_value = .25
    shader.inputs["IOR"].default_value = 1.47
    shader.inputs["Coat Weight"].default_value = .83
    shader.inputs["Coat Roughness"].default_value = .11
    shader.inputs["Thin Film IOR"].default_value = 1.37
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.05
    noise.inputs["Detail"].default_value = 1.3
    ramp = nodes.new("ShaderNodeValToRGB")
    for i, (stop, shade) in enumerate(zip((.23, .42, .58, .77), colors)):
        mark = ramp.color_ramp.elements[i] if i < 2 else ramp.color_ramp.elements.new(stop)
        mark.position = stop
        mark.color = (*color(shade), 1)
    ramp.color_ramp.interpolation = "EASE"
    links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
    thickness = nodes.new("ShaderNodeMapRange")
    thickness.inputs["To Min"].default_value = film - 160
    thickness.inputs["To Max"].default_value = film + 170
    links.new(noise.outputs["Fac"], thickness.inputs["Value"])
    links.new(thickness.outputs["Result"], shader.inputs["Thin Film Thickness"])
    return mat


def area(name, location, energy, size, size_y, shade):
    data = bpy.data.lights.new(name, "AREA")
    data.shape, data.size, data.size_y = "RECTANGLE", size, size_y
    data.energy, data.color = energy, color(shade)
    lamp = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(lamp)
    lamp.location = location
    lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()
    return lamp


def main(output):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = int(os.environ.get("ALVOREM_RING_SAMPLES", "160"))
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 5
    scene.render.resolution_x, scene.render.resolution_y = 1200, 900
    scene.render.resolution_percentage = int(os.environ.get("ALVOREM_RING_RESOLUTION", "100"))
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("Studio ambience")
    world.use_nodes = True
    scene.world = world
    background = world.node_tree.nodes.get("Background")
    camera_data = bpy.data.cameras.new("Portrait")
    camera = bpy.data.objects.new("Portrait", camera_data)
    bpy.context.collection.objects.link(camera)
    camera.location = (1.28, -8.6, 2.1)
    camera.rotation_euler = (-camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type, camera_data.ortho_scale = "ORTHO", 4.66
    scene.camera = camera
    pearl = ring("Pearl link", -.69, -.24, -.18, .5)
    violet = ring("Violet link", .69, .66, -.18, 2.0)
    top = area("Pearl strip", (-2.5, -2.4, 4), 450, 3.5, .86, "FFF6FC")
    rim = area("Lavender rim", (3.4, -.1, 2.0), 520, .78, 4, "CAAEFF")
    fill = area("Opal fill", (.7, -5, .1), 110, 4, 2.8, "C5CDFF")
    edge = area("Rose edge", (-2.2, 1.4, .4), 450, 1, 3.1, "F68BDA")
    low = area("Blue kicker", (1.4, 1.3, -2.5), 500, 3, 1.05, "819BFF")
    output.mkdir(parents=True, exist_ok=True)
    for theme in ("dark", "light"):
        if theme == "dark":
            background.inputs["Color"].default_value = (*color("4F4069"), 1)
            background.inputs["Strength"].default_value = .36
            palette = (("745BC1", "3B1885", "6D38B9", "CF9AF4"), ("3A2379", "6A287F", "662DAD", "DF90D7"))
            energy, film, metal = (590, 640, 105, 520, 510), 440, (.87, .92)
            light_colors = ("FFF1FD", "E9A3FF", "B59CFF", "F68BDA", "9685FF")
        else:
            background.inputs["Color"].default_value = (*color("D3CAE8"), 1)
            background.inputs["Strength"].default_value = .61
            palette = (("DAE0FF", "B8A0DD", "E3BDF1", "F9E8ED"), ("BABDF4", "A090EB", "CCACEF", "EDD1F1"))
            energy, film, metal = (485, 480, 185, 395, 370), 510, (.65, .75)
            light_colors = ("FFF0FA", "ECB7FE", "D6E8FF", "FFA7DF", "92BAFF")
        for lamp, power, shade in zip((top, rim, fill, edge, low), energy, light_colors):
            lamp.data.energy = power
            lamp.data.color = color(shade)
        for obj, swatches, m in zip((pearl, violet), palette, metal):
            obj.data.materials.clear()
            obj.data.materials.append(material(f"{obj.name} — {theme}", swatches, m, .205, film))
        scene.render.filepath = str(output / f"rings-{theme}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main(Path(sys.argv[sys.argv.index("--") + 1]).resolve())
