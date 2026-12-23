# "Sakura, Sakura" (traditional, public domain), arranged for koto, bamboo flute, drone and bowls. Real CC0 recordings.
import numpy as np,subprocess,wave
from an import load,SR
from pit import f0
rng=np.random.default_rng(7);BT=60/54;BARS=46;N=int(BARS*4*BT*SR);dry=np.zeros((N+12*SR,2));wet=np.zeros_like(dry)
def rs(x,r):  # r: ratio, a number or one value per output sample
    if np.isscalar(r):t=np.arange(0,len(x)-1,r)
    else:t=np.cumsum(r)-r[0];t=t[t<len(x)-1]
    i=t.astype(int);f=t-i;return x[i]*(1-f)+x[i+1]*f
def lp(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(f/fc)**4),len(x))
def hp(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(f/fc)**2/np.sqrt(1+(f/fc)**4),len(x))
def hz(m):return 440*2**((m-69)/12)
K=[]
for n,m in[('kayac2',36),('kaya',45),('kaya3',57),('kaya4',69),('kayac5',72)]:
    x=load(f'mraw/{n}.mp3');i=int(np.argmax(np.abs(x)>.05*np.abs(x).max()));x=x[max(0,i-200):]
    p=[v for v in f0(x,hz(m)*.8,hz(m)*1.25)[1:8] if v>0];p=np.median(p) if p else hz(m)
    x=x/np.sqrt((x[:int(.8*SR)]**2).mean())*.1;K.append((m,p,x));print(n,m,round(1200*np.log2(p/hz(m))),'cents',round(len(x)/SR,1))
def put(x,t,g,pan,w):
    i=int((t%(N/SR))*SR);n=min(len(x),len(dry)-i);a=(pan+1)*np.pi/4
    for b,k in((dry,1),(wet,w)):b[i:i+n,0]+=x[:n]*g*k*np.cos(a);b[i:i+n,1]+=x[:n]*g*k*np.sin(a)
def koto(b,m,g=1,pan=None,ln=5,bend=0,w=.5,h=.012):
    k=min(K,key=lambda k:abs(k[0]-m)+(k[0]<m)*.3);r=hz(m)/k[1];n=int(ln*SR)
    if bend:  # press the string after plucking: the pitch leans up, then settles
        t=np.arange(n)/SR;c=bend*np.exp(-((t-.32)/.13)**2)
        r=r*2**(c/12)
    x=rs(k[2],r)[:n];f=min(len(x),int(1.2*SR));x=x.copy();x[-f:]*=np.linspace(1,0,f)**2;x=lp(x,2600+2600*min(g,1))
    put(x,b*BT+rng.normal(0,h)+.02,g*rng.uniform(.88,1.08),(m-60)/45 if pan is None else pan,w)
S=load('mraw/shk.mp3');S=S[int(.8*SR):int(8.4*SR)];S=S/np.sqrt((S**2).mean())*.1
def flute(b,m,beats,g=1,scoop=1.0,vib=.22):
    d=beats*BT;n=int(d*SR);t=np.arange(n)/SR;v=vib*np.clip((t-.55)/1.1,0,1)*np.sin(2*np.pi*np.cumsum(np.full(n,4.6)+.5*np.sin(t*.9))/SR)
    r=2**((m-69+v-scoop*np.exp(-t/.07))/12);L=S
    while len(L)<r.sum()+2*SR:  # hold longer than the recording: overlap it with itself
        c=int(.5*SR);u=np.linspace(0,1,c);L=np.concatenate([L[:-c],L[-c:]*np.cos(u*np.pi/2)+S[:c]*np.sin(u*np.pi/2),S[c:]])
    x=rs(L,r)[:n];n=len(x);t=t[:n];e=np.clip(t/.16,0,1)**1.4*np.clip((d-t)/.38,0,1)**1.3*(.72+.28*np.sin(np.pi*np.clip(t/d,0,1)))*(1+.1*np.sin(2*np.pi*4.6*t)*np.clip((t-.6),0,1))
    air=rng.normal(0,1,n);air=lp(hp(air,900),4200)*.012*np.exp(-t/.12)
    put(lp(x*e+air,3400),b*BT+rng.normal(0,.02),g,.22,.95)
T=load('mraw/tanp.mp3');T=lp(rs(T,hz(40)/ (hz(40)*2**(-31/1200))),1500);T=T/np.sqrt((T**2).mean())*.1
def drone(b,beats,g):
    n=int(beats*BT*SR);L=T
    while len(L)<n:c=2*SR;u=np.linspace(0,1,c);L=np.concatenate([L[:-c],L[-c:]*np.cos(u*np.pi/2)+T[:c]*np.sin(u*np.pi/2),T[c:]])
    x=L[:n].copy();f=int(3.5*SR);x[:f]*=np.linspace(0,1,f)**1.5;x[-f:]*=np.linspace(1,0,f)**1.5;put(x,b*BT,g,-.1,.6)
B=load('mraw/bowl.mp3');B=B[int(1.24*SR):];B=B/np.abs(B).max()*.5
def bowl(b,m,g):
    x=rs(B,hz(m)/(hz(80)*2**(-15/1200)));put(lp(x,2500),b*BT,g,-.3,1)
# notes: E in-scale (E F A B C)
E2,A2,B2,C3,E3,F3,A3,B3,C4,E4,F4,A4,B4,C5,E5,F5,A5=40,45,47,48,52,53,57,59,60,64,65,69,71,72,76,77,81
MEL=[[(0,A4,1),(1,A4,1),(2,B4,2)],[(0,A4,1),(1,A4,1),(2,B4,2)],[(0,A4,1),(1,B4,1),(2,C5,1),(3,B4,1)],[(0,A4,1),(1,B4,.5),(1.5,A4,.5),(2,F4,2)],
 [(0,E4,1),(1,C4,1),(2,E4,1),(3,F4,1)],[(0,E4,1),(1,E4,.5),(1.5,C4,.5),(2,B3,2)],[(0,A4,1),(1,B4,1),(2,C5,1),(3,B4,1)],[(0,A4,1),(1,B4,.5),(1.5,A4,.5),(2,F4,2)],
 [(0,E4,1),(1,C4,1),(2,E4,1),(3,F4,1)],[(0,E4,1),(1,E4,.5),(1.5,C4,.5),(2,B3,2)],[(0,A4,1),(1,A4,1),(2,B4,2)],[(0,A4,1),(1,A4,1),(2,B4,2)],[(0,E4,1),(1,F4,1),(2,B4,.5),(2.5,A4,.5),(3,F4,1)],[(0,E4,4)]]
BAS=[A2,A2,A2,F3,A2,E2,A2,F3,A2,E2,A2,A2,F3,E2]
CH=[[E3,A3,C4],[E3,A3,E4],[A3,C4,E4],[A3,C4,F4],[E3,A3,C4],[E3,B3,E4],[A3,C4,E4],[A3,C4,F4],[E3,A3,C4],[E3,B3,E4],[E3,A3,C4],[E3,A3,E4],[A3,C4,F4],[E3,B3,E4]]
# opening, bars 0-7: the strings wake up
b=0;drone(0,36,.24);bowl(0,64,.34);bowl(16,71,.2)
for t,m,g,bd in[(2,E3,.6,0),(3,B3,.55,0),(4,E4,.7,0),(7,F4,.6,0),(7.5,E4,.55,0),(9,C4,.6,0),(10,B3,.65,.9),(13,A3,.5,0),(13.5,B3,.5,0),(14,C4,.55,0),(14.5,E4,.6,0),(15,A4,.65,0),(17,B4,.75,.9),(19,A4,.55,0),(19.5,F4,.5,0),(20,E4,.7,0),(23,C4,.45,0),(23.33,E4,.45,0),(23.66,F4,.5,0),(24,A4,.7,0),(26,F4,.55,0),(27,E4,.65,0),(28,B3,.5,0),(29,C4,.5,0),(30,E4,.6,0)]:koto(t,m,g,bend=bd)
for t,m in[(0,E2),(8,A2),(16,E2),(24,F3-12),(28,E2)]:koto(t,m,.6,ln=7)
def bass(o,i,g=.6):
    koto(o,BAS[i],g,ln=6);koto(o+2,CH[i][0],g*.55)
# first time, bars 8-21: koto alone sings it
for i,B_ in enumerate(MEL):
    o=(8+i)*4;bass(o,i)
    for t,m,l in B_:
        koto(o+t,m,.95 if t==0 else .82,pan=.08,bend=.7 if l>=2 and m in(B4,F4) and i%2 else 0,w=.45)
        if l>=2 and i in(1,3,7,11):koto(o+t+1,m-12,.4);koto(o+t+1.5,m,.42)
        if t==2 and i in(2,6):koto(o+t-.09,m-1 if m==C5 else m,.3)
bowl(32,64,.24);bowl(72,64,.2);drone(56,34,.17)
for k,m in enumerate([E3,A3,B3,E4,A4,B4,E5]):koto(21*4+1.6+k*.13,m,.36+k*.03)
# between, bars 22-27: the flute answers over open strings
o=88;drone(o-2,30,.24);bowl(o,71,.2)
for t,m,l in[(1,E5-12,3),(4,F4,1),(5,A4,3),(9,B4,3),(12,C5,1),(13,B4,3),(17,A4,2),(19,F4,1),(20,E4,3.4)]:flute(o+t,m,l,.62)
for i,c in enumerate([[E2,B2,E3,B3],[A2,E3,A3,C4],[E2,B2,E3,B3],[F3-12,C3,F3,A3],[A2,E3,A3,C4],[E2,B2,E3,B3]]):
    for k,m in enumerate(c):koto(o+i*4+k*.5,m,.5-.05*k)
    koto(o+i*4+2.5,c[2],.3)
# second time, bars 28-41: the flute sings, the koto ripples under it
for i,B_ in enumerate(MEL):
    o=(28+i)*4;c=CH[i];koto(o,BAS[i],.55,ln=6)
    for k,m in enumerate([c[0],c[1],c[2],c[1],c[0]+12 if c[0]+12<=C5 else c[2],c[2],c[1]]):koto(o+.5+k*.5,m,.3 if k%2 else .36)
    for t,m,l in B_:flute(o+t,m,l*1.04,.86,scoop=.9 if l>=1 else .3)
    if i in(3,7):koto(o+3,A4,.45);koto(o+3.5,C5,.45)
    if i in(5,9):koto(o+3,E4,.42);koto(o+3.5,F4,.4)
bowl(112,64,.22);bowl(152,64,.2);drone(136,34,.17)
# close, bars 42-45: settles back into the opening
o=168
for t,m,g in[(0,E2,.55),(1,B3,.5),(2,E4,.55),(4,F4,.55),(5,E4,.5),(6,C4,.5),(7,B3,.55),(8,A2,.5),(9,A3,.42),(10,E4,.45),(12,E2,.5),(13,B3,.4)]:koto(o+t,m,g,ln=6)
bowl(o+8,71,.16)
# a wooden hall around it
n=int(3.4*SR);t=np.arange(n)/SR
def fconv(a,b):L=len(a)+len(b);return np.fft.irfft(np.fft.rfft(a,L)*np.fft.rfft(b,L),L)[:len(a)]
R=np.zeros_like(wet)
for c in(0,1):
    ir=rng.normal(0,1,n)*np.exp(-t/.62);ir=.75*lp(ir,2600)+.25*lp(ir*np.exp(-t/.25),6000);ir=hp(ir,170);ir[:int(.018*SR)]*=np.linspace(0,1,int(.018*SR));ir/=np.sqrt((ir**2).sum());R[:,c]=fconv(wet[:,c],ir)
y=dry+.6*R;y[:len(y)-N]+=y[N:];y=y[:N]  # what rings past the end rings on at the start, so it loops without a seam
for c in(0,1):y[:,c]=hp(y[:,c],35)
# even out the level gently
e=np.sqrt(np.convolve((y**2).mean(1)[::441],np.ones(150)/150,'same'));g=np.interp(np.arange(N),np.arange(len(e))*441,(np.maximum(e,1e-4)/np.median(e))**-.3);y*=g[:,None]
y=np.tanh(y/np.abs(y).max()*1.15)*.8
c=SR//2;z=np.concatenate([y[-c:],y,y[:c]])  # half a second extra at both ends, so the loop point is always clean
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(z,-1,1)*32767).astype('<i2').tobytes());w.close()
np.save('music.npy',y.astype(np.float32));print('seconds',N/SR,'rms dB',20*np.log10(np.sqrt((y**2).mean())))

subprocess.run('ffmpeg -v error -y -i music.wav -c:a libmp3lame -b:a 96k music.mp3',shell=True,check=True)
