# video-studio

Shared video production system: every shot in `shots.yaml` goes to the renderer that suits its type.

| type | renderer | use |
|---|---|---|
| footage | FFmpeg | real/archive clip: trim, speed, cover-crop, grade (`natural`, `archive`, `bw`, `cold`, `warm`) |
| still | FFmpeg | image with a Ken Burns move (`push_in`, `pull_out`, `pan_left`, `pan_right`, `pan_up`) |
| paper | Remotion `Paper` | paper-archive scene from elements: photo, plaque, icon, counter, arrow, text, edge |
| remotion | Remotion | any bespoke composition (`comp`) with `props`, e.g. `Balagan` cutaway |
| hyperframes | HyperFrames | registry block (`block`) or custom html (`html`): maps, shader looks |

Transitions (`transition` on the shot it enters): `cut`, any FFmpeg xfade name (`fade`, `wipeleft`, `fadeblack`, ...), `leak` (HyperFrames light-leak overlay, screen blend).

```
npm install
PIXABAY_KEY=... python3 tools/fetch_assets.py examples/test10/shots.yaml  # stock clips are not stored in git
python3 tools/vs.py build examples/test10/shots.yaml   # render changed shots, assemble
python3 tools/vs.py contact examples/test10/shots.yaml # contact sheet
```

Shots are cached in `cache/<id>-<hash>.mp4` and re-rendered only when their spec or sources change.
Needs: ffmpeg, node 22, python3 + pyyaml + pillow, a Chromium headless shell (`REMOTION_CHROME`).

Cloud environment setup script: `scripts/setup.sh`. Keys (Gemini, Pixabay) live in environment variables, never in the repo.
