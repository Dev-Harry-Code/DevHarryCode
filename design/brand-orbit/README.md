# DEVHARRYCODE chrome wordmark

The selected design is the supplied Swinger chrome study. Its editable Blender
source is `devharrycode_swinger_chrome.blend`; the typography remains editable
as a text curve in that file, and its font data is packed into the project file.
The website loads the normalized mesh exported from that same Blender scene.

The source OBJ already contains the extruded serif letterforms shown in the
reference. The Blender script keeps those authored contours and normals,
assigns a reflective chrome material, centers the mesh, and normalizes its
largest dimension to `2.0` units.

## Inputs and outputs

- `source/devharrycode_source.obj` and `source/devharrycode.mtl` are the
  preserved input mesh and material.
- `devharrycode_swinger_chrome.blend` is the selected editable Blender scene
  with chrome material, studio strip lights, camera, and packed font data.
- `devharrycode_wordmark.blend` and `source/` preserve the earlier serif study.
- `public/assets/brand-orbit/devharrycode.obj`, `.mtl`, `.stl`, and `.glb` are
  generated exports. The website loads the GLB; OBJ/MTL and STL are available
  for other mesh tools.

## Regenerate

With Blender 5.2 or newer installed, run from the repository root to regenerate
the selected Swinger model and its OBJ/MTL, STL, and GLB exports:

```powershell
blender --background --python design/brand-orbit/export_swinger_wordmark.py
```

The source `.blend` stays editable; the export script duplicates its text,
converts only that duplicate to a normalized mesh, and leaves the Blender scene
unchanged.
