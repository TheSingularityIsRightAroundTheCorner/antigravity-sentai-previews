"""PCM utilities shared by the episode guide tracks."""
from array import array
import subprocess

RATE = 48000
VOICES = {
    "GEMINI": ("Daniel", "en_GB", 195, 1.0),
    "CLAUDE": ("Reed", "en_GB", 181, -0.8),
    "GPT": ("Eddy", "en_GB", 182, 1.0),
}


def run(args, **opts):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, **opts).stdout


def pcm(raw):
    samples = array("h")
    samples.frombytes(raw)
    return samples


def trim_voice(values):
    peak = max((abs(v) for v in values), default=0)
    if peak < 256:
        raise ValueError("say produced empty audio. Check the selected voice and speech service.")
    threshold = max(20, round(peak * .005))
    first = next(i for i,v in enumerate(values) if abs(v) > threshold)
    last = len(values) - next(i for i,v in enumerate(reversed(values)) if abs(v) > threshold)
    return values[max(0, first - 120):min(len(values), last + 192)]


def ffmpeg_input(raw, filters):
    cmd = ["ffmpeg","-loglevel","error","-f","s16le","-ar",str(RATE),"-ac","1","-i","pipe:0",
           "-af",filters,"-f","s16le","-ar",str(RATE),"-ac","1","pipe:1"]
    return pcm(run(cmd, input=raw.tobytes()))
