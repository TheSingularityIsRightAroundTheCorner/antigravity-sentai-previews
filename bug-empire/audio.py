"""Frame-locked stereo performances and Foley. Run with an episode directory."""
from array import array
from functools import lru_cache
import json
import math
from pathlib import Path
import random
import re
import subprocess
import sys
import tempfile
import wave

sys.dont_write_bytecode = True
from speech import RATE, VOICES, ffmpeg_input, pcm, run, trim_voice

ROOT = Path(__file__).resolve().parent
FRAME = RATE // 20
TAU = math.tau
CAST = {**VOICES, "HEAD": ("Ralph","en_US",155,0), "incoming": ("Fred","en_US",165,0),
        "LOOP": ("Trinoids","en_US",164,0), "SQUAD": ("Kyoko","ja_JP",160,0),
        "OFF": ("Bad News","en_US",170,0), "LEAK": ("Bubbles","en_US",150,0),
        "AMERICAN": ("Eddy","en_US",207,1.5)}
CAST.update({role:(name,"en_US",rate,pitch) for role,name,rate,pitch in [
    ("RED","Kathy",182,0), ("YELLOW","Samantha",194,2),
    ("HEISENBUG","Junior",170,0), ("YES","Good News",185,0), ("NO","Bad News",185,0),
    ("SPAGHETTI","Fred",142,0), ("ZOMBIE","Ralph",140,-1),
    ("DEPENDENCY HELL","Albert",182,0), ("CORE1","Boing",190,0), ("CORE2","Zarvox",190,0),
    ("LEFT-PAD","Junior",183,0), ("TODO","Ralph",138,-4)
]})
FALLBACK = {"Trinoids":"Zarvox","Bad News":"Albert","Bubbles":"Whisper"}


def normalize(source, destination):
    settings = "loudnorm=I=-14:TP=-1.8:LRA=7"
    cmd = ["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", str(source), "-af"]
    result = subprocess.run(cmd + [settings + ":print_format=json", "-f", "null", "-"],
                            capture_output=True, text=True, check=True).stderr
    stats = json.loads(result[result.rindex("{"):result.rindex("}") + 1])
    for key in ("I", "LRA", "TP", "thresh"):
        settings += f":measured_{key}={stats['input_' + key.lower()]}"
    settings += f":offset={stats['target_offset']}:linear=true"
    run(cmd + [settings, "-ar", str(RATE), "-c:a", "pcm_s16le", str(destination)], stderr=subprocess.PIPE)


def effects(track, start, kind, duration):
    rng = random.Random(413 + start)
    def layer(at, length, fn):
        offset = start + round(at * RATE)
        count = min(round(length * RATE), len(track)-offset)
        for i in range(count):
            t = i / RATE
            track[offset+i] += round(32767 * min(1, t/.006, (count-i)/(.025*RATE)) * fn(t))
    def note(at, length, hz, gain=.12, decay=5, glide=0):
        layer(at,length,lambda t: gain*math.exp(-decay*t)*(math.sin(TAU*(hz*t+glide*t*t))+
                                                        .20*math.sin(TAU*2*(hz*t+glide*t*t))))
    if kind in ("ticket","coin","whistle"):
        if kind=="ticket":
            note(0,.16,880);note(.12,.27,1320)
            layer(.21,.27,lambda t:.05*rng.uniform(-1,1)*(int(t*92)%2))
        elif kind=="coin":
            for f in (1470,2180,3480):note(0,.39,f,.053,11)
        else:
            for f in (2070,2115):note(0,.31,f,.064,2,135)
    elif kind in ("crunch","shutter","page_flip","stamp","punch_clock","box_crash","lights_off"):
        hits={"crunch":5,"shutter":2,"page_flip":1,"stamp":1,"punch_clock":2,"box_crash":10,"lights_off":1}[kind]
        for i in range(hits):
            at=i*(.043 if kind=="crunch" else .092)
            low=kind in ("stamp","box_crash","lights_off","punch_clock")
            note(at,.22,rng.uniform(65,135) if low else 510,.17 if low else .035,21,-70)
            layer(at,.19,lambda t:.18*rng.uniform(-1,1)*math.exp(-(15 if kind=="page_flip" else 39)*t))
        if kind=="punch_clock":note(.14,.34,1180,.07,8)
        if kind=="lights_off":note(0,.64,174,.12,5,-110)
    elif kind=="error_buzz":
        for f in (98,101,294):note(0,.57,f,.10,2)
    elif kind == "sting":
        for i,f in enumerate((392, 587.33, 739.99)):
            note(i*.135, .52 if i<2 else min(1.7,duration-.27), f, .105, 2.8)
    elif kind == "ding":
        note(0,.42,1050,.12,9)
        note(.045,.45,1575,.062,7)
    elif kind == "buzzer":
        for f in (106,110,326):
            note(0,.66,f,.10,2)
    elif kind == "pop":
        note(0,.10,144,.20,25,-260)
        note(.06,.5,640,.10,4,-560)
    elif kind == "glitch":
        for i,f in enumerate((328,1480,162,900,480,104)):
            note(i*.066,.083,f,.084,7,(-1)**i*470)
        layer(0,.36,lambda t:.036*rng.uniform(-1,1)*(int(t*41)%2))
    elif kind in ("stomp","thunk"):
        note(0,.33,104 if kind=="stomp" else 77,.21,14,-55)
        layer(.01,.15,lambda t:.13*rng.uniform(-1,1)*math.exp(-36*t))
    elif kind == "train_whistle":
        # Three slightly detuned steam pipes rise to pitch, then vent under the first line.
        def whistle(t):
            pressure = (1-math.exp(-44*t))*math.exp(-7*max(0,t-.18))
            phase = t-.005*(1-math.exp(-20*t))-.09*max(0,t-.21)**2
            pipes = sum(math.sin(TAU*f*phase)+.17*math.sin(2*TAU*f*phase)
                        for f in (393,493,589))
            return pressure*(.058*pipes+.027*rng.uniform(-1,1))
        layer(0,.74,whistle)
        layer(.15,.74,lambda t:.13*whistle(t))
    elif kind == "beep_loop":
        for i in range(min(8,int(duration/.51)+1)):
            note(i*.51,.15,820 if i%2==0 else 1120,.06,12)
    elif kind == "horns":
        for at,hz in [(0,340),(.37,267),(.91,440)]:
            for f in (hz,hz*1.25):
                note(at,.43,f,.046,.95)
    elif kind in ("clunk","impact_big"):
        note(0,.48,88,.28,10,-57)
        note(.02,.28,240,.13,14,-290)
        layer(0,.34,lambda t:.30*math.exp(-18*t)*rng.uniform(-1,1))
        if kind=="impact_big":
            note(.04,.74,67,.23,5,-26)
            note(.12,.29,1170,.11,12,-1100)
    elif kind in ("exhale","whoosh","swish","rustle","zip"):
        length={"exhale":.86,"whoosh":.39,"swish":.83,"rustle":.41,"zip":1.06}[kind]
        smoothed=0
        def air(t):
            nonlocal smoothed
            noise=rng.uniform(-1,1)
            smoothed=.86*smoothed+.14*noise
            env=math.sin(math.pi*t/length)
            if kind in ("rustle","zip"):
                return .11*noise*env*(.62+.38*math.sin(133*t))
            return .42*smoothed*env
        layer(0,length,air)
        if kind=="zip":note(0,length,460,.05,1,320)
    elif kind in ("steps","march"):
        for i in range(7):
            at=i*(.44 if kind=="march" else .32)
            note(at,.21,116+i%2*18,.15,22,-68)
            layer(at,.10,lambda t:.14*rng.uniform(-1,1)*math.exp(-28*t))
    elif kind in ("drip","gurgle"):
        for i in range(1 if kind=="drip" else 18):
            note(i*.15,.18,rng.uniform(190,440),.10,17,2300)
    elif kind in ("creak","groan"):
        for hz in (132,168,213):
            note(0,1.04,hz,.044,1,-25)
        if kind=="creak":
            for i in range(13):note(i*.065,.045,490-i*16,.06,32)
    elif kind=="snip":
        note(0,.082,1260,.10,42,-1300)
        layer(0,.072,lambda t:.19*rng.uniform(-1,1)*math.exp(-38*t))
    else:
        raise ValueError(kind)


def save(path, left, right):
    samples = array("h",[0])*(2*len(left))
    for side,values in enumerate((left,right)):
        samples[side::2] = array("h",(max(-32768,min(32767,round(v))) for v in values))
    with wave.open(str(path),"wb") as f:
        f.setparams((2,2,RATE,0,"NONE",""))
        f.writeframes(samples.tobytes())


def render(folder):
    episode=json.loads((folder/"episode.json").read_text())
    starts={}
    length=0
    for beat,frames in episode["cuts"]:
        starts[beat]=length
        length+=frames*FRAME
    names={}
    for row in run(["say","-v","?"]).decode().splitlines():
        m=re.match(r"^(.*?)\s+([a-z]+_[A-Z]+)\s+#",row)
        if m:
            full,locale=m.groups()
            names[full.split(" (")[0],locale]=full
    left=array("i",[0])*length
    right=array("i",[0])*length
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        scratch=Path(tmp)
        @lru_cache(None)
        def line(role,words,budget):
            name,locale,wpm,pitch=CAST[role]
            if (name,locale) not in names:
                name=FALLBACK[name]
            path=scratch/"speech.aiff"
            run(["say","-v",names[name,locale],"-r",str(wpm),"-o",str(path),words])
            hz=round(RATE*2**(pitch/12))
            filters=f"aresample={RATE},asetrate={hz},aresample={RATE},highpass=f=70"
            if role=="HEISENBUG":filters+=",acrusher=bits=8:mix=0.35:samples=5"
            if role=="TODO":filters+=",aecho=0.8:0.75:95|185:0.36|0.18"
            raw=trim_voice(pcm(run(["ffmpeg","-v","error","-i",str(path),"-af",filters,
                                     "-ac","1","-ar",str(RATE),"-f","s16le","pipe:1"])))
            if len(raw)>budget:
                raw=trim_voice(ffmpeg_input(raw,f"atempo={len(raw)/(budget-.04*RATE):.7f}"))
            if len(raw)>budget:
                raise ValueError(words)
            gain=17400/max(map(abs,raw))
            return array("h",(round(v*gain*min(1,(i+1)/130,(len(raw)-i)/220)) for i,v in enumerate(raw)))

        def place(samples,start,pan=0,gain=1):
            if start+len(samples)>length:
                raise ValueError("Speech exceeds episode")
            for channel,weight in ((left,1-max(0,pan)),(right,1+min(0,pan))):
                for i,v in enumerate(samples):
                    channel[start+i]+=round(v*gain*weight)

        for beat,frame,role,words,frames in episode["lines"]:
            start=starts[beat]+frame*FRAME
            budget=frames*FRAME
            if role=="LOOP" and words=="Next stop: Monday!":
                laugh=min(15*FRAME,budget//3)
                clip=line(role,words,budget-laugh)
                place(clip,start)
                place(line(role,"Ha ha ha!",laugh),start+len(clip))
            elif role=="TWINS":
                halves={"first! We're—":("first!","We're"),"done! We're—":("done!","We're")}
                if words in halves:
                    first,last=halves[words]
                    delay=budget//2
                    place(line("YELLOW",first,delay),start,.73)
                    place(line("RED",last,budget-delay),start+delay,-.73)
                else:
                    delay=3*FRAME
                    for i,part in enumerate(("RED","YELLOW")):
                        place(line(part,words.split(" ")[0] if words=="Mine! Mine!" else words,budget-delay),
                              start+i*delay,(-.73,.73)[i])
            elif role=="TEAM":
                delay=round(.04*RATE)
                for i,part in enumerate(("CLAUDE","GPT","GEMINI")):
                    place(line(part,words.replace("wait().","wait."),budget-2*delay),start+i*delay,(i-1)*.48,.59)
            elif role=="SQUAD":
                clip=line(role,"ぬるぽ！",budget-5*FRAME)
                for i,pitch in enumerate((-2,-.5,1,2.5)):
                    hz=round(RATE*2**(pitch/12))
                    shifted=ffmpeg_input(clip,f"asetrate={hz},aresample={RATE}")
                    place(shifted,start+i*round(.047*RATE),-.65+.43*i,.48)
            elif role=="AMERICAN":
                # Leave a beat before the final shout, timed to the arm lift and lettering.
                setup,shout=words.rsplit(" ",1)
                place(line(role,setup,49*FRAME),start,0,1.16)
                place(line(role,shout.title(),17*FRAME),starts[beat]+55*FRAME,0,1.48)
            elif role=="LAST":
                place(line("SQUAD","ぬるぽ…",budget),start,.34,.81)
            elif role=="BOTH":
                delay=round(.06*RATE)
                place(line("HEAD",words,budget-delay),start,-.72)
                place(line("incoming",words,budget-delay),start+delay,.72)
            else:
                words=words.removeprefix("[off-screen] ")
                if words=="...":continue
                spoken={"Line 42. 03:14:07.":"Line forty two. Oh three fourteen oh seven.",
                        "kill -9!":"Kill minus nine!", "As I was saying— GOTO 10!":"As I was saying, go to ten!",
                        "You don't need all 412 pages. Just the one line.":"You don't need all four hundred twelve pages. Just the one line.",
                        "I need v1!":"I need version one!", "I need v2!":"I need version two!","break;":"Break!", "<= → <.":"Less than or equal to. Less than.",
                        "GAH!":"Gah!"}.get(words,words)
                place(line(role,spoken,budget),start,{"HEAD":-.55,"incoming":.55}.get(role,0))
        # A motor in the set idles between footsteps and speech. Fade it out with the title.
        motor=86+int(folder.name.split("_")[0][2:])*7
        fx=array("i",(round(405*math.sin(TAU*motor*i/RATE)*(1+.23*math.sin(4*i/RATE))*
                            min(1,i/1900,(length-i)/7700)) for i in range(length)))
        for beat,frame,kind in episode["sounds"]:
            effects(fx,starts[beat]+frame*FRAME,kind,(length-starts[beat]-frame*FRAME)/RATE)
        save(scratch/"voice_temp.wav",left,right)
        save(scratch/"sfx.wav",fx,fx)
        run(["ffmpeg","-v","error","-i",str(scratch/"voice_temp.wav"),"-i",str(scratch/"sfx.wav"),
             "-filter_complex","amix=inputs=2:normalize=0,acompressor=threshold=0.11:ratio=4:attack=3:release=75,alimiter=limit=0.18:level=0:latency=1",
             "-ar",str(RATE),str(scratch/"sum.wav")])
        normalize(scratch/"sum.wav",scratch/"mix_temp.wav")
        for name in ("voice_temp.wav","sfx.wav","mix_temp.wav"):
            (scratch/name).replace(folder/name)


if __name__=="__main__":
    for slug in sys.argv[1:]:
        render(ROOT/slug)
