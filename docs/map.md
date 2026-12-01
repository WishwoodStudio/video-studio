# Map shots (`type: map`)

An animated map in the paper-archive style: aged-paper land on a dark sea, an orthographic globe
(no distortion from world view down to a village), a camera that flies and zooms, regions that light up,
rivers and routes that draw themselves, pins, labels and temperature counters.

**The rule:** the moment the voice names a place, it lights up. Set each element's `t0` to the stressed word.

Borders, rivers and lakes: Natural Earth 1:50m (public domain), packed into
`remotion/src/map/data/ne50.topo.json` by `tools/build_geo.mjs`. Countries for the whole world;
provinces (admin-1) for Russia, USA, Canada, China, India, Brazil, Australia, Indonesia, South Africa.
Sound effects are our own synthesised files in `sfx/` (`tools/make_sfx.py`).

## Shot fields

```yaml
- id: m02
  type: map
  dur: 6
  tint: ice            # accent: ice | fire | any CSS colour; also the default highlight colour
  provinces: [RUS]     # draw admin-1 borders (dashed) for these ISO-3 countries
  rivers: true         # faint background rivers
  drift: 0.06          # slow push-in over the shot (fraction of span), 0 = still
  cam: ...             # see below
  elements: [...]
  sfx: false           # optional: no automatic sounds for this shot (or a list of extra cues)
```

### Camera
`span` is degrees of longitude across the frame: 300+ whole globe, 100-150 a continent,
50-70 Russia's east, 15-25 a region, 2-5 a city area.

```yaml
cam: {lon: 128, lat: 64, span: 60}                                   # still
cam: {from: {lon: 100, lat: 60, span: 110}, to: {lon: 128, lat: 64, span: 60}, t0: 0, dur: 3, ease: inOut}
cam: {ease: inOut, keys: [{t: 0, lon: 55, lat: 25, span: 40}, {t: 2.2, lon: 90, lat: 45, span: 150}, {t: 5.2, lon: 125, lat: 60, span: 75}]}
```
The centre travels along a great circle and the zoom is interpolated on a log scale, so a jump
from a whole hemisphere to one village stays smooth. `ease`: linear | in | out | inOut.

### Elements (times in seconds from the start of the shot)

| type | fields |
|---|---|
| `region` | `set` (countries / provinces), `names` (English, Russian or ISO: `Россия`, `RUS`, `Якутия`, `RU-SA`), `style` (fill / glow / hatch / outline), `color`, `t0`, `t1` (fade out), `label`, `labelAt: [lon, lat]`, `size`, `spotlight` (0-1: darken everything else) |
| `river` | `names` (`[Lena]`), `t0`, `dur`, `color`, `width`: draws along the river |
| `route` | `points: [[lon, lat], ...]` (great-circle segments), `t0`, `dur`, `color`, `width`, `dashed` |
| `pin` | `lon`, `lat`, `label`, `side` (right / left), `color`, `labelSize`, `t0`: pops in with a sonar ring |
| `label` | `lon`, `lat`, `text`, `size`, `color`, `italic`, `dx`, `dy`, `t0` |
| `temp` | `lon`, `lat` (or `x`, `y`), `from`, `to`, `suffix` (default `°C`), `dx`, `dy`, `size`, `color`, `t0`: counts up |
| `plaque` | `x`, `y`, `text`, `size`, `color`, `t0`: the paper-kit stamped label, in screen pixels |

### Sounds
Automatic cues: camera move = whoosh, region = pop (outline = swish), river/route = swish, pin = pop,
temp = thud, label/plaque = tick. Per element: `sfx: swish` to swap, `sfx: false` to mute, `sfx_vol: 0.5`.
Per shot: `sfx: [{t: 1.2, sound: thud, vol: 0.8}]` adds cues (`sound` can be a file in assets).
Project level: `sfx_volume` (default 0.5). Keep them under the voice: one sound per beat.

### Tips
- Two highlight colours per shot at most. Keep the earlier highlight on screen while the next one builds.
- Hold the last camera of shot N as the first camera of shot N+1 and join with `cut`: the map reads as one move.
- Check placement on the contact sheet before a full build: `python3 tools/vs.py render shots.yaml m02`.
