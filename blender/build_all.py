"""Bangun semua model glTF ke public/models/.

    blender -b -P blender/build_all.py
    python blender/build_all.py          (butuh: pip install bpy)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import model_holder  # noqa: E402
import model_electrode  # noqa: E402
import model_machine  # noqa: E402
import model_joints  # noqa: E402
import model_anatomy  # noqa: E402
import model_weldmap  # noqa: E402
import model_procedure  # noqa: E402
import model_defects  # noqa: E402
import model_mig  # noqa: E402
import model_tig  # noqa: E402
import model_k3  # noqa: E402
import model_cutting  # noqa: E402

only = [a for a in sys.argv[1:] if not a.startswith("-") and not a.endswith(".py")]
for mod in (model_holder, model_electrode, model_machine, model_joints, model_anatomy, model_weldmap, model_procedure, model_defects, model_mig, model_tig, model_k3, model_cutting):
    name = mod.__name__.replace("model_", "")
    if only and name not in only:
        continue
    print("Membangun", name)
    mod.build()
