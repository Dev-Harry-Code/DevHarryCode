"""Normalize the supplied DEVHARRYCODE mesh and export Blender/Web assets.

The source OBJ already contains the extruded serif letterforms. This script
preserves that authored geometry, centers it, scales its largest dimension to
2 Blender units, assigns a polished chrome material, and writes editable and
web-ready formats from the same source.
"""

from pathlib import Path

import bpy
from mathutils import Matrix


ROOT = Path(__file__).resolve().parents[2]
SOURCE_DIR = Path(__file__).resolve().parent / "source"
SOURCE_OBJ = SOURCE_DIR / "devharrycode_source.obj"
OUTPUT_DIR = ROOT / "public" / "assets" / "brand-orbit"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
BLEND_PATH = Path(__file__).resolve().parent / "devharrycode_wordmark.blend"
OBJ_PATH = OUTPUT_DIR / "devharrycode.obj"
MTL_PATH = OUTPUT_DIR / "devharrycode.mtl"
STL_PATH = OUTPUT_DIR / "devharrycode.stl"
GLB_PATH = OUTPUT_DIR / "devharrycode.glb"
TARGET_SIZE = 2.0

if not SOURCE_OBJ.exists():
    raise FileNotFoundError(f"Expected supplied OBJ at {SOURCE_OBJ}")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (
        bpy.data.materials,
        bpy.data.curves,
        bpy.data.meshes,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)


def make_chrome_material():
    material = bpy.data.materials.new("Chrome")
    material.diffuse_color = (0.76, 0.81, 0.88, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0.76, 0.81, 0.88, 1.0)
    shader.inputs["Metallic"].default_value = 1.0
    shader.inputs["Roughness"].default_value = 0.085
    if "Coat Weight" in shader.inputs:
        shader.inputs["Coat Weight"].default_value = 0.42
    if "Coat Roughness" in shader.inputs:
        shader.inputs["Coat Roughness"].default_value = 0.045
    return material


def create_area_light(name, location, color, energy, size, size_y, target):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.energy = energy
    data.color = color
    data.size = size
    data.size_y = size_y
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


clear_scene()
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 48
scene.render.resolution_x = 1800
scene.render.resolution_y = 430
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.frame_start = 1
scene.frame_end = 90
scene.render.fps = 30
scene.world.use_nodes = True
world_bg = scene.world.node_tree.nodes.get("Background")
world_bg.inputs["Color"].default_value = (0.018, 0.023, 0.032, 1.0)
world_bg.inputs["Strength"].default_value = 0.42

# The source is Y-up with its front facing +Z. Importing into Blender's Z-up
# workspace rotates it into a conventional studio orientation; export converts
# back to Y-up for Three.js/glTF and the browser OBJ loader.
bpy.ops.wm.obj_import(filepath=str(SOURCE_OBJ), forward_axis="NEGATIVE_Z", up_axis="Y")
mesh_objects = [obj for obj in bpy.context.selected_objects if obj.type == "MESH"]
if not mesh_objects:
    raise RuntimeError("The supplied OBJ did not contain any mesh objects")

bpy.context.view_layer.objects.active = mesh_objects[0]
bpy.ops.object.join()
wordmark = bpy.context.object
wordmark.name = "DEVHARRYCODE | extruded serif chrome"
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.context.view_layer.update()

coords = [vertex.co.copy() for vertex in wordmark.data.vertices]
minimum = [min(point[axis] for point in coords) for axis in range(3)]
maximum = [max(point[axis] for point in coords) for axis in range(3)]
center = [(minimum[axis] + maximum[axis]) * 0.5 for axis in range(3)]
largest_dimension = max(maximum[axis] - minimum[axis] for axis in range(3))
if largest_dimension <= 0:
    raise RuntimeError("The supplied OBJ has empty bounds")

normalization = TARGET_SIZE / largest_dimension
wordmark.data.transform(
    Matrix.Scale(normalization, 4) @ Matrix.Translation((-center[0], -center[1], -center[2]))
)
wordmark.data.update()
wordmark.location = (0.0, 0.0, 0.0)
wordmark.rotation_euler = (0.0, 0.0, 0.0)
wordmark.scale = (1.0, 1.0, 1.0)
wordmark.data.name = "DEVHARRYCODE | normalized mesh"
wordmark.data.materials.clear()
chrome = make_chrome_material()
wordmark.data.materials.append(chrome)
wordmark.show_wire = False

# Scroll-driven pose study for editing in Blender. The web scene maps the same
# poses directly from scroll progress rather than playing a detached timeline.
scene.frame_set(1)
wordmark.location = (-0.55, 0.0, 0.0)
wordmark.rotation_euler = (0.0, 1.48, 0.0)
wordmark.keyframe_insert(data_path="location", frame=1)
wordmark.keyframe_insert(data_path="rotation_euler", frame=1)
scene.frame_set(44)
wordmark.location = (0.0, 0.0, 0.0)
wordmark.rotation_euler = (0.0, 0.0, 0.0)
wordmark.keyframe_insert(data_path="location", frame=44)
wordmark.keyframe_insert(data_path="rotation_euler", frame=44)
scene.frame_set(90)
wordmark.location = (0.0, 0.0, 0.0)
wordmark.rotation_euler = (-1.32, 0.0, 0.0)
wordmark.keyframe_insert(data_path="rotation_euler", frame=90)
scene.frame_set(44)

# Neutral studio strips create crisp reflections in Blender renders.
target = wordmark.location.copy()
create_area_light("Softbox | tall key", (-1.5, -2.0, 0.5), (0.84, 0.9, 1.0), 820, 0.16, 1.8, target)
create_area_light("Strip | cool rim", (1.2, -1.5, 0.2), (0.6, 0.74, 1.0), 1000, 0.08, 1.7, target)
create_area_light("Strip | white edge", (0.0, -1.8, 1.5), (1.0, 1.0, 1.0), 680, 1.6, 0.11, target)
create_area_light("Lower bounce", (0.0, -1.0, -1.1), (0.7, 0.78, 0.92), 520, 1.5, 0.09, target)

camera_data = bpy.data.cameras.new("Chrome wordmark camera")
camera = bpy.data.objects.new("Chrome wordmark camera", camera_data)
scene.collection.objects.link(camera)
camera.location = (0.0, -4.2, 0.0)
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Z").to_euler()
camera_data.type = "ORTHO"
camera_data.ortho_scale = 2.55
scene.camera = camera

# Save a clean editable Blender scene at the hero pose.
bpy.ops.object.select_all(action="DESELECT")
wordmark.select_set(True)
bpy.context.view_layer.objects.active = wordmark
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))

# Exports use one centered, origin-based mesh and the same material.
bpy.context.scene.frame_set(44)
wordmark.animation_data_clear()
wordmark.location = (0.0, 0.0, 0.0)
wordmark.rotation_euler = (0.0, 0.0, 0.0)
wordmark.scale = (1.0, 1.0, 1.0)
bpy.ops.object.select_all(action="DESELECT")
wordmark.select_set(True)
bpy.context.view_layer.objects.active = wordmark
bpy.ops.wm.obj_export(
    filepath=str(OBJ_PATH),
    export_selected_objects=True,
    export_materials=True,
    export_normals=True,
    forward_axis="NEGATIVE_Z",
    up_axis="Y",
    global_scale=1.0,
)
MTL_PATH.write_text(
    "# Neutral mirror chrome for DEVHARRYCODE\n"
    "newmtl Chrome\n"
    "Ka 0.760 0.810 0.880\n"
    "Kd 0.760 0.810 0.880\n"
    "Ks 1.000 1.000 1.000\n"
    "Ns 1000.000\n"
    "Ni 1.500\n"
    "d 1.000\n"
    "illum 3\n"
    "Pm 1.000\n"
    "Pr 0.085\n",
    encoding="utf-8",
)
bpy.ops.wm.stl_export(
    filepath=str(STL_PATH),
    export_selected_objects=True,
    forward_axis="NEGATIVE_Z",
    up_axis="Y",
    global_scale=1.0,
)
bpy.ops.export_scene.gltf(
    filepath=str(GLB_PATH),
    export_format="GLB",
    use_selection=True,
    export_animations=False,
    export_apply=True,
    export_yup=True,
)

print(f"Source OBJ: {SOURCE_OBJ}")
print(f"Normalized size: {TARGET_SIZE:.3f} units (largest dimension)")
print(f"Blender source: {BLEND_PATH}")
print(f"OBJ/MTL: {OBJ_PATH} / {MTL_PATH}")
print(f"STL: {STL_PATH}")
print(f"GLB: {GLB_PATH}")
