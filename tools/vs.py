#!/usr/bin/env python3
"""video-studio: render every shot of a shots.yaml with the right renderer, then assemble.

Usage:
  python3 tools/vs.py build   path/to/shots.yaml      # render changed shots + assemble
  python3 tools/vs.py render  path/to/shots.yaml [ids...]
  python3 tools/vs.py assemble path/to/shots.yaml
  python3 tools/vs.py contact path/to/shots.yaml      # contact sheet of every shot

Renderers (shot.type):
  footage      FFmpeg: trim, speed, cover-crop to 1920x1080, grade preset
  still        FFmpeg: Ken Burns move over an image, grade preset
  paper        Remotion "Paper" composition, elements from the shot
  remotion     any Remotion composition by id (shot.comp) with shot.props
  hyperframes  a HyperFrames registry block (shot.block) or a custom html (shot.html)
  map          Remotion "Map": animated paper-archive map (Natural Earth borders), see docs/map.md

Sound effects: map shots get automatic cues (camera move -> whoosh, region -> pop, river/route -> swish,
pin -> pop, temp -> thud); any shot can add `sfx: [{t, sound, vol}]` or turn them off with `sfx: false`.

Every shot is rendered to cache/<id>-<hash>.mp4 (1920x1080, 30 fps, silent);
a shot is re-rendered only when its spec or source files change.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).parent))
from grades import GRADES  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
W, H, FPS = 1920, 1080, 30
HF = ["npx", "--prefix", str(ROOT), "hyperframes"]
CHROME = os.environ.get("REMOTION_CHROME", "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell")


def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        raise RuntimeError(f"{cmd[0]} failed:\n{r.stderr[-2000:]}")
    return r.stdout


class Project:
    def __init__(self, path: str):
        self.file = Path(path).resolve()
        self.dir = self.file.parent
        self.spec = yaml.safe_load(self.file.read_text())
        self.assets = self.dir / self.spec.get("assets", "assets")
        self.cache = self.dir / "cache"
        self.out = self.dir / "out"
        self.cache.mkdir(exist_ok=True)
        self.out.mkdir(exist_ok=True)
        self.shots = self.spec["shots"]

    def src(self, name: str) -> Path:
        p = Path(name)
        return p if p.is_absolute() else self.assets / p

    def shot_hash(self, s: dict) -> str:
        h = hashlib.sha1(json.dumps(s, sort_keys=True).encode())
        for k in ("src",):
            if k in s and self.src(s[k]).exists():
                st = self.src(s[k]).stat()
                h.update(f"{st.st_size}:{st.st_mtime}".encode())
        if "under" in s and self.src(s["under"]["src"]).exists():
            h.update(str(self.src(s["under"]["src"]).stat().st_mtime).encode())
        for e in s.get("elements", []):
            if "src" in e and self.src(e["src"]).exists():
                h.update(str(self.src(e["src"]).stat().st_mtime).encode())
        return h.hexdigest()[:10]

    def shot_path(self, s: dict) -> Path:
        return self.cache / f"{s['id']}-{self.shot_hash(s)}.mp4"


# ---------- FFmpeg renderers ----------

def grade_chain(s):
    g = s.get("grade", "natural")
    return GRADES.get(g, g)


def render_footage(p: Project, s: dict, out: Path):
    dur, speed, t0 = float(s["dur"]), float(s.get("speed", 1.0)), float(s.get("in", 0))
    fx, fy = s.get("focus", [0.5, 0.5])
    vf = (
        f"setpts=PTS/{speed},fps={FPS},"
        f"scale={W}:{H}:force_original_aspect_ratio=increase,"
        f"crop={W}:{H}:(iw-{W})*{fx}:(ih-{H})*{fy},"
        f"{grade_chain(s)},tpad=stop_mode=clone:stop_duration={dur},format=yuv420p"
    )
    sh(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t0), "-i", str(p.src(s["src"])),
        "-vf", vf, "-t", str(dur), "-an", "-c:v", "libx264", "-crf", "18", "-preset", "medium", str(out)])


MOVES = {  # (zoom start, zoom end, x0, x1, y0, y1) as fractions of free space
    "push_in": (1.0, 1.15, .5, .5, .5, .5),
    "pull_out": (1.15, 1.0, .5, .5, .5, .5),
    "pan_left": (1.12, 1.12, .9, .1, .5, .5),
    "pan_right": (1.12, 1.12, .1, .9, .5, .5),
    "pan_up": (1.12, 1.12, .5, .5, .9, .1),
}


def render_still(p: Project, s: dict, out: Path):
    dur = float(s["dur"])
    n = int(round(dur * FPS))
    z0, z1, x0, x1, y0, y1 = MOVES[s.get("move", "push_in")]
    # supersample to 2x so the move is smooth, then let zoompan output 1080p
    t = f"(on/{max(n - 1, 1)})"
    ease = f"(0.5-0.5*cos(PI*{t}))"
    z = f"({z0}+({z1}-{z0})*{ease})"
    vf = (
        f"scale={2*W}:{2*H}:force_original_aspect_ratio=increase,crop={2*W}:{2*H},"
        f"zoompan=z='{z}':x='(iw-iw/zoom)*({x0}+({x1}-{x0})*{ease})':y='(ih-ih/zoom)*({y0}+({y1}-{y0})*{ease})':d={n}:s={W}x{H}:fps={FPS},"
        f"{grade_chain(s)},format=yuv420p"
    )
    sh(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", str(p.src(s["src"])),
        "-vf", vf, "-frames:v", str(n), "-c:v", "libx264", "-crf", "18", str(out)])


# ---------- HyperFrames ----------

def render_hyperframes(p: Project, s: dict, out: Path):
    ws = p.cache / "hf" / s["id"]
    if ws.exists():
        shutil.rmtree(ws)
    ws.parent.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, "HYPERFRAMES_SKIP_SKILLS": "1", "PUPPETEER_EXECUTABLE_PATH": CHROME}
    sh(HF + ["init", s["id"], "--example", "blank", "--non-interactive", "--resolution", "landscape"], cwd=ws.parent, env=env)
    if "block" in s:
        sh(HF + ["add", s["block"]], cwd=ws, env=env)
        comp = f"compositions/{s['block']}.html"
    else:
        comp = "compositions/custom.html"
        (ws / "compositions").mkdir(exist_ok=True)
        shutil.copy(p.dir / s["html"], ws / comp)
    dur = s["dur"]
    bg = s.get("bg", "#000")
    head = (ws / "index.html").read_text().split("<body")[0]
    head = head.replace("--ground: #000;", f"--ground: {bg};")
    (ws / "index.html").write_text(
        head + f'<body><div id="root" data-composition-id="root" data-width="{W}" data-height="{H}" data-duration="{dur}">'
        f'<div data-composition-id="c" data-composition-src="{comp}" data-start="0" data-duration="{dur}" '
        f'data-width="{W}" data-height="{H}"></div></div></body></html>')
    tmp = ws / "render.mp4"
    sh(HF + ["render", "-o", str(tmp)], cwd=ws, env=env)
    # normalise to our master format
    sh(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-vf", f"fps={FPS},scale={W}:{H},format=yuv420p",
        "-t", str(dur), "-an", "-c:v", "libx264", "-crf", "18", str(out)])


# ---------- driver ----------

def render(p: Project, only: list[str] | None = None):
    remotion_jobs, todo = [], []
    for s in p.shots:
        if only and s["id"] not in only:
            continue
        out = p.shot_path(s)
        if out.exists():
            continue
        todo.append(s)
        t = s["type"]
        if t in ("paper", "remotion", "map"):
            comp = {"paper": "Paper", "map": "Map"}.get(t) or s["comp"]
            keys = {"paper": ("elements", "tint", "push", "under"), "map": ("cam", "elements", "tint", "drift", "provinces", "rivers")}.get(t)
            props = {"dur": s["dur"], **({k: s[k] for k in keys if k in s} if keys else s.get("props", {}))}
            remotion_jobs.append({"id": s["id"], "comp": comp, "props": props, "out": str(out)})
        elif t == "footage":
            render_footage(p, s, out); print("rendered", s["id"])
        elif t == "still":
            render_still(p, s, out); print("rendered", s["id"])
        elif t == "hyperframes":
            render_hyperframes(p, s, out); print("rendered", s["id"])
        else:
            raise ValueError(f"unknown shot type {t} in {s['id']}")
    if remotion_jobs:
        jf = p.cache / "remotion_jobs.json"
        jf.write_text(json.dumps({"publicDir": str(p.assets), "jobs": remotion_jobs}))
        r = subprocess.run(["node", str(ROOT / "tools/remotion_render.mjs"), str(jf)], cwd=ROOT, text=True, capture_output=True)
        print("\n".join(l for l in r.stdout.splitlines() if l.startswith("rendered")))
        if r.returncode:
            raise RuntimeError(r.stderr[-3000:])
    print(f"{len(todo)} shot(s) rendered, {len(p.shots) - len(todo)} from cache")


# ---------- sound effects ----------

SFX_DIR = ROOT / "sfx"
AUTO_SFX = {"region": "pop", "river": "swish", "route": "swish", "pin": "pop", "temp": "thud", "label": "tick", "plaque": "tick"}


def shot_cues(s: dict) -> list[tuple[float, str, float]]:
    """Sound cues (time from shot start, sound, volume) for one shot."""
    if s.get("sfx") is False:
        return []
    cues = []
    if s["type"] == "map":
        cam = s.get("cam", {})
        if "from" in cam:
            cues.append((max(float(cam.get("t0", 0)) - 0.15, 0), "whoosh", 0.8))
        for k in cam.get("keys", [])[:-1]:
            cues.append((max(float(k["t"]) - 0.15, 0), "whoosh", 0.8))
        if "under" in s and self.src(s["under"]["src"]).exists():
            h.update(str(self.src(s["under"]["src"]).stat().st_mtime).encode())
        for e in s.get("elements", []):
            snd = e.get("sfx", AUTO_SFX.get(e["type"]))
            if e["type"] == "region" and e.get("style") == "outline" and "sfx" not in e:
                snd = "swish"
            if snd:
                cues.append((float(e.get("t0", 0)), snd, float(e.get("sfx_vol", 0.7))))
    for c in s.get("sfx") or []:
        cues.append((float(c["t"]), c["sound"], float(c.get("vol", 0.8))))
    return cues


def sfx_file(p: Project, name: str) -> Path:
    f = SFX_DIR / f"{name}.wav"
    return f if f.exists() else p.src(name)


def leak_clip(p: Project, dur: float) -> Path:
    s = {"id": "_leak", "type": "hyperframes", "block": "organic-light-leak-overlay", "dur": dur}
    out = p.shot_path(s)
    if not out.exists():
        render_hyperframes(p, s, out)
    return out


def assemble(p: Project) -> Path:
    """Join shots with per-shot transitions (shot.transition = how this shot enters)."""
    inputs, chain, length = [], [], 0.0
    leaks, cues = [], []
    for i, s in enumerate(p.shots):
        inputs += ["-i", str(p.shot_path(s))]
        # work in whole frames: every shot is padded/trimmed to exactly n frames, so offsets never drift
        nfr = max(1, round(float(s["dur"]) * FPS))
        d = nfr / FPS
        tr = s.get("transition", {"kind": "cut"}) if i else {"kind": "cut"}
        kind, td = tr.get("kind", "cut"), round(float(tr.get("dur", 0.5)) * FPS) / FPS
        chain.append(f"[{i}:v]settb=AVTB,fps={FPS},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2,trim=end_frame={nfr},setpts=PTS-STARTPTS,format=yuv420p[n{i}]")
        if i == 0:
            prev = "[n0]"
            length = d
            cues += [(t, snd, v) for t, snd, v in shot_cues(s)]
            continue
        lbl = f"[v{i}]"
        if kind == "cut":  # a one-frame xfade keeps every join on the same timebase
            kind, td = "fade", 1 / FPS
        if True:
            xk = "fade" if kind == "leak" else kind
            if kind == "leak":
                td = round(float(tr.get("dur", 0.4)) * FPS) / FPS
            off = length - td
            cues += [(off + t, snd, v) for t, snd, v in shot_cues(s)]
            chain.append(f"{prev}[n{i}]xfade=transition={xk}:duration={td}:offset={off:.6f}{lbl}")
            cut_at = off + td / 2
            length = off + d
        if kind == "leak":
            leaks.append(cut_at)
        prev = lbl
    final = prev
    if leaks:
        ld = 2.0
        lk = leak_clip(p, ld)
        n = len(p.shots)
        for j, t in enumerate(leaks):
            inputs += ["-i", str(lk)]
            start = max(t - ld / 2, 0)
            chain.append(f"[{n + j}:v]tpad=start_duration={start:.3f}:color=black,tpad=stop_duration={length:.2f}:color=black,trim=duration={length:.3f},setpts=PTS-STARTPTS,format=gbrp[lk{j}]")
            chain.append(f"{final}format=gbrp[b{j}];[b{j}][lk{j}]blend=all_mode=screen:shortest=1,format=yuv420p[vl{j}]")
            final = f"[vl{j}]"
    # audio: optional narration/music/sfx list
    a_inputs, a_labels = [], []
    k = len(inputs) // 2
    sv = float(p.spec.get("sfx_volume", 0.5))
    tracks = list(p.spec.get("audio", []))
    tracks += [{"src": str(sfx_file(p, snd)), "start": t, "gain": v * sv} for t, snd, v in cues if t < length]
    for a in tracks:
        a_inputs += ["-i", str(p.src(a["src"]))]
        delay = int(float(a.get("start", 0)) * 1000)
        chain.append(f"[{k}:a]adelay={delay}|{delay},volume={a.get('gain', 1.0)}[a{k}]")
        a_labels.append(f"[a{k}]")
        k += 1
    maps = ["-map", final]
    # loudness-normalise a real mix; a sound-effects-only test keeps its levels
    master = "loudnorm=I=-14:TP=-1.5" if p.spec.get("audio") else "alimiter=limit=0.9"
    if a_labels:
        chain.append(f"{''.join(a_labels)}amix=inputs={len(a_labels)}:normalize=0,{master},apad,atrim=duration={length:.3f}[aout]")
        maps += ["-map", "[aout]", "-c:a", "aac", "-b:a", "192k"]
    out = p.out / f"{p.spec.get('project', 'video')}.mp4"
    graph = ";".join(chain) if chain else "[0:v]null[vout]"
    if not chain:
        maps = ["-map", "[vout]"]
    sh(["ffmpeg", "-y", "-loglevel", "error", *inputs, *a_inputs, "-filter_complex", graph, *maps,
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)])
    print(f"assembled {out} ({length:.1f}s)")
    return out


def contact(p: Project) -> Path:
    from PIL import Image, ImageDraw
    tiles = []
    for s in p.shots:
        f = p.shot_path(s)
        img = p.cache / f"{s['id']}_mid.jpg"
        sh(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(float(s["dur"]) * 0.7), "-i", str(f), "-frames:v", "1", "-vf", "scale=480:-1", str(img)])
        im = Image.open(img).convert("RGB")
        ImageDraw.Draw(im).text((8, 8), f"{s['id']} {s['type']} {s['dur']}s", fill="yellow")
        tiles.append(im)
    cols = 4
    sheet = Image.new("RGB", (480 * cols, 270 * ((len(tiles) + cols - 1) // cols)))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 480, (i // cols) * 270))
    out = p.out / "contact.jpg"
    sheet.save(out, quality=85)
    print("contact sheet", out)
    return out


if __name__ == "__main__":
    cmd, path, *rest = sys.argv[1:]
    proj = Project(path)
    if cmd in ("render", "build"):
        render(proj, rest or None)
    if cmd in ("assemble", "build"):
        assemble(proj)
    if cmd == "contact":
        contact(proj)
