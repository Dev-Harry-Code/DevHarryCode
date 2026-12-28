"""Export the supplied Swinger chrome study as normalized web geometry."""

from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
BLEND_PATH = Path(__file__).resolve().parent / "devharrycode_swinger_chrome.blend"
OUTPUT_DIR = ROOT / "public" / "assets" / "brand-orbit"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
TARGET_SIZE = 2.0

bpy.ops.wm.open_mainfile(filepath=str(BLEND_PATH))
source = next((obj for obj in bpy.context.scene.objects if obj.type == "FONT" and "DEVHARRYCODE" in obj.name), None)
if source is None:
    raise RuntimeError("The supplied Blender scene has no DEVHARRYCODE text object")

# Convert a duplicate so the editable source remains typography inside Blender.
wordmark = source.copy()
wordmark.data = source.data.copy()
wordmark.name = "DEVHARRYCODE | normalized chrome mesh"
bpy.context.scene.collection.objects.link(wordmark)
bpy.ops.object.select_all(action="DESELECT")
wordmark.select_set(True)
bpy.context.view_layer.objects.active = wordmark
bpy.ops.object.convert(target="MESH")
wordmark = bpy.context.object
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

coordinates = [vertex.co.copy() for vertex in wordmark.data.vertices]
minimum = Vector(tuple(min(point[axis] for point in coordinates) for axis in range(3)))
maximum = Vector(tuple(max(point[axis] for point in coordinates) for axis in range(3)))
center = (minimum + maximum) * 0.5
largest_dimension = max(maximum[axis] - minimum[axis] for axis in range(3))
if largest_dimension <= 0:
    raise RuntimeError("The supplied text converted to an empty mesh")

normalization = TARGET_SIZE / largest_dimension
for vertex in wordmark.data.vertices:
    centered = (vertex.co - center) * normalization
    # Blender's text curve is XY-facing and Blender is Z-up. Rotate the mesh
    # into Blender's XZ plane before glTF's Z-up to Y-up conversion so the
    # exported face points toward the browser camera's +Z direction.
    vertex.co = (centered.x, -centered.z, centered.y)
wordmark.data.update()
wordmark.location = (0, 0, 0)
wordmark.rotation_euler = (0, 0, 0)
wordmark.scale = (1, 1, 1)

chrome = next((material for material in wordmark.data.materials if material), None)
if chrome is None:
    raise RuntimeError("The supplied wordmark has no chrome material")
chrome.use_nodes = True
shader = chrome.node_tree.nodes.get("Principled BSDF")
if shader:
    shader.inputs["Metallic"].default_value = 1.0
    shader.inputs["Roughness"].default_value = 0.045
    shader.inputs["Base Color"].default_value = (0.72, 0.78, 0.88, 1.0)

bpy.ops.object.select_all(action="DESELECT")
wordmark.select_set(True)
bpy.context.view_layer.objects.active = wordmark

bpy.ops.wm.obj_export(
    filepath=str(OUTPUT_DIR / "devharrycode.obj"),
    export_selected_objects=True,
    export_materials=True,
    export_normals=True,
    forward_axis="NEGATIVE_Z",
    up_axis="Y",
    global_scale=1.0,
)
(OUTPUT_DIR / "devharrycode.mtl").write_text(
    "# Supplied polished chrome wordmark\n"
    "newmtl Chrome\n"
    "Ka 0.720 0.780 0.880\n"
    "Kd 0.720 0.780 0.880\n"
    "Ks 1.000 1.000 1.000\n"
    "Ns 1000.000\nNi 1.500\nd 1.000\nillum 3\nPm 1.000\nPr 0.045\n",
    encoding="utf-8",
)
bpy.ops.wm.stl_export(
    filepath=str(OUTPUT_DIR / "devharrycode.stl"),
    export_selected_objects=True,
    forward_axis="NEGATIVE_Z",
    up_axis="Y",
    global_scale=1.0,
)
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT_DIR / "devharrycode.glb"),
    export_format="GLB",
    use_selection=True,
    export_animations=False,
    export_apply=True,
    export_yup=True,
)

print(f"Exported normalized {TARGET_SIZE:.1f}-unit wordmark to {OUTPUT_DIR}")
