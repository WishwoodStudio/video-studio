#!/usr/bin/env python3
"""Ep.01 v7 edit: shot list keyed to the voice-over word timings -> shots.yaml.

Each shot starts at a voice anchor (global seconds) and runs to the next shot's start.
Element times are given as absolute seconds (key T / t0 as absolute) and converted here.
Run: python3 edl.py  (needs build/timeline.json made from the whisper word timings)
"""
import json
from pathlib import Path

import yaml

HERE = Path(__file__).parent
TL = json.load(open(HERE / "build/timeline.json"))
WORDS = TL["words"]
VO_END = TL["total"]
TAIL = 12.0
FPS = 30


def at(word, after):
    """start time of the first word containing `word` at or after `after` (global seconds)"""
    for w, a, b, f in WORDS:
        if a >= after - 0.3 and word.lower() in w.lower():
            return a
    raise KeyError(f"{word} after {after}")


SH = []  # (start, spec)


def add(t, spec):
    SH.append((round(t, 2), spec))


def F(t, src, inn=0, grade="natural", speed=1.0, focus=None, **kw):
    s = {"type": "footage", "src": src, "in": inn, "grade": grade, "speed": speed, **kw}
    if focus:
        s["focus"] = focus
    add(t, s)


def S(t, src, move="push_in", grade="natural", **kw):
    add(t, {"type": "still", "src": src, "move": move, "grade": grade, **kw})


def P(t, elements, tint=None, under=None, **kw):
    s = {"type": "paper", "elements": elements, **kw}
    if tint:
        s["tint"] = tint
    if under:
        s["under"] = under
    add(t, s)


def M(t, cam, elements, tint="fire", **kw):
    add(t, {"type": "map", "cam": cam, "elements": elements, "tint": tint, **kw})


def ic(name, x, y, T, size=260, color="fire", **kw):
    return {"type": "icon", "name": name, "x": x, "y": y, "size": size, "T": T, "color": color, **kw}


def strike(x, y, w, h, T):
    return {"type": "strike", "x": x, "y": y, "w": w, "h": h, "T": T}


def plaque(text, x, y, T, size=64, color="fire"):
    return {"type": "plaque", "text": text, "x": x, "y": y, "T": T, "size": size, "color": color}


DUBAI = (55.27, 25.20)

# ------------------------------------------------------------------ HOOK
P(0.0, [plaque("Summer 1935", 120, 820, 0.7, 76)],
  under={"src": "px_383541.mp4", "from": 1, "dim": 0.1, "filter": "sepia(0.25) saturate(1.1)"})   # sun on the sea
P(2.50, [], under={"src": "k_rope.mp4", "dim": 0.05, "push": 0.04})               # boy holding the rope
P(6.14, [{"type": "timer", "x": 1500, "y": 70, "from": 52, "to": 61, "T": 6.5, "dur": 1.45, "size": 320, "warnAt": 60}],
  under={"src": "k_dive.mp4", "dim": 0.05, "push": 0.03})                          # father under: 1:00
P(9.10, [{"type": "timer", "x": 1500, "y": 70, "from": 84, "to": 92, "T": 9.1, "dur": 1.6, "size": 320, "warnAt": 60}],
  under={"src": "px_37712.mp4", "from": 3, "dim": 0.15})                            # 1:30, bubbles
M(10.88, {"ease": "inOut", "keys": [{"t": 0, "lon": 54, "lat": 26, "span": 40}, {"t": 2.0, "lon": 55.27, "lat": 25.2, "span": 6}]},
  [{"type": "region", "set": "countries", "names": ["ARE"], "style": "glow", "t0": 11.2},
   {"type": "pin", "lon": DUBAI[0], "lat": DUBAI[1], "label": "Dubai", "t0": 11.6},
   {"type": "label", "lon": 53.2, "lat": 26.6, "text": "The Gulf", "size": 46, "color": "white", "italic": True, "t0": 11.0}])
P(13.62, [ic("fan", 260, 330, 13.8, 330), strike(250, 320, 350, 350, 14.2),
          ic("ice", 795, 330, 14.88, 330, "ice"), strike(785, 320, 350, 350, 15.3),
          ic("bulb", 1330, 330, 16.08, 330), strike(1320, 320, 350, 350, 17.2)])
P(18.60, [{"type": "grid", "x": 150, "y": 150, "n": 70, "cols": 14, "size": 95, "gap": 15, "name": "person", "T": 18.7, "every": 1, "color": "fire"},
          {"type": "counter", "from": 0, "to": 70000, "sep": True, "suffix": "+", "x": 560, "y": 760, "size": 200, "T": 20.0}])
S(21.20, "c_Arab_pearl_divers_in_the_Persian_Gulf.jpg", "push_in", "bw")          # real 1908 photo: doing this
S(24.44, "g_oyster_hands.jpg", "push_in", "warm")
P(26.20, [ic("pearl", 420, 330, 26.3, 360, "ice"),
          {"type": "arrow", "d": "M820,510 L1080,510", "T": 26.6},
          ic("coins", 1150, 300, 26.9, 400)], tint="fire")
S(27.90, "g_dhow_wreck.jpg", "pull_out", "warm")                                  # fortune vanished
P(30.60, [strike(560, 180, 800, 720, 32.6)], under={"src": "px_124947.mp4", "from": 2, "dim": 0.1})   # AC: nothing to do with it
P(34.18, [ic("pearl", 760, 300, 34.3, 400, "ice"), ic("question", 1120, 200, 34.8, 360)])

# ------------------------------------------------------------------ 1 THE BOAT
F(36.91, "px_223459.mp4", 3, "warm", transition={"kind": "fade", "dur": 0.3})
P(38.69, [{"type": "photo", "src": "g_rashid_dusk.jpg", "x": 260, "y": 140, "w": 1000, "rot": -3, "T": 38.7},
          plaque("Rashid, 12", 1240, 760, 38.9, 72)])
P(40.25, [plaque("Salem", 120, 800, 41.6, 72)], under={"src": "g_salem_surface.jpg", "dim": 0.0, "push": 0.08})
P(43.53, [ic("sun", 300, 300, 43.6, 340), ic("thermometer", 860, 260, 44.6, 380),
          {"type": "counter", "from": 25, "to": 40, "suffix": "°C", "x": 1260, "y": 380, "size": 220, "T": 45.0, "color": "fire"}], tint="fire")
S(46.61, "g_sweat.jpg", "push_in", "warm")
F(49.45, "px_225763.mp4", 3, "warm")
P(52.60, [ic("wave", 250, 330, 52.7, 340, "ice"),
          {"type": "counter", "from": 25, "to": 33, "suffix": "°C", "x": 700, "y": 380, "size": 220, "T": 53.6, "color": "fire"},
          ic("bath", 1330, 310, 55.0, 360)], tint="fire")
S(56.65, "g_coast_porter.jpg", "pan_right", "warm")
F(60.15, "px_12221.mp4", 1, "warm")
P(64.55, [ic("drop", 330, 320, 64.7, 340, "ice"), strike(320, 310, 360, 360, 65.8),
          ic("thermometer", 1100, 300, 66.6, 380),
          {"type": "arrow", "d": "M1560,820 L1560,300", "T": 68.2, "color": "#ff7a2f"}], tint="fire")
P(70.25, [{"type": "months", "x": 190, "y": 380, "hi": [5, 6, 7, 8, 9, 10], "T": 72.6, "every": 4, "cell": 115}], tint="fire")
S(74.87, "g_rooftops.jpg", "pan_left", "warm")
P(77.83, [ic("tower", 260, 330, 78.9, 360, "ice"), ic("camel", 780, 330, 79.4, 360), ic("boat", 1300, 330, 79.9, 360, "ice")])

# ------------------------------------------------------------------ 2 THE HOUSE
S(83.24, "g_night_town.jpg", "push_in", "natural", transition={"kind": "fade", "dur": 0.3})
P(85.62, [{"type": "photo", "src": "g_mariam_door.jpg", "x": 640, "y": 120, "w": 1000, "rot": 3, "T": 85.7},
          plaque("Mariam", 300, 760, 86.6, 72)])
S(88.60, "g_mariam_sleep.jpg", "pan_up", "natural")
S(91.42, "g_barjeel.jpg", "pan_up", "warm")
P(94.56, [ic("thermometer", 380, 260, 94.8, 400, "ice"),
          {"type": "counter", "from": 0, "to": -10, "suffix": "°", "x": 860, "y": 360, "size": 260, "T": 96.6, "color": "ice"},
          {"type": "text", "text": "up to", "x": 870, "y": 290, "size": 56, "T": 96.4}], tint="ice")
S(98.34, "g_siesta.jpg", "pan_right", "warm")
P(102.44, [ic("plug", 560, 300, 104.9, 360), strike(550, 290, 380, 380, 106.2),
           {"type": "counter", "from": 0, "to": 0, "suffix": " W", "x": 1100, "y": 380, "size": 220, "T": 106.2}])
P(107.50, [plaque("Barjeel", 100, 820, 107.8, 80)], under={"src": "c_Wind_Tower_Dubai.jpg", "dim": 0.0, "push": 0.08, "focus": [0.5, 0.12]})
P(109.24, [{"type": "barjeel", "mode": "top", "T_tWalls": 109.3, "T_tDown": 111.0}], tint="ice")
P(114.92, [{"type": "barjeel", "mode": "section", "T_tWalls": 115.2, "T_tDown": 117.3, "T_tUp": 999}], tint="ice")
P(120.10, [{"type": "barjeel", "mode": "section", "T_tWalls": 0, "T_tDown": 0, "T_tUp": 121.0}], tint="ice")
S(124.20, "g_cloth_window.jpg", "push_in", "warm")
P(128.58, [{"type": "barjeel", "mode": "chimney", "T_tWalls": 0, "T_tDown": 133.4, "T_tUp": 130.0}], tint="fire")
F(134.00, "dv_mudtown.mp4", 0, "archive_lift")
S(138.30, "g_coral_build.jpg", "pan_left", "warm")
P(141.00, [{"type": "photo", "src": "g_courtyard.jpg", "x": 1000, "y": 140, "w": 760, "rot": 4, "T": 141.0},
           ic("pearl", 180, 200, 142.6, 240, "ice"), {"type": "arrow", "d": "M300,480 L300,640", "T": 142.9},
           {"type": "text", "text": "crushed shells\n= mortar", "x": 140, "y": 680, "size": 60, "T": 143.0}])
S(143.74, "g_alley_boy.jpg", "push_in", "warm")
S(148.62, "c_Barasti.jpg", "push_in", "bw")
P(151.50, [plaque("Arish", 100, 820, 152.8, 80)], under={"src": "dvx_huts.mp4", "dim": 0.0, "filter": "brightness(1.7) sepia(0.35) contrast(1.05) saturate(0.6)"})
S(155.52, "g_arish.jpg", "pan_right", "warm")
F(158.26, "px_132750.mp4", 4, "warm")
S(160.30, "g_mariam_splash.jpg", "push_in", "warm", sfx=[{"t": 0.9, "sound": "snd/splash.mp3", "vol": 0.6}])
P(163.96, [ic("clock", 760, 260, 164.2, 420)])
F(165.68, "px_7455.mp4", 2, "warm")
S(168.74, "g_street.jpg", "pan_left", "warm")
P(171.52, [ic("clock", 400, 250, 171.6, 460),
           {"type": "text", "text": "12:00 – 16:00", "x": 980, "y": 360, "size": 120, "T": 171.9},
           ic("mat", 1060, 560, 173.5, 300, "ice")], tint="fire")
S(175.30, "g_door_light.jpg", "push_in", "warm")
S(179.54, "g_women_shade.jpg", "pan_right", "warm")
F(181.48, "dv_camel_sil.mp4", 0, "archive_lift")

# ------------------------------------------------------------------ 3 THE ESCAPE
F(185.90, "dv_caravan.mp4", 0, "archive_lift", transition={"kind": "fade", "dur": 0.3})
P(189.22, [ic("sun", 760, 160, 189.3, 400), plaque("Al Maqidh", 640, 640, 189.9, 110)], tint="fire")
M(193.22, {"ease": "inOut", "from": {"lon": 55.27, "lat": 25.2, "span": 5}, "to": {"lon": 55.7, "lat": 25.0, "span": 3.4}, "t0": 0, "dur": 1.5},
  [{"type": "pin", "lon": DUBAI[0], "lat": DUBAI[1], "label": "Dubai", "side": "left", "t0": 193.3},
   {"type": "route", "points": [list(DUBAI), [55.76, 24.21]], "t0": 194.6, "dur": 1.0},
   {"type": "pin", "lon": 55.76, "lat": 24.21, "label": "Al Ain", "t0": 195.4},
   {"type": "route", "points": [list(DUBAI), [55.94, 25.79]], "t0": 196.4, "dur": 0.8},
   {"type": "pin", "lon": 55.94, "lat": 25.79, "label": "Ras Al Khaimah", "t0": 197.0},
   {"type": "route", "points": [list(DUBAI), [56.33, 25.12]], "t0": 197.5, "dur": 0.7},
   {"type": "pin", "lon": 56.33, "lat": 25.12, "label": "Fujairah", "t0": 198.1}])
S(199.16, "g_kids_oasis.jpg", "push_in", "warm")
F(200.60, "px_7446.mp4", 1, "natural")
S(202.34, "g_mariam_coins.jpg", "push_in", "warm")
S(205.76, "g_coins_hand.jpg", "pull_out", "warm")
P(208.86, [ic("sack", 200, 320, 210.8, 260), {"type": "icon", "name": "check", "x": 260, "y": 610, "size": 150, "T": 211.2, "color": "ice"},
           ic("waterskin", 620, 320, 211.8, 260, "ice"), {"type": "icon", "name": "check", "x": 680, "y": 610, "size": 150, "T": 212.2, "color": "ice"},
           ic("compass", 1040, 320, 212.66, 260), {"type": "icon", "name": "check", "x": 1100, "y": 610, "size": 150, "T": 213.1, "color": "ice"},
           ic("camel", 1460, 320, 213.9, 260), {"type": "icon", "name": "check", "x": 1520, "y": 610, "size": 150, "T": 214.4, "color": "ice"}])
S(214.82, "g_mariam_camels.jpg", "pan_right", "warm")
F(218.30, "px_112040.mp4", 2, "warm")
P(222.10, [ic("hotel", 760, 260, 222.2, 420), strike(740, 240, 460, 460, 222.6)])
S(224.32, "g_oasis_huts.jpg", "pan_left", "warm")
P(226.92, [ic("pin", 560, 280, 228.0, 360), ic("loop", 1000, 280, 229.3, 380, "ice"),
           {"type": "counter", "from": 1930, "to": 1935, "x": 980, "y": 720, "size": 120, "T": 229.5}])
S(231.82, "g_oasis_caravan.jpg", "push_in", "warm")
F(234.56, "dv_camel_ride.mp4", 1, "archive")
F(237.98, "dvx_camelcar.mp4", 1.0, "archive_lift")
S(241.40, "g_landrover.jpg", "push_in", "warm")
P(243.22, [ic("camel", 220, 330, 243.3, 300), {"type": "arrow", "d": "M560,480 L760,480", "T": 243.6}, ic("car", 800, 330, 243.9, 300),
           {"type": "quote", "x": 1180, "y": 340, "w": 620, "text": "old Uber system", "T": 244.4, "cps": 14, "size": 60}])
P(247.04, [ic("camel", 360, 320, 247.2, 340), strike(350, 310, 360, 360, 248.0),
           {"type": "arrow", "d": "M800,500 L1100,500", "T": 249.4}, ic("boat", 1180, 300, 250.0, 380, "ice")])
M(249.90, {"ease": "inOut", "from": {"lon": 55.3, "lat": 25.0, "span": 4}, "to": {"lon": 54.8, "lat": 25.6, "span": 6}, "t0": 0, "dur": 2.0},
  [{"type": "pin", "lon": DUBAI[0], "lat": DUBAI[1], "label": "Dubai", "side": "left", "t0": 249.95, "sfx": False},
   {"type": "route", "points": [list(DUBAI), [54.0, 26.1]], "t0": 251.0, "dur": 1.4, "dashed": True},
   {"type": "label", "lon": 53.9, "lat": 26.35, "text": "pearl banks", "size": 44, "color": "white", "italic": True, "t0": 252.2}], tint="ice")
S(253.20, "g_aerial_reef.jpg", "pull_out", "natural")

# ------------------------------------------------------------------ 4 THE SEA
S(258.56, "g_farewell.jpg", "pan_right", "warm", transition={"kind": "fade", "dur": 0.3})
P(263.02, [ic("boat", 300, 260, 263.1, 380, "ice"), plaque("Al Ghous\nAl Kabir", 800, 330, 263.4, 110),
           {"type": "months", "x": 640, "y": 720, "hi": [6, 7, 8, 9], "T": 267.0, "every": 4, "cell": 80}])
S(267.60, "g_fleet_sea.jpg", "push_in", "warm")
P(270.88, [ic("boat", 120, 380, 270.9, 300, "ice"),
           {"type": "grid", "x": 520, "y": 230, "n": 40, "cols": 10, "size": 95, "gap": 16, "name": "person", "T": 271.5, "every": 2, "color": "fire"}])
P(276.50, [ic("boat", 760, 640, 276.5, 400, "ice"),
           ic("compass", 220, 160, 276.7, 220), {"type": "text", "text": "captain", "x": 220, "y": 390, "size": 50, "T": 276.7},
           ic("diver", 640, 160, 279.2, 220, "ice"), {"type": "text", "text": "divers", "x": 650, "y": 390, "size": 50, "T": 279.2},
           ic("person", 1060, 160, 280.1, 220), {"type": "text", "text": "pullers", "x": 1070, "y": 390, "size": 50, "T": 280.1}])
S(281.60, "g_naham.jpg", "push_in", "warm")
P(284.30, [ic("boat", 760, 640, 284.3, 400, "ice"),
           ic("compass", 120, 160, 284.3, 180), ic("diver", 420, 160, 284.3, 180, "ice"), ic("person", 720, 160, 284.3, 180),
           ic("note", 1020, 160, 284.5, 180, "ice"), ic("boy", 1320, 160, 284.6, 220)])
F(286.82, "px_99385.mp4", 30, "natural")
P(289.93, [plaque("Fettam", 1300, 820, 291.7, 76)], under={"src": "g_salem_clip.jpg", "dim": 0.0, "push": 0.08})
P(293.20, [{"type": "photo", "src": "c_The_Pearl_Fishery_in_the_Persian_Gulf_-_.jpg", "x": 360, "y": 60, "w": 1200, "rot": -2, "bw": True, "T": 293.2}])
S(296.81, "g_diver_seabed.jpg", "push_in", "natural")
F(299.50, "px_48596.mp4", 2, "natural")
P(303.52, [{"type": "timer", "x": 760, "y": 240, "from": 0, "to": 120, "T": 303.7, "dur": 1.6, "size": 420, "color": "ice"}])
P(305.55, [ic("diver", 140, 200, 305.6, 200, "ice"),
           {"type": "grid", "x": 420, "y": 200, "n": 30, "cols": 10, "size": 110, "gap": 18, "name": "drop", "T": 306.3, "every": 2, "color": "ice"},
           plaque("30–100 dives a day", 520, 760, 308.7, 70)])
S(310.37, "g_deck_men.jpg", "pan_left", "warm")
S(312.99, "g_spring.jpg", "push_in", "natural")
F(317.00, "px_1085.mp4", 2, "natural")
P(320.17, [ic("person", 260, 300, 320.3, 360), plaque("Buti Al Mazrouei", 720, 360, 320.6, 90), {"type": "text", "text": "former pearl diver", "x": 730, "y": 500, "size": 60, "T": 321.5}])
P(324.99, [{"type": "quote", "x": 280, "y": 300, "w": 1360, "text": "Some would survive, while others would die. It was hard.", "who": "Buti Al Mazrouei", "T": 325.0, "cps": 17, "size": 68}])
S(329.08, "g_pearl_merchant.jpg", "push_in", "warm")
P(333.20, [{"type": "grid", "x": 180, "y": 330, "n": 4, "cols": 4, "size": 170, "gap": 20, "name": "boat", "T": 333.3, "every": 3, "color": "ice"},
           {"type": "arrow", "d": "M960,420 L1080,420", "T": 334.2},
           {"type": "grid", "x": 1110, "y": 250, "n": 8, "cols": 4, "size": 150, "gap": 18, "name": "house", "T": 334.9, "every": 2, "color": "fire"},
           ic("camel", 800, 700, 336.5, 260)])
S(337.66, "g_cannon.jpg", "push_in", "warm", sfx=[{"t": 1.5, "sound": "snd/cannon.mp3", "vol": 0.8}])
F(341.66, "px_132932.mp4", 2, "warm")
S(344.00, "g_dhows_return.jpg", "pan_right", "warm")
S(347.00, "g_homecoming.jpg", "push_in", "warm")

# ------------------------------------------------------------------ 5 THE SWITCH
P(350.51, [{"type": "counter", "from": 1935, "to": 1961, "x": 640, "y": 300, "size": 300, "T": 350.6},
           plaque("Rashid, 38", 700, 680, 353.3, 80)], tint="fire", transition={"kind": "fade", "dur": 0.3})
S(354.73, "g_dewa.jpg", "push_in", "warm", sfx=[{"t": 2.6, "sound": "click", "vol": 0.9}])
P(358.69, [{"type": "grid", "x": 210, "y": 180, "n": 21, "cols": 7, "size": 120, "gap": 20, "name": "bulb", "litName": "bulbon", "T": 358.7, "every": 2, "color": "fire"},
           {"type": "grid", "x": 1320, "y": 300, "n": 4, "cols": 2, "size": 170, "gap": 30, "name": "factory", "T": 360.4, "every": 4, "color": "ice"}])
S(362.27, "g_night_bulbs.jpg", "push_in", "natural")
F(365.35, "dvx_street.mp4", 2.0, "archive_lift")
S(367.21, "g_typewriter.jpg", "push_in", "warm", sfx=[{"t": 0.6, "sound": "tick", "vol": 0.6}])
P(370.00, [{"type": "quote", "x": 200, "y": 260, "w": 1520, "text": "I am now one of the very few people in Dubai who does not have air conditioning in his office.", "who": "Dubai's police chief, 1963", "T": 370.0, "cps": 22, "size": 58}])
F(375.33, "px_112043.mp4", 0, "warm")
S(378.43, "g_hut_city.jpg", "pan_right", "warm")
S(380.57, "c_Bastakia_Windtower.JPG", "pan_up", "natural")
P(383.35, [{"type": "bar", "x": 220, "y": 470, "w": 1100, "h": 110, "to": 70, "T": 384.0, "color": "ice"}, ic("fan", 1600, 140, 386.9, 220, "ice")],
  under={"src": "px_235032.mp4", "from": 1, "dim": 0.45})

# ------------------------------------------------------------------ 6 THE ANSWER
S(388.46, "g_merchant_cheap.jpg", "push_in", "warm", transition={"kind": "fade", "dur": 0.3})
P(391.28, [ic("fan", 300, 330, 393.4, 300, "ice"), strike(290, 320, 320, 320, 394.0),
           {"type": "grid", "x": 900, "y": 260, "n": 12, "cols": 4, "size": 150, "gap": 20, "name": "pearl", "T": 395.1, "every": 1, "color": "ice"}])
M(396.20, {"ease": "inOut", "keys": [{"t": 0, "lon": 55, "lat": 25, "span": 30}, {"t": 2.0, "lon": 100, "lat": 30, "span": 120}, {"t": 3.0, "lon": 136.8, "lat": 34.5, "span": 25}]},
  [{"type": "region", "set": "countries", "names": ["JPN"], "style": "glow", "t0": 396.7},
   {"type": "pin", "lon": 136.84, "lat": 34.48, "label": "Mikimoto", "t0": 398.0}])
S(399.42, "g_japan_farm.jpg", "push_in", "natural")
M(400.88, {"ease": "inOut", "from": {"lon": 136.8, "lat": 34.5, "span": 25}, "to": {"lon": 40, "lat": 35, "span": 300}, "t0": 0, "dur": 1.6},
  [{"type": "pin", "lon": 136.84, "lat": 34.48, "t0": 400.9, "sfx": False},
   {"type": "route", "points": [[136.84, 34.48], [-0.12, 51.5]], "t0": 402.0, "dur": 1.4},
   {"type": "route", "points": [[136.84, 34.48], [2.35, 48.86]], "t0": 402.4, "dur": 1.4},
   {"type": "route", "points": [[136.84, 34.48], [-74.0, 40.7]], "t0": 402.8, "dur": 1.4},
   {"type": "route", "points": [[136.84, 34.48], [72.88, 19.07]], "t0": 403.2, "dur": 1.0}], tint="ice")
P(405.16, [{"type": "icon", "name": "pearl", "x": 220, "y": 330, "size": 300, "T": 405.2, "color": "ice"},
           ic("coins", 820, 330, 405.84, 300), {"type": "arrow", "d": "M1180,350 L1180,620", "T": 406.1, "color": "#e0312b"},
           ic("factory", 1360, 330, 407.3, 300, "ice")])
P(408.32, [{"type": "big", "text": "1929", "x": 160, "y": 330, "size": 330, "T": 408.7, "color": "fire"},
           {"type": "photo", "src": "c_Crowd_outside_nyse.jpg", "x": 1000, "y": 90, "w": 640, "rot": 4, "bw": True, "T": 409.3}])
S(410.16, "g_merchant_despair.jpg", "push_in", "warm")
P(413.80, [{"type": "chart", "x": 260, "y": 210, "w": 1380, "h": 560, "points": [[0, 0.92], [0.25, 0.95], [0.4, 0.6], [0.55, 0.4], [0.75, 0.2], [1, 0.03]],
            "ticks": [{"at": 0.1, "text": "1910s"}, {"at": 0.4, "text": "1929"}, {"at": 0.95, "text": "1950s"}], "T": 413.8, "dur": 96, "ylabel": "pearling fleets"},
           {"type": "grid", "x": 1450, "y": 120, "n": 6, "cols": 3, "size": 110, "gap": 12, "name": "boat", "T": 413.9, "every": 1, "color": "ice", "fadeFrom_T": 416.2, "fadeEvery": 4}])
P(419.64, [{"type": "chart", "x": 260, "y": 210, "w": 1380, "h": 560, "points": [[0, 0.92], [0.25, 0.95], [0.4, 0.6], [0.55, 0.4], [0.75, 0.2], [1, 0.03]],
            "ticks": [{"at": 0.1, "text": "1910s"}, {"at": 0.4, "text": "1929"}, {"at": 0.95, "text": "1950s"}], "T": 0, "dur": 1, "ylabel": "pearling fleets",
            "dot": {"at": 0.5, "label": "1935", "T": 420.9}}])
F(424.00, "px_236316.mp4", 2, "warm")
F(426.32, "dvx_camelref.mp4", 0, "archive_lift")
F(428.70, "dvx_tanker.mp4", 0, "archive_lift")
P(430.20, [ic("diver", 560, 300, 430.3, 360, "ice"), ic("clock", 1060, 300, 430.66, 360)])

# ------------------------------------------------------------------ 7 OUTRO
F(432.63, "px_39861.mp4", 1, "natural", transition={"kind": "fade", "dur": 0.3})
S(436.35, "g_rashid_old.jpg", "push_in", "warm")
S(440.39, "g_fahidi_night.jpg", "pan_right", "warm")
P(442.10, [ic("tower", 300, 180, 442.2, 260, "ice"), ic("thermometer", 300, 470, 442.4, 300, "ice"),
           ic("hotel", 1200, 180, 443.0, 260), ic("thermometer", 1200, 470, 443.2, 300),
           {"type": "text", "text": "Al Fahidi", "x": 600, "y": 260, "size": 60, "T": 442.2},
           {"type": "text", "text": "modern district", "x": 1480, "y": 260, "size": 52, "T": 443.0},
           plaque("≈ 1 °C cooler", 560, 760, 445.35, 70, "ice")], tint="ice")
P(446.60, [ic("oil", 1500, 120, 446.7, 260), strike(1490, 110, 280, 280, 450.5)],
  under={"src": "g_old_new_sunset.jpg", "dim": 0.05, "push": 0.08})
F(451.37, "px_203952.mp4", 2, "warm")
P(453.60, [ic("tower", 260, 280, 453.67, 340, "ice"), ic("camel", 790, 280, 454.45, 340), ic("boat", 1320, 280, 455.41, 340, "ice"),
           ic("comment", 790, 700, 456.75, 260)])
F(457.77, "px_296958.mp4", 4, "warm", focus=[0.5, 0.45], transition={"kind": "fade", "dur": 0.6})
F(463.77, "px_26994.mp4", 5, "warm", transition={"kind": "fade", "dur": 0.6})
END = VO_END + TAIL

# drop None placeholders produced by the "if False" lines
SH = [(t, s) for t, s in SH if s]
SH.sort(key=lambda x: x[0])


def conv(spec, t0):
    """convert absolute times in elements to frames / seconds relative to the shot start"""
    out = []
    for e in spec.get("elements", []):
        e = dict(e)
        for k in list(e):
            if k == "T":
                e["delay"] = max(0, round((e.pop("T") - t0) * FPS)) if e["T"] else 0
            elif k.startswith("T_"):
                v = e.pop(k)
                e[k[2:]] = max(0, round((v - t0) * FPS)) if v else 0
            elif k == "fadeFrom_T":
                e["fadeFrom"] = round((e.pop(k) - t0) * FPS)
        if "dot" in e and "T" in e["dot"]:
            e["dot"] = {**e["dot"], "delay": max(0, round((e["dot"].pop("T") - t0) * FPS))}
        if spec["type"] == "map" and "t0" in e:
            e["t0"] = round(max(0, e["t0"] - t0), 2)
        out.append(e)
    spec["elements"] = out
    return spec


shots = []
for i, (t, spec) in enumerate(SH):
    nxt = SH[i + 1][0] if i + 1 < len(SH) else END
    spec = dict(spec)
    tr = spec.get("transition", {"kind": "cut"})
    # each join overlaps the shots by the incoming transition time: pay it back so cuts stay on the anchors
    td_next = 0
    if i + 1 < len(SH):
        trn = SH[i + 1][1].get("transition", {"kind": "cut"})
        td_next = 1 if trn.get("kind", "cut") == "cut" else round(float(trn.get("dur", 0.5)) * FPS)
    # whole frames: start frame of this shot to start frame of the next, plus the overlap
    dur = round((round(nxt * FPS) - round(t * FPS) + td_next) / FPS, 6)
    spec = conv(spec, t)
    shots.append({"id": f"s{i:03d}", **spec, "dur": dur, "at": t})

# ---------------------------------------------------------------- audio
off = TL["off"]
audio = [{"src": f"vo/{k}", "start": v, "gain": 1.0} for k, v in off.items()]
audio += [{"src": str((HERE / "build/music.wav").resolve()), "start": 0, "gain": 1.0}]

proj = {"project": "ep01_v7", "assets": "assets", "sfx_volume": 0.35, "audio": audio, "shots": shots}
(HERE / "shots.yaml").write_text(yaml.safe_dump(proj, sort_keys=False, allow_unicode=True, width=200))

# report
long = [(s["id"], s["at"], s["dur"]) for s in shots if s["dur"] > 6.05]
print(len(shots), "shots; total", round(END, 1), "s; >6s:", long)
srcs = {}
for s in shots:
    k = s.get("src") or (s.get("under") or {}).get("src")
    if k:
        srcs.setdefault(k, []).append(s["id"])
    for e in s.get("elements", []):
        if e.get("type") == "photo":
            srcs.setdefault(e["src"], []).append(s["id"])
print("repeats:", {k: v for k, v in srcs.items() if len(v) > 1})
