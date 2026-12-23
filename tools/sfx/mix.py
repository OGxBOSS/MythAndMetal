import numpy as np,subprocess,json,os,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample
from an import load,SR
D={'s':'oga/sword_-_starninjas_1/','c':'oga/sword_clash_-_starninjas_0/','k':'oga/kenney_casino-audio/','r':'oga/RPGsounds_Kenney/','b':'oga/sfx_breaking_and_falling/bfh1_','w':'oga/100-CC0-wood-metal-SFX/'}
M={}
def src(n):
    if n not in M:
        f=D[n[0]]+n[2:]+'.ogg' if n[1:2]==':' else f'voice/{n[1:]}.wav' if n[0]=='@' else f'raw/{n}.mp3';x=load(f).astype(np.float64);assert len(x)>300,n
        # drop the offset hum below 25 Hz, bring the peak to 1
        x=sosfilt(butter(2,25,'hp',fs=SR,output='sos'),x);M[n]=x/np.abs(x).max()
    return M[n]
def lp(x,f):return sosfilt(butter(2,f,'lp',fs=SR,output='sos'),x)
def hp(x,f):return sosfilt(butter(2,f,'hp',fs=SR,output='sos'),x)
def shelf(x,f,db):l=lp(x,f);return l+(x-l)*10**(db/20)
def pk(x):n=220;e=np.convolve(x**2,np.ones(n)/n,'same');return e.argmax()
def cut(n,a=0,b=None,p=1,fi=.002,fo=.05):
    x=src(n)[int(a*SR):int(b*SR) if b else None].copy()
    if p!=1:x=resample(x,int(len(x)/p))
    i,o=int(fi*SR),min(len(x),int(fo*SR));x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2;return x
_r=np.random.default_rng(5)
def ir(t,f):n=int(t*SR);x=_r.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/t);x[:int(.012*SR)]=0;return lp(hp(x,180),f)
HALL=ir(1.0,4200);HALL/=np.sqrt((HALL**2).sum());ROOM=ir(.35,3500);ROOM/=np.sqrt((ROOM**2).sum())
# layers: (clip, time of its loudest point or start, gain dB). al=1 puts the loudest moment at that time
def mix(L,dur,wet=.16,rv=HALL,db=-1):
    y=np.zeros(int(dur*SR)+1)
    for x,t,g,al in L:
        i=int(t*SR)-(pk(x) if al else 0)
        if i<0:x=x[-i:];i=0;n=60;x=x.copy();x[:n]*=np.linspace(0,1,n)
        x=x[:len(y)-i];y[i:i+len(x)]+=x*10**(g/20)
    if wet:y=y+fftconvolve(y,rv)[:len(y)]*wet
    n=int(min(.12,dur*.3)*SR);y[-n:]*=np.linspace(1,0,n)**2
    # soft limit, then level
    p=np.sort(np.abs(y))[-60];y=np.tanh(y/p*1.05);return y/np.abs(y).max()*10**(db/20)
H=.24 # the blow lands this long after the sound starts
def sword(i,sw,fl,g=-3):return mix([(shelf(cut(f's:sword.{sw}'),5000,-7),H-.02,-5,1),(shelf(cut(fl),5500,-5),H,g,1),(lp(cut('b:hit_07'),900),H,-3,1),(shelf(cut('r:chop',p=1.1),3000,-4),H,-3,1)],.8,.09)
def clash(i,c,sw):return mix([(shelf(cut('sw2'),3000,-3),H-.06,-13,1),(shelf(cut(f'c:sword_clash.{c}'),4500,-8),H,-1,1),(shelf(cut(f'c:sword_clash.{sw}',p=.8),3500,-10),H+.004,-8,1),(cut('w:metal_hit_03',p=.9),H,-7,1),(lp(cut('b:hit_07'),700),H,-7,1)],1.0,.12)
def shield(i,wd,mt,c,p=1):return mix([(shelf(cut('sw2'),3000,-3),H-.06,-12,1),(cut(wd,p=.85*p),H,-1,1),(lp(cut('w:wood_slam_04',p=.8*p),1800),H,-3,1),(shelf(cut(mt,p=p),4000,-6),H,-8,1),(shelf(cut(f'c:sword_clash.{c}',p=.9),4000,-12),H,-9,1)],.9,.1)
def arrow(i,bow,hit,sh=0):
    L=[(cut(*bow),0.0,-4,0),(hp(cut('sw2',p=1.7),900),H-.07,-17,1),(cut(hit),H,-2,1)]
    if sh:L+=[(cut('w:wood_hit_08',p=.9),H,-4,1),(cut('w:metal_hit_03'),H,-15,1)]
    else:L+=[(lp(cut('b:hit_07'),700),H,-9,1)]
    return mix(L,.75,.08)
C={}
def add(n,*v):C[n]=list(v)
add('sword',sword(0,3,'cut3'),sword(1,4,'cut1'),sword(2,7,'cut4'),sword(3,1,'cut3',-2),sword(4,6,'cut4'))
add('clash',clash(0,1,3),clash(1,4,7),clash(2,8,2),clash(3,10,5))
add('shield',shield(0,'w:wood_hit_08','sh3',2),shield(1,'w:wood_hit_09','w:metal_hit_03',7,.94),shield(2,'w:wood_hit_04','sh3',5,1.06),shield(3,'w:wood_hit_08','b:metal_hit_05',9,.9))
b1=('bo3',.24,.42);b2=('bo4',0,.2)
add('arrow',arrow(0,b1,'ar1'),arrow(1,b2,'ar4'),arrow(2,('bo1',.08,.24),'ar1'))
add('arrows',arrow(0,b1,'ar3',1),arrow(1,b2,'ar2',1))
add('heavy',mix([(cut('sw2',p=.7),H-.05,-7,1),(cut('cut1',p=.8),H,-4,1),(cut('r:chop',p=.75),H,-3,1),(cut('b:hit_02'),H,-3,1),(shelf(cut('s:sword.5',p=.8),4000,-9),H,-10,1)],.95),mix([(cut('sw2',p=.75),H-.05,-7,1),(cut('cut4',p=.8),H,-3,1),(cut('w:wood_slam_04',p=.8),H,-4,1),(cut('b:hit_02',p=.9),H,-3,1)],.95))
add('claw',mix([(cut('sw2',p=1.1),H-.06,-8,1),(shelf(cut('cut4',p=.9),4000,-5),H,-1,1),(lp(cut('b:hit_07'),900),H,-5,1)],.8),mix([(cut('sw2'),H-.06,-8,1),(shelf(cut('cut1',p=1.1),4000,-5),H,-1,1),(lp(cut('b:hit_02'),900),H,-7,1)],.8))
add('gallop',mix([(hp(cut('ho2',.24,1.5,fi=.01,fo=.35),60),0,-2,0),(lp(cut('b:hit_07'),300),.05,-14,1)],1.35,.08),mix([(cut('ho3',5.0,6.45,fi=.02,fo=.35),0,-1,0)],1.45,.06),mix([(cut('ho3',7.3,8.75,p=1.03,fi=.02,fo=.35),0,-1,0)],1.4,.06))
add('neigh',mix([(cut('ne2',.12,1.35,fo=.2),0,0,0)],1.4,.2),mix([(cut('ne1',3.33,5.35,fi=.02,fo=.25),0,0,0)],2.1,.18))
add('fall',mix([(cut('bf1',.2,1.0),0.1,0,1),(shelf(cut('w:metal_falling_02'),4000,-8),.16,-17,1),(cut('r:cloth1'),.1,-12,1)],1.05,.12,ROOM),mix([(cut('bf3',.12,1.3),.22,-1,1),(shelf(cut('r:metalPot1',p=.8),2500,-8),.26,-18,1)],1.15,.12,ROOM),mix([(cut('bf2',.55,1.2,p=.9),.1,0,1),(cut('bf1',.62,1.1),.42,-7,1),(shelf(cut('w:metal_falling_01',.1,.9),4000,-8),.4,-19,1)],1.0,.12,ROOM))
add('cry',mix([(cut('de1'),0,0,0)],.65,.14),mix([(cut('de2',.1,.6),0,0,0)],.6,.14),mix([(cut('de4',.22,.8),0,0,0)],.7,.14),mix([(cut('de3',p=.94),0,0,0)],.45,.14))
add('ready',mix([(shelf(cut('dr1',.02,1.0,fo=.4),5000,-6),0,-1,0)],1.15,.2),mix([(hp(shelf(cut('dr3',.36,1.3,fo=.4),5000,-6),200),0,-1,0)],1.1,.2),mix([(shelf(cut('dr2',0,.8,fo=.25),5000,-5),0,-1,0),(cut('r:cloth2'),.1,-10,1)],.95,.2))
add('place',*[mix([(shelf(cut(f'k:card-place-{i}'),5000,-3),.06,0,1),(lp(cut('w:wood_hit_09',p=.9),900),.065,-8,1)],.32,.08,ROOM) for i in(1,2,3,4)])
add('slide',*[mix([(shelf(cut(f'k:card-slide-{i}'),5500,-3),.1,0,1)],.3,.05,ROOM) for i in(4,6,7,8)])
add('flip',mix([(cut('cf1',.33,.78),0,0,0)],.5,.08,ROOM),mix([(cut('k:card-fan-1',.14,.62),0,0,0)],.5,.08,ROOM))
add('shuffle',mix([(cut('k:card-shuffle',.12,2.2,fi=.01,fo=.1),0,-1,0)],2.15,.06,ROOM))
dr=lambda p,g=0,t=0:[(cut('ta4',p=p),t,g,0),(lp(cut('ta3',0,1.6,p=.75*p,fo=.8),500),t,g-3,0)]
add('turn',mix(dr(1)+dr(.94,-5,.2)+dr(.84,1,.42),1.7,.2))
add('drum',mix(dr(.8),1.1,.2))
def tail(x,t):n=int(t*SR);x=x.copy();x[-n:]*=np.linspace(1,0,n)**1.5;return x
add('horn',tail(mix([(hp(cut('hn3',.18,3.3,p=1.1,fi=.03,fo=.7),200),.05,-3,0),(hp(cut('hn3',.18,3.0,p=.74,fi=.03,fo=.7),140),0,0,0),(hp(cut('hn3',.4,2.2,p=.55,fi=.2,fo=.7),110),.05,-5,0),(cut('hn2',.38,2.8,fi=.05,fo=1.4),0,-15,0)]+dr(.8,-6,.02)+dr(.8,-6,.5),3.3,.3),1.4))
add('gong',mix([(cut('go3',.02,4.4,fi=.001,fo=2.4),0,0,0)],4.4,.1))
add('bell',mix([(hp(cut('be1',.05,3.4,fi=.001,fo=1.8),350),0,0,0)],3.3,.12))
add('heal',mix([(hp(cut('be1',.05,2.2,p=1.5,fi=.001,fo=1.2),500),0,-3,0),(hp(cut('be1',.05,2.0,p=2.0,fi=.001,fo=1.0),500),.13,-7,0),(hp(cut('be1',.05,1.6,p=2.25,fi=.001,fo=.9),500),.26,-9,0)],1.6,.25))
add('coin',mix([(shelf(cut('r:handleCoins2'),6000,-4),0,0,0),(shelf(cut('r:handleCoins',.1,.5,p=.9),6000,-6),.12,-8,0)],.6,.08,ROOM),mix([(shelf(cut('r:handleCoins',.04,.55),6000,-6),0,0,0)],.6,.08,ROOM))
add('trap',mix([(cut('tr1',p=.85),0.04,0,1),(shelf(cut('ch1',.1,1.15,fo=.4),5000,-5),.06,-7,0),(lp(cut('b:hit_07'),500),.05,-5,1)],1.2,.18))
add('scroll',mix([(cut('pa1',0,.78),0,-2,0)]+dr(.7,-6,.1),1.1,.12))
add('fallen',mix([(shelf(cut('rk1',.95,3.6,fo=1.2),5000,-4),0,0,0),(cut('w:wood_breaking_01',p=.8),.12,-4,1),(cut('w:wood_breaking_02',p=.7),.4,-8,1),(cut('b:hit_02',p=.7),.1,-1,1)],2.4,.16))
add('stone',mix([(cut('sw2',p=.8),H-.05,-9,1),(cut('b:rock_breaking_01',p=.85),H,-1,1),(cut('b:hit_02'),H,-3,1),(cut('w:wood_slam_02',p=.8),H,-6,1)],1.0,.16))
add('bolt',mix([(cut('sw2',p=.6),H-.09,-6,1),(cut('b:hit_02',p=.9),H,0,1),(shelf(cut('b:hit_06',p=.8),3000,-6),H,-7,1)],.8,.22))
add('stab',mix([(shelf(cut('r:drawKnife3'),5000,-4),.1,-10,1),(cut('cut3',p=.95),.22,0,1)],.65,.2))
add('guard',mix([(cut('r:handleSmallLeather'),.06,-7,1),(lp(cut('w:wood_hit_08',p=1.05),2200),.12,-3,1),(cut('w:metal_hit_03',p=1.1),.12,-14,1)],.5,.12,ROOM))
# the Generals shout their names (tools/sfx/voice): dry voice, a hall behind it, a low thump under Ono, wind under Cougar
def name(n,d,wet,*L):x=cut('@'+n);return tail(mix([(x,.02,0,0),*L],d,wet,BIG),.5)
BIG=ir(1.6,3600);BIG/=np.sqrt((BIG**2).sum())
add('hizu',name('hizu',2.1,.14));add('ono',name('ono',2.0,.12,(lp(cut('b:hit_07'),300),.03,-9,0)));add('jin',name('jin',1.5,.07));add('mugen',name('mugen',2.0,.11));add('cougar',name('cougar',1.5,.1,(shelf(cut('sw2',p=.7),2500,-6),0,-13,0)))
# creatures and special cards
w1=lambda p,t,g:(cut('fw2',.36,1.0,p=p,fo=.3),t,g,0)
add('faery',mix([w1(1.7,0,-6),w1(1.9,.16,-8),w1(2.1,.3,-10),(shelf(cut('fst',0,1.6,p=1.0,fo=.8),7000,-6),.1,-9,0),(cut('fbz',.12,.9,p=1.6,fi=.1,fo=.4),.05,-15,0)],1.7,.2),mix([w1(1.8,0,-6),w1(2.0,.14,-8),(cut('fsp',0,1.0,fo=.5),.12,-9,0),(cut('fbz',.12,.9,p=1.8,fi=.1,fo=.4),.1,-15,0)],1.4,.22))
add('sting',*[mix([(hp(cut('fbz',.12,.6,p=p,fi=.05,fo=.1),300),.0,-9,0),(cut('sw2',p=1.8),H-.03,-9,1),(cut('cut1',p=1.4),H,-3,1),(cut('fsp',.0,.6,p=1.3,fo=.3),H,-13,0)],.8,.16) for p in(1.7,2.0)])
add('fade',mix([w1(1.5,0,-7),(cut('fch',.05,2.0,p=1.35,fi=.01,fo=1.2)[::-1][-int(.9*SR):],0,-12,0),(cut('fst',0,1.4,p=.72,fo=.9),.1,-6,0)],1.6,.25))
add('mother',mix([(cut('fch',0,4.0,p=.8,fo=2),0,-2,0),(lp(cut('omm',.0,3.4,p=1.5,fi=.7,fo=1.4),2500),.1,-8,0),w1(.8,0,-3),w1(.9,.3,-5),w1(1,.55,-7)],3.4,.35))
add('roar',mix([(cut('ro1',.03,1.2,p=.82,fo=.4),0,0,0),(cut('ro4',.2,2.2,p=.95,fo=.7),.02,-6,0),(cut('ro2',2.4,4.6,p=.8,fi=.2,fo=1.2),.5,-8,0)],2.3,.24))
add('maul',mix([(cut('ro1',.4,1.0,p=.95,fi=.02,fo=.3),0,-4,0),(cut('cut3',p=.8),H,-2,1),(cut('bit',p=.8),H+.02,-5,1),(lp(cut('b:hit_07'),700),H,-3,1)],1.0,.12),mix([(cut('ro4',1.0,1.9,p=1.1,fi=.02,fo=.3),0,-5,0),(cut('cut2',p=.8),H,-2,1),(cut('bit',p=.7),H+.03,-5,1),(lp(cut('b:hit_07'),700),H,-3,1)],1.0,.12))
add('groan',mix([(cut('ro4',.8,2.2,p=.72,fi=.03,fo=1.0),0,-1,0),(lp(cut('b:hit_07',p=.6),400),.75,-3,1)],1.9,.2))
shk=lambda p,a,b:shelf(cut('@shkb',a,b,p=p,fi=.3,fo=.7),2500,-4)
add('ghost',mix([(cut('moa',.6,3.2,p=.8,fi=.4,fo=1.2),0,-3,0),(shk(.75,.2,1.9),.1,-9,0),(shk(.79,.2,1.9),.35,-13,0),(cut('whi',.8,1.8,fi=.1,fo=.3),.5,-9,0),(cut('clp',0,.35),0,-12,0)],2.8,.45))
add('spirit',mix([(cut('whi',2.7,3.4,p=1.1,fi=.05,fo=.2),0,-9,0),(cut('sw2',p=.75),H-.04,-4,1),(cut('cut2',p=.9),H,-2,1),(cut('moa',1.2,2.0,p=1.1,fi=.1,fo=.4),.1,-10,0)],1.0,.3))
add('poof',mix([(shelf(cut('smk',.08,1.2,fo=.6),4000,-4),0,-1,0),(cut('sw1',p=1.1),.16,-9,1),(cut('smp',.42,1.0),.02,-6,0)],1.1,.14),mix([(shelf(cut('smk',.08,1.2,p=1.12,fo=.6),4000,-4),0,-1,0),(cut('sw2',p=1.2),.2,-8,1)],1.0,.14))
add('star',*[mix([(cut('sw2',p=1.9),.08,-8,1),(cut('sw2',p=2.1),.15,-11,1),(cut(k,p=1.1),H,-1,1),(cut('cut1',p=1.2),H+.01,-6,1),(hp(cut('w:metal_hit_03',p=2),2500),H,-15,1)],.7,.1) for k in('kn1','kn2')])
add('build',mix([(cut('ham',2.86,3.4,fo=.2),.0,-3,0),(cut('ham',3.76,4.2,fo=.2),.36,0,0),(cut('stn'),.72,-4,1),(lp(cut('b:hit_07'),500),.8,-3,1)],1.3,.16))
add('mine',mix([(shelf(cut('pic',.24,.7,p=.8),6000,-6),0,-3,0),(shelf(cut('pic',.24,.7,p=.9),6000,-6),.34,-1,0),(cut('b:rock_breaking_01',p=1.2),.36,-7,1)],1.0,.25))
add('dig',mix([(cut('dig',.2,1.4),0,0,0)],1.1,.06))
add('pour',mix([(hp(cut('tea',.4,2.4,fi=.05,fo=.6),250),0,0,0)],1.9,.05,ROOM))
add('chop',mix([(cut('r:chop',p=.9),.05,0,1),(cut('w:wood_hit_08',p=.8),.05,-6,1),(cut('r:chop',p=1.0),.42,-1,1),(cut('w:wood_breaking_02',p=1.2),.44,-10,1)],.9,.14))
add('chant',mix([(lp(cut('omm',0,3.6,fi=.1,fo=1.4),3000),0,0,0),(lp(cut('omm',.2,3.6,p=.75,fi=.2,fo=1.4),2500),.08,-4,0),(cut('ta4',.0,.9),0,-9,0)],3.4,.35))
add('whisper',mix([(cut('whi',.75,3.4,fi=.1,fo=.3),0,0,0),(cut('whi',.75,2.4,p=1.12,fi=.1,fo=.3),.35,-7,0)],2.6,.2))
add('panic',mix([(hp(cut('scr',.4,3.6,fi=.1,fo=1.0),250),0,0,0)],3.1,.25))
add('eiei',tail(mix([(cut('@eiei'),0,0,0)]+dr(.9,-9,.05)+dr(.9,-9,.75)+dr(.8,-5,1.45),3.4,.2,BIG),.6))
# "it's waiting on you": two short low toots on the cow horn, brrp-brrp
tt=lambda p,t,g:[(hp(cut('hn3',.9,.9+.13*p,p=p,fi=.012,fo=.045),160),t,g,0),(lp(cut('b:hit_07'),500),t,g-14,0)]
add('nudge',mix(tt(1.0,.01,0)+tt(1.12,.19,-1),.5,.08,ROOM))
if __name__=='__main__':
    # one file: .15 s silence, then every clip with .06 s between them
    out=[np.zeros(int(.15*SR))];t=.15;idx={}
    for n,v in C.items():
        idx[n]=[]
        for x in v:
            d=len(x)/SR;idx[n].append([round(t,3),round(d,3)]);g=np.zeros(int(.06*SR));out+=[x,g];t+=d+len(g)/SR
    y=np.concatenate(out).astype(np.float32);print('clips',sum(map(len,idx.values())),'seconds',round(len(y)/SR,1))
    y.tofile('all.f32');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','all.f32','-c:a','libmp3lame','-b:a','96k','-write_xing','1','sfx.mp3'],check=True)
    json.dump(idx,open('sfx.json','w'),separators=(',',':'));print(os.path.getsize('sfx.mp3')//1024,'KB')
