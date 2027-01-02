"""Original music + sound effects, mixed under the narration -> audio/mix.wav"""
import numpy as np, soundfile as sf, json, os
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=48000;rn=np.random.default_rng(5)
T=json.load(open(P+'/timeline.json'));N=int(T['total']*SR);st=[s['start'] for s in T['scenes']]
mus=np.zeros((N+SR*3,2));fx=np.zeros((N+SR*3,2));vo=np.zeros(N+SR*3)
f=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR
def lp(x,k):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/k)**4),len(x))
def hp(x,k): return x-lp(x,k)
def add(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=len(b) or i<0:return
    x=x[:len(b)-i];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.2;b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.2
def env(d,a,r):t=tt(d);return np.minimum(1,t/a)*np.exp(-t*r)
memo={}
def uke(m,d=1.0):
    if (m,d) in memo:return memo[m,d]
    p=int(SR/f(m));b=lp(rn.uniform(-1,1,p*4),5200)[:p];o=np.zeros(int(d*SR));cur=b.copy()
    for i in range(0,len(o)-p,p):o[i:i+p]=cur;cur=.994*(.5*cur+.5*np.roll(cur,1))
    o*=np.minimum(1,np.arange(len(o))[::-1]/2000);memo[m,d]=o/np.abs(o).max();return memo[m,d]
def mar(m,d=.7):t=tt(d);w=2*np.pi*f(m)*t;return (np.sin(w)*np.exp(-t*6)+.3*np.sin(4*w)*np.exp(-t*18)+.08*np.sin(10*w)*np.exp(-t*40))*np.minimum(1,t/.002)
def bell(m,d=1.4):t=tt(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.5*np.sin(2.76*w)*np.exp(-t*5)+.25*np.sin(5.4*w)*np.exp(-t*9))*np.exp(-t*3.6)*np.minimum(1,t/.002)*.6
def bass(m,d=.42):t=tt(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.25*np.sin(2*w))*env(d,.006,4.5)
def pad(ns,d):
    t=tt(d);x=sum(np.sin(2*np.pi*f(n)*t*k+n)+.4*np.sin(4*np.pi*f(n)*t*k) for n in ns for k in(.998,1.002));return x/len(ns)/2*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
def kick():t=tt(.25);return np.sin(2*np.pi*(48*t+55*(1-np.exp(-t*30))/30*2))*np.exp(-t*15)
def clap():t=tt(.16);return lp(hp(rn.normal(0,1,len(t)),900),5500)*np.exp(-t*28)*.5
def shk():t=tt(.06);return hp(rn.normal(0,1,len(t)),6000)*np.exp(-t*55)*.3
def whoosh(d=.55):t=tt(d);n=rn.normal(0,1,len(t));k=t/d;return (lp(n,900)*(1-k)+lp(n,4200)*k)*np.sin(np.pi*k)**2*1.1
def popS():t=tt(.12);return np.sin(2*np.pi*(380*t+2600*t*t))*np.exp(-t*32)
def horn(a,d=.3):t=tt(d);x=sum(np.sign(np.sin(2*np.pi*q*t))*.3 for q in(a,a*1.26));return lp(x,2200)*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.03)
def tape():t=tt(.6);return hp(rn.normal(0,1,len(t)),1800)*(.5+.5*np.sign(np.sin(2*np.pi*55*t)))*np.sin(np.pi*t/.6)*.3
def motor(d):t=tt(d);q=78+14*np.sin(2*np.pi*.4*t);ph=2*np.pi*np.cumsum(q)/SR;return lp(np.sign(np.sin(ph))*.5+.4*np.sin(ph*2)+rn.normal(0,.25,len(t)),650)*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.5)
# ---- music: thoughtful pizzicato (scenes 1-2), then bright and bouncy
def slow(t0,t1,bpm=92):
    b=60/bpm;k=0;ch=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]];t=t0
    while t<t1-.1:
        c=ch[(k//4)%4];add(mus,uke(c[0]-12,.9),t,.34) if k%4==0 else None
        for j in(0,.5):
            if t+j*b<t1:add(mus,uke(c[(k*2+int(j*2))%3]+12,.5),t+j*b,.16,.25 if j else -.25)
        if k%4==2 and t<t1-.5:add(mus,mar(c[2]+12),t,.16)
        t+=b;k+=1
slow(.05,st[2]+.7)
def bright(t0,t1,bpm=112):
    b=60/bpm;ch=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]];mel=[76,79,84,79,0,76,79,0, 74,79,83,79,0,74,71,0, 72,76,81,76,0,72,76,0, 77,81,84,81,79,77,76,74];k=0;t=t0
    while t<t1-.05:
        bar=int(k//8);c=ch[bar%4];e=k%8;big=t>=st[7]
        if e in(0,3,4,6,7):
            for i,n in enumerate([c[0],c[1],c[2],c[0]+12]):add(mus,uke(n,.55),t+i*.011*(1 if e!=3 else .6),.13 if e in(0,4) else .095,-.3)
        if e==0:add(mus,bass(c[0]-24),t,.4);add(mus,pad([n for n in c],b*4),t,.05)
        if e==4:add(mus,bass(c[2]-24),t,.34)
        if e in(0,4):add(mus,kick(),t,.38)
        if e in(2,6):add(mus,clap(),t,.26,.1)
        add(mus,shk(),t,.2 if e%2 else .12,.35)
        m=mel[(k)%32]
        if m and (bar//4)%2==0 or (m and big):add(mus,mar(m),t,.2,.3)
        if big and m and e in(0,4):add(mus,bell(m+12,.9),t,.06,-.4)
        t+=b/2;k+=1
    for i,n in enumerate([60,64,67,72,76,84]):add(mus,uke(n,1.0),t1+i*.03,.16);add(mus,bell(n+12),t1+i*.03,.06)
bright(st[2]+1.15,T['total']-1.3)
# ---- sound effects on picture
for s in st[1:]:add(fx,whoosh(),s-.3,.3)
S=lambda i,t:st[i]+t
t=tt(6.2);am=lp(rn.normal(0,1,len(t)),420)*.5*np.minimum(1,t/.3)*np.minimum(1,(6.2-t)/.4);add(fx,am,0,.22)
for a,u,p in[(392,.05,-.5),(392,.28,-.5),(311,1.0,.6),(466,2.6,-.6),(466,2.78,-.6),(330,4.3,.5),(392,5.3,-.4)]:add(fx,horn(a,.2 if a>350 else .42),S(0,u),.1,p)
for i in range(4):add(fx,popS(),S(1,.5+i*.42),.3,-.4+.27*i)
for i,n in enumerate([72,76,79,84,88]):add(fx,bell(n),S(2,1.2+i*.08),.2,-.3+.15*i)
add(fx,bell(88,.8),S(2,.5),.2);add(fx,bell(93,.8),S(2,.62),.2)
for i in range(6):add(fx,popS(),S(3,.7+i*.13),.17,(-.3,.3)[i%2])
for u in(2.9,3.75,5.3):add(fx,popS(),S(3,u),.42)
for i,n in enumerate([76,83,88]):add(fx,bell(n),S(3,5.78+i*.09),.3)
for i in range(3):add(fx,popS(),S(4,1.35+i*.95),.3,(-.3,.3)[i%2])
add(fx,tape(),S(4,3.55),.4);add(fx,bell(84),S(4,4.35),.24)
d=T['scenes'][5]['dur'];add(fx,motor(d),S(5,0),.13);add(fx,horn(520,.13),S(5,2.7),.13);add(fx,horn(520,.16),S(5,2.9),.13);add(fx,popS(),S(5,.5),.3)
add(fx,bell(81),S(6,.1),.34);add(fx,bell(77,1.6),S(6,.42),.34)
def burst():
    t=tt(.5);return lp(rn.normal(0,1,len(t)),3800)*np.exp(-t*14)
for a in(S(6,2.35),S(7,.85),S(7,3.3),S(8,.35)):add(fx,burst(),a,.2);[add(fx,bell(n,.9),a+.05+i*.05,.09,rn.uniform(-.6,.6)) for i,n in enumerate([88,91,95,100])]
for i in range(5):add(fx,bell([76,79,83,84,88][i],.9),S(7,2.35+i*.16),.17)
add(fx,popS(),S(8,3.72),.42);add(fx,bell(84),S(8,3.75),.24);add(fx,popS(),S(8,4.22),.42);add(fx,bell(91),S(8,4.25),.24)
for i,s in enumerate(T['scenes']):
    y,_=sf.read(f'{P}/audio/vo/{i+1}.wav');k=int(s['vo']*SR);vo[k:k+len(y)]+=y
# duck music and effects while someone speaks
e=np.convolve(np.abs(vo[::480]),np.ones(30)/30,'same');e=np.clip(e/.045,0,1);e=np.convolve(e,np.ones(18)/18,'same');duck=1-.62*np.interp(np.arange(len(vo)),np.arange(len(e))*480,e)
# light room reverb on music/fx
def rev(x):
    n=int(1.1*SR);ir=rn.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*6.5)[:,None]*.018;L=len(x)+n
    return x+np.stack([np.fft.irfft(np.fft.rfft(lp(x[:,c],5000),L)*np.fft.rfft(ir[:,c],L),L)[:len(x)] for c in(0,1)],1)
m=rev(mus);m/=np.abs(m).max();x=rev(fx)
out=(m*.34+x*.55)*duck[:,None]+vo[:,None]*.95
out=out[:N];fd=int(.5*SR);out[-fd:]*=np.linspace(1,0,fd)[:,None];print('peak',np.abs(out).max());out=np.tanh(out*.95)
sf.write(P+'/audio/mix.wav',out/np.abs(out).max()*.93,SR)
