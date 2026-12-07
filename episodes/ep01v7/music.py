#!/usr/bin/env python3
"""Music + ambience + scene sounds bed for Ep.01 v7 -> build/music.wav (voice is mixed by vs.py)."""
import subprocess
A = "assets"
END = 469.5
# (file, from-second in file, start, end, gain)
SEG = [
    ("music/mB_sea.mp3", 0, 0.0, 76.0, 0.20),
    ("music/mA_warm.mp3", 0, 75.0, 186.6, 0.20),
    ("music/mC_journey.mp3", 0, 185.6, 259.2, 0.20),
    ("music/mB_sea.mp3", 0, 258.3, 333.3, 0.20),
    ("music/mA_warm.mp3", 98, 332.5, 351.0, 0.22),
    ("music/mC_journey.mp3", 20, 350.2, 388.9, 0.18),
    ("music/mB_sea.mp3", 20, 388.2, 433.0, 0.20),
    ("music/mA_warm.mp3", 60, 432.3, 457.6, 0.20),
    ("music/mA_warm.mp3", 85.3, 457.6, END, 0.45),
    # ambience (looped)
    ("snd/amb_sea.mp3", 0, 0.0, 83.2, 0.10),
    ("snd/amb_town.mp3", 0, 83.2, 186.0, 0.10),
    ("snd/amb_oasis.mp3", 0, 186.0, 258.6, 0.10),
    ("snd/amb_sea.mp3", 5, 258.6, 350.5, 0.10),
    # scene sounds
    ("snd/underwater.mp3", 0, 6.2, 10.9, 0.35),
    ("snd/heartbeat.mp3", 0, 6.4, 10.9, 0.45),
    ("snd/splash.mp3", 0, 6.0, 8.5, 0.35),
    ("snd/crowd_sing.mp3", 0, 344.2, 350.6, 0.30),
]
ins, fl = [], []
for i, (f, ss, a, b, g) in enumerate(SEG):
    ins += ["-stream_loop", "-1", "-i", f"{A}/{f}"]
    d = b - a
    fo = min(1.5, d / 3)
    fl.append(f"[{i}:a]atrim=start={ss}:duration={d:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
              f"afade=t=in:d={min(1.0, d / 4):.2f},afade=t=out:st={d - fo:.3f}:d={fo:.2f},volume={g},adelay={int(a * 1000)}|{int(a * 1000)}[m{i}]")
fl.append("".join(f"[m{i}]" for i in range(len(SEG))) + f"amix=inputs={len(SEG)}:normalize=0,atrim=duration={END}[out]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "build/music.wav"], check=True)
print("build/music.wav")
