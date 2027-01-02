"""Bangla narration -> audio/vo/N.wav + timeline.json. Usage: voice.py <model_dir>"""
import sherpa_onnx, soundfile as sf, numpy as np, json, os, sys, subprocess, re
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B=sys.argv[1]
os.makedirs(P+'/audio/vo',exist_ok=True); os.makedirs(P+'/audio/vo_raw',exist_ok=True)
# the model only knows the precomposed letters
norm=lambda s:s.replace('\u09af\u09bc','\u09df').replace('\u09a1\u09bc','\u09dc').replace('\u09a2\u09bc','\u09dd')
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
  vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=B+'/model.onnx',tokens=B+'/tokens.txt',lexicon='',data_dir=''),num_threads=4)))
FPS=30; LEAD=.45; now=0; out=[]
for i,l in enumerate(json.load(open(P+'/script.json'))):
    parts=[p.strip() for p in re.findall(r'[^।!?]+[।!?]',norm(l['text']))]
    x=[];marks=[]
    for p in parts:
        a=t.generate(p,sid=0,speed=.9); y=np.array(a.samples,dtype=np.float32); sr=a.sample_rate
        on=np.where(np.abs(y)>.012)[0]; y=y[max(0,on[0]-2200):on[-1]+1500]
        y[-600:]*=np.linspace(1,0,600); y/=np.abs(y).max()/.8
        s=sum(map(len,x))/sr; marks.append([p,s,s+len(y)/sr]); x+=[y,np.zeros(int(.22*sr),np.float32)]
    x=np.concatenate(x[:-1]); raw=f'{P}/audio/vo_raw/{i+1}.wav'; sf.write(raw,x,sr)
    af='highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,treble=g=2:f=5000'
    if 'pitch' in l: af=f"rubberband=pitch={l['pitch']}:formant=preserved,"+af
    fn=f'{P}/audio/vo/{i+1}.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',af+',loudnorm=I=-16:TP=-2','-ar','48000','-ac','1',fn],check=True)
    y,sr2=sf.read(fn); d=len(x)/sr; n=int(d*FPS)
    env=[float(np.sqrt((y[int(k/FPS*sr2):int((k+1)/FPS*sr2)]**2).mean()+1e-12)) for k in range(n)]; m=max(env)
    dur=round((LEAD+d+l['tail'])*FPS)/FPS
    out.append(dict(start=now,dur=dur,vo=now+LEAD,lead=LEAD,voDur=d,marks=marks,env=[round(e/m,3) for e in env])); now+=dur
    print(i+1,round(d,2),round(dur,2))
json.dump(dict(fps=FPS,total=now,scenes=out),open(P+'/timeline.json','w'),ensure_ascii=False); print('total',now)
