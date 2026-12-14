"""Generate one VEYRA glTF asset in a fresh Blender background process.

Run from the repository root, for example
blender --background --factory-startup --python-exit-code 1 --python scripts/build_lineup.py -- lucent

Coordinates in metres. The nose is at negative X. Blender exports Z-up to glTF Y-up.
Body panels are sampled longitudinally and mirrored across the centre plane.
The wheel anchors and named materials follow ADR 0013.
"""

import os
import sys
from math import copysign, cos, exp, pi, sin, sqrt, tau
import bpy as b
from mathutils import Vector

slug = sys.argv[-1]
if not b.app.background or slug not in {"lucent", "meridian", "vesper"}:
    raise ValueError("Run Blender in background mode with a model name after --")
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene


def mat(name, h, m, r, a=1, light=None):
    t = b.data.materials.new(name)
    t.use_nodes = True
    p = t.node_tree.nodes.get("Principled BSDF").inputs
    p["Base Color"].default_value = [((v / 255 + 0.055) / 1.055) ** 2.4 for v in bytes.fromhex(h)] + [1]
    p["Metallic"].default_value = m
    p["Roughness"].default_value = r
    if a < 1:
        p["Alpha"].default_value = a
        t.surface_render_method = "BLENDED"
    if light:
        p["Emission Color"].default_value = (*light, 1)
        p["Emission Strength"].default_value = 3
    if name == "veyra_body":
        p["Coat Weight"].default_value = 0.65
        p["Coat Roughness"].default_value = 0.14
    return t


paint = mat("veyra_body", "1a1d21", 0.68, 0.23)
gold = mat("veyra_accent", "c8b48c", 0.9, 0.24)
glass = mat("Smoked crystal", "121820", 0.32, 0.1, 0.64)
dark = mat("Carbon", "111215", 0.35, 0.36)
black = mat("Shut lines", "050506", 0, 0.6)
tyre = mat("Rubber", "151517", 0, 0.59)
rim = mat("Forged alloy", "303136", 0.85, 0.26)
disc = mat("Carbon ceramic", "555354", 0.61, 0.43)
leather = mat("Taupe hide", "735c49", 0, 0.56)
white = mat("Porcelain LED", "f4f1ea", 0, 0.2, 1, (1, 0.79, 0.55))
red = mat("Ruby LED", "b01008", 0, 0.2, 1, (1, 0.012, 0.004))


def obj(name, data, parent=None):
    o = b.data.objects.new(name, data)
    sc.collection.objects.link(o)
    o.parent = parent
    return o


def surface(name, m, rows, rev=False, parent=None, loop=False):
    n = len(rows[0])
    faces = []
    for i in range(len(rows) - 1):
        for j in range(n if loop else n - 1):
            a = i * n + j
            c = i * n + (j + 1) % n
            f = [a, a + n, c + n, c]
            faces.append(f[::-1] if rev else f)
    d = b.data.meshes.new(name)
    d.from_pydata([point for row in rows for point in row], [], faces)
    d.update()
    for p in d.polygons:
        p.use_smooth = True
    d.materials.append(m)
    return obj(name, d, parent)


def seq(n):
    return [i / n for i in range(n + 1)]


def tube(name, m, path, r, parent=None):
    rows = []
    for i, p in enumerate(path):
        tangent = (Vector(path[min(i + 1, len(path) - 1)]) - Vector(path[max(0, i - 1)])).normalized()
        u = tangent.cross(Vector((0, 0, 1)) if abs(tangent.z) < 0.95 else Vector((0, 1, 0))).normalized()
        v = u.cross(tangent)
        rows.append([Vector(p) + r * (u * cos(t * pi / 4) + v * sin(t * pi / 4)) for t in range(8)])
    return surface(name, m, rows, True, parent, True)


def box(name, m, pos, size, r, parent=None, tilt=0):
    b.ops.mesh.primitive_cube_add(size=1)
    o = b.context.object
    o.name = name
    o.parent = parent
    o.location = pos
    o.dimensions = size
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler.y = tilt
    o.data.materials.append(m)
    mod = o.modifiers.new("Fillet", "BEVEL")
    mod.width = r
    mod.segments = 5
    mod.harden_normals = True
    return o


def g(x):
    return exp(-x * x)


suv = slug == "meridian"
gt = slug == "vesper"
# half length, wheel centres, rolling radius, ground clearance and deck height
L, axles, R, floor, H, base, tail, rise = {
    "lucent": (2.65, [-1.46, 1.78], 0.403, 0.14, 1.012, -1.145, 2.27, 0.447),
    "vesper": (2.46, [-1.32, 1.62], 0.398, 0.105, 0.93, -0.83, 2.18, 0.437),
    "meridian": (2.61, [-1.52, 1.68], 0.442, 0.213, 1.282, -1.29, 2.49, 0.537),
}[slug]


def width(x):
    return (
        (1.003 if suv else 0.958)
        + (0.058 if gt else 0.028) * g((x - axles[0]) / 0.68)
        + (0.086 if gt else 0.042) * g((x - axles[1]) / 0.74)
        - 0.087 * (x / L) ** 10
    )


def deck(x):
    return (
        H
        + 0.009 * x
        - (0.197 if suv else 0.267 if gt else 0.294) * max(0, -x / L) ** 4
        - 0.094 * max(0, x / L) ** 8
    )


def crown(x, t):
    # shoulder, twin hood creases and rounded side transition
    return (
        deck(x)
        - 0.013 * t * t
        + (0.052 if gt else 0.023) * t * t * (g((x - axles[0]) / 0.75) + g((x - axles[1]) / 0.78))
        + 0.017 * g((t - 0.68) / 0.075) * g((x + 1.83) / 0.65)
        - 0.07 * t**16
        - 0.05 * (1 - t**12) * abs(x / L) ** 28
    )


def X(x, t):
    return x + (0.32 if x < 0 else -0.24) * abs(x / L) ** 6 * (0.42 * t * t + 0.58 * t**7)


def top(x, t):
    return X(x, t), s * width(x) * t, crown(x, t)


def side(x, u):
    return (
        width(x)
        + 0.022 * sin(pi * u)
        - 0.056 * u**4
        - (0.054 if gt else 0.029) * g((u - 0.58) / 0.25) * g(x / 1.11)
        + 0.009 * g((u - 0.16) / 0.096)
        + 0.013 * g((u - 0.8) / 0.16) * g(x / 1.45)
    )


def flank(x, u):
    return X(x, 1), s * side(x, u), crown(x, 1) * (1 - u) + floor * u


archR = R + (0.046 if suv else 0.026)
xs = [-L + 2 * L * i / 164 for i in range(165)]
for a in axles:
    xs.extend(a + archR * cos(pi * i / 48) for i in range(49))
    xs.extend([a - archR - 0.001, a + archR + 0.001])
xs = sorted(set(round(x, 6) for x in xs))


def arch(x):
    d = min(abs(x - a) for a in axles)
    return R + sqrt(max(0, archR**2 - d * d)) if d <= archR + 0.000001 else floor


def pod(name, m, center, size):
    b.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, location=center)
    o = b.context.object
    o.name = name
    o.scale = size
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True


for s in [-1, 1]:
    rows = []
    for x in xs:
        h = crown(x, 1)
        end = (h - arch(x)) / (h - floor)
        rows.append([top(x, t) for t in seq(26)] + [flank(x, t * end) for t in seq(20)[1:]])
    body = surface("Coachwork", paint, rows, s < 0)
    # Analytic flank normals keep specular lines continuous over arch cutouts.
    normals = []
    for i, x in enumerate(xs):
        end = (crown(x, 1) - arch(x)) / (crown(x, 1) - floor)
        for j in range(len(rows[i])):
            if j < 27:
                normals.append(body.data.vertices[len(rows[i]) * i + j].normal.copy())
            else:
                u = (j - 26) / 20 * end
                dx = Vector(flank(x + 0.0001, u)) - Vector(flank(x - 0.0001, u))
                du = Vector(flank(x, u + 0.0001)) - Vector(flank(x, u - 0.0001))
                normals.append(dx.cross(du).normalized() * s)
    body.data.normals_split_custom_set_from_vertices(normals)
    edge = [row[-1] for row in rows]
    surface(
        "Wheel wells",
        black,
        [[(x, y, z), (x, s * 0.59, z), (x, s * 0.59, floor)] for x, y, z in edge],
        s < 0,
    )
    for a in axles:
        curve = [
            (x, y + s * 0.003, z)
            for x, y, z in edge
            if abs(x - X(a, 1)) < archR + 0.03 and z > floor + 0.001
        ]
        for i in [0, -1]:
            xx = a + (-1 if i == 0 else 1) * archR
            curve.insert(0 if i == 0 else len(curve), flank(xx, 1))
        tube("Arch bead", dark if suv else paint, curve, 0.031 if suv else 0.01)
        tube("Arch seal", black, [(xx, y, zz - 0.012) for xx, y, zz in curve], 0.009)
    for front in [True, False]:
        x = -L if front else L

        def endpt(t, u):
            k = 0.086 * u + 0.048 * sin(pi * u) - 0.018 * sin(2 * pi * u)
            return (
                X(x, t) - copysign(k * (1 - t**4), x),
                s * t * side(x, u),
                crown(x, t) * (1 - u) + floor * u,
            )

        surface("Fascia", paint, [[endpt(t, u) for u in seq(18)] for t in seq(40)], (s < 0) == front)
        z = deck(x) - 0.079

        def lamp(t):
            if t <= 1:
                p = endpt(t, (crown(x, t) - z) / (crown(x, t) - floor))
                return p[0] + copysign(0.004, x), p[1], z
            xx = x + (0.42 if front else -0.30) * (t - 1)
            return flank(xx, (crown(xx, 1) - z - 0.042 * (t - 1) ** 2) / (crown(xx, 1) - floor))

        line = [lamp(2 * u) for u in seq(96)]
        tube("Optic housing", black, line, 0.023)
        tube(
            "Light blade",
            white if front else red,
            [
                (xx + copysign(0.024 * (1 - u**8), x), y + s * 0.024 * u**4, zz)
                for (xx, y, zz), u in zip(line, [min(1, i / 48) for i in range(97)])
            ],
            0.011,
        )

        def lip(t, u):
            h = floor + 0.028 + (0.135 if front else 0.173) * (1 - t**5)
            z = floor - 0.009 + (h - floor + 0.009) * u
            p = endpt(t, (crown(x, t) - z) / (crown(x, t) - floor))
            return p[0] + copysign(0.009 + 0.072 * (1 - u) ** 2, x), p[1] + s * 0.007 * t, z

        surface("Venturi", black, [[lip(t, u) for u in seq(6)] for t in seq(32)], (s > 0) == front)
        tube("Splitter", rim, [lip(t, 0) for t in seq(48)], 0.016)
        tube("Diffuser edge", dark, [lip(t, 1) for t in seq(48)], 0.013)
        if suv and front:
            path = [endpt(0.946, 0.24 + 0.51 * u) for u in seq(24)]
            tube("Air curtain", black, path, 0.039)
            tube("Vertical blade", white, [(xx - 0.027, y + s * 0.028, zz) for xx, y, zz in path], 0.009)
    tube(
        "Hood seam",
        black,
        [top(-L + 0.14 + (L + base + 0.01) * t, 0.64 + 0.074 * t) for t in seq(48)],
        0.0024,
    )

    def sill(t, u):
        xx = axles[0] + archR + (axles[1] - axles[0] - 2 * archR) * t
        h = 0.047 + (0.10 if gt else 0.054) * sin(pi * t) ** 0.8
        return xx, s * (side(xx, 1) + 0.045 * sin(pi * u) + 0.029 * u), floor - 0.009 + u * h

    surface("Sill", dark, [[sill(t, u) for u in seq(9)] for t in seq(42)], s > 0)
    tube("Sill inlay", rim, [sill(t, 0.85) for t in seq(48)], 0.006)

    # Panoramic canopy. A superellipse section gives a broad floating roof.
    def cabin(t, a):
        x = base + (tail - base) * t
        h = (1 - (1 - t) ** 5) * (1 - t**10) if suv else sin(pi * t) ** 1.13 * (1.21 - 0.42 * t)
        h *= rise
        y = (0.885 if suv else 0.844) * sin(a) * (1 - 0.16 * h / rise * max(0, cos(a)) ** 0.5)
        x += sin(a) ** 4 * (0.224 * (1 - t) ** 4 - 0.151 * t**5)
        return x, s * y, crown(x, y / width(x)) - 0.012 + h * max(0, cos(a)) ** 0.325

    roof = 1.035
    edgeAngle = pi / 2

    def shell(name, m, t0, t1, lo, hi, steps, divs):
        surface(
            name,
            m,
            [
                [cabin(t0 + (t1 - t0) * t, lo + (hi - lo) * (1 - (1 - a) ** 3)) for a in seq(divs)]
                for t in seq(steps)
            ],
            s < 0,
        )

    shell("Panorama", glass, 0, 1, 0, roof, 82, 20)
    shell("Windows", glass, 0, 0.91 if suv else 1, roof, edgeAngle, 82, 18)
    rail = [cabin(t, roof) for t in seq(100)]
    tube("Cantrail", paint, rail, 0.029)
    tube("Polished edge", gold, [(xx, y + 0.023 * s, zz + 0.01) for xx, y, zz in rail], 0.0045)
    tube("Beltline", rim, [cabin(t, edgeAngle - 0.0002) for t in seq(92)], 0.009)
    for t in ([0.51] if gt else [0.412, 0.748] if suv else [0.432, 0.742]):
        tube(
            "Pillar",
            dark,
            [cabin(t + 0.026 * u, edgeAngle - (edgeAngle - roof) * u**3) for u in seq(22)],
            0.022,
        )
    if suv:
        shell("D pillar", paint, 0.91, 1, roof, edgeAngle, 14, 16)

    forward = base + 0.32
    mid = base + (tail - base) * (0.41 if suv else 0.43)
    rear = axles[1] - 0.314
    for xx in ([forward, mid] if gt else [forward, mid, rear]):

        def seam(u):
            x = xx - (0.163 * u**1.45 if xx == rear else 0.022 * sin(pi * u))
            return flank(x, u)

        tube("Door reveal", black, [seam(u * 0.91) for u in seq(42)], 0.0026)
        tube("Door cap", black, [top(xx, 0.88 + 0.12 * u) for u in seq(12)], 0.0025)
        if xx != forward:
            handle = [flank(xx - 0.29 + 0.187 * u, 0.128) for u in seq(12)]
            tube("Recess", dark, handle, 0.013)
            tube("Handle", paint, [(x, y + s * 0.008, z) for x, y, z in handle], 0.011)
    mirror = base + 0.455
    tube(
        "Mirror stalk",
        dark,
        [(mirror + 0.077 * u, s * (0.828 + 0.198 * u), H + 0.061 * u) for u in seq(12)],
        0.026,
    )
    pod("Mirror", paint, (mirror + 0.095, s * 1.012, H + 0.091), (0.119, 0.142, 0.05))
    pod("Mirror base", dark, (mirror + 0.098, s * 1.012, H + 0.064), (0.12, 0.144, 0.034))
    pod("Mirror glass", rim, (mirror + 0.183, s * 1.022, H + 0.087), (0.042, 0.109, 0.038))
    for seat in ([0.36, 1.22] if gt else [-0.085, 0.86, 1.68] if suv else [0.078, 1.04]):
        box("Seat", leather, (seat, s * 0.374, H - 0.076), (0.208, 0.48, 0.503), 0.1, None, 0.22)
        box(
            "Headrest",
            leather,
            (seat + 0.061, s * 0.374, H + 0.181),
            (0.156, 0.269, 0.186),
            0.071,
            None,
            0.18,
        )
box("Belly pan", dark, (0, 0, floor + 0.019), (2 * L - 0.371, 1.39, 0.065), 0.03)
box("Dash", dark, (base + 0.21, 0, H - 0.028), (0.38, 1.39, 0.115), 0.052)
tube(
    "Steering",
    dark,
    [
        (base + 0.51 + 0.05 * cos(a * tau), -0.37 + 0.165 * sin(a * tau), H + 0.15 * cos(a * tau))
        for a in seq(48)
    ],
    0.017,
)
# Turbine blades and turned parts share the Aeon wheel profile at each axle.
for a in axles:
    for s in [-1, 1]:
        anchor = obj("veyra_wheel_" + ("f" if a < 0 else "r") + ("l" if s < 0 else "r"), None)
        anchor.location = (a, s * (width(a) - 0.147 * R / 0.395), R)
        anchor.scale = (R / 0.395,) * 3

        def lathe(name, m, prof, n=72):
            surface(
                name,
                m,
                [[(r * cos(t * tau), s * y, r * sin(t * tau)) for t in seq(n)[:-1]] for y, r in prof],
                s < 0,
                anchor,
                True,
            )

        lathe(
            "Tire",
            tyre,
            [(-0.14, 0.324), (-0.15, 0.353), (-0.144, 0.376), (-0.124, 0.391), (-0.104, 0.395)]
            + [
                (y + v, r)
                for y in [-0.08, -0.025, 0.025, 0.08]
                for v, r in [(-0.005, 0.395), (-0.003, 0.389), (0.003, 0.389), (0.005, 0.395)]
            ]
            + [
                (0.104, 0.395),
                (0.124, 0.391),
                (0.144, 0.376),
                (0.15, 0.354),
                (0.148, 0.324),
                (-0.14, 0.324),
            ],
        )
        lathe(
            "Barrel",
            rim,
            [
                (-0.14, 0.326),
                (0.15, 0.33),
                (0.155, 0.32),
                (0.142, 0.306),
                (-0.14, 0.306),
                (-0.14, 0.326),
            ],
        )
        lathe("Diamond cut", gold, [(0.149, 0.331), (0.155, 0.33), (0.156, 0.326), (0.153, 0.324)])
        lathe(
            "Brake",
            disc,
            [(-0.02, 0.001), (-0.02, 0.254), (0.006, 0.263), (0.026, 0.255), (0.026, 0.001)],
        )
        box("Caliper", rim, (0.215, s * 0.023, 0), (0.091, 0.106, 0.23), 0.028, anchor)
        lathe("Hub", dark, [(0, 0.061), (0.149, 0.061), (0.167, 0.05), (0.17, 0.001)])
        lathe("Hub ring", gold, [(0.165, 0.051), (0.168, 0.05), (0.169, 0.048)])
        for j in range(10):

            def blade(u, t):
                r = 0.052 + 0.269 * u
                v = (j + 0.83 * u**1.55 + t * (0.93 - 0.19 * u)) * tau / 10
                return (
                    r * cos(v),
                    s * (0.118 + 0.043 * sin(t * pi) + 0.021 * u - 0.029 * t),
                    r * sin(v),
                )

            for lo, hi, m in [(0, 0.43, gold), (0.43, 1, rim)]:
                surface(
                    "Turbine",
                    m,
                    [[blade(u, lo + (hi - lo) * t) for t in seq(4)] for u in seq(14)],
                    s > 0,
                    anchor,
                )
# Merge static panels per material. Each wheel remains independently addressable.
groups = {}
for ob in sc.objects:
    if ob.type == "MESH" and ob.name.startswith(
        (
            "Turbine",
            "Hub",
            "Barrel",
            "Diamond",
            "Arch",
            "Door",
            "Cantrail",
            "Strake",
            "Coachwork",
            "Fascia",
            "Sill",
            "Splitter",
            "Venturi",
            "Diffuser",
            "Light",
            "Optic",
            "Wheel wells",
        )
    ):
        groups.setdefault((ob.parent, ob.data.materials[0]), []).append(ob)
for group in groups.values():
    if len(group) < 2:
        continue
    b.ops.object.select_all(action="DESELECT")
    for ob in group:
        ob.select_set(True)
    b.context.view_layer.objects.active = group[0]
    b.ops.object.join()
b.ops.export_scene.gltf(
    filepath=os.path.abspath(f"public/media/models/{slug}/{slug}.glb"),
    export_apply=True,
    export_yup=True,
)
