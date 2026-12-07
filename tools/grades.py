"""FFmpeg colour/texture presets. One look per shot, applied after scaling to 1920x1080."""
GRADES = {
    "natural": "eq=contrast=1.03:saturation=0.95",
    # mixed-era archive look: low saturation, lifted blacks, grain, vignette
    "archive": "eq=contrast=1.08:brightness=-0.02:saturation=0.35,curves=master='0/0.06 0.5/0.5 1/0.94',noise=alls=10:allf=t,vignette=PI/5",
    # same look for dark, underexposed film prints: lift the mids first
    "archive_lift": "eq=gamma=1.45:contrast=1.05:saturation=0.4,curves=master='0/0.06 0.5/0.55 1/0.95',noise=alls=10:allf=t,vignette=PI/5",
    "bw": "hue=s=0,eq=contrast=1.15,curves=master='0/0.05 1/0.95',noise=alls=14:allf=t,vignette=PI/4.5",
    "cold": "colorbalance=bs=0.10:bm=0.05:bh=0.04,eq=saturation=0.8:contrast=1.05,noise=alls=5:allf=t,vignette=PI/6",
    "warm": "colorbalance=rs=0.08:rm=0.04:bs=-0.06,eq=saturation=0.9:contrast=1.06,noise=alls=5:allf=t,vignette=PI/6",
}
