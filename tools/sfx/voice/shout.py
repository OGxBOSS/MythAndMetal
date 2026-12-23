# turns calm takes into a shout: WORLD vocoder. pitch follows its own curve, vowels are held, the voice gets a harder edge
import numpy as np,pyworld as pw,wave,sys,os
from scipy.signal import butter,sosfilt,fftconvolve
from say import save
SR=24000
def rd(f):w=wave.open(f);return np.frombuffer(w.readframes(1<<30),'<i2').astype(np.float64)/32768
def tr(x):
    e=np.sqrt(np.convolve(x**2,np.ones(240)/240,'same'));i=np.where(e>.02*e.max())[0];return x[max(0,i[0]-240):i[-1]+480]
def shout(x,stretch,curve,form=1.0,edge=6,rough=0,breath=0,seed=1,soft=0):
    # stretch: [(from,to,times)] in shares of the word; curve: [(share of the result, Hz)]
    x=tr(x);f0,t=pw.harvest(x,SR,f0_floor=55,f0_ceil=400);f0=pw.stonemask(x,f0,t,SR);sp=pw.cheaptrick(x,f0,t,SR);ap=pw.d4c(x,f0,t,SR);n=len(f0)
    rate=np.ones(n)
    for a,b,k in stretch:rate[int(a*n):int(b*n)]=k
    rate=np.convolve(np.pad(rate,6,'edge'),np.ones(13)/13,'valid');pos=np.cumsum(rate)-rate[0];m=int(pos[-1]);idx=np.interp(np.arange(m),pos,np.arange(n));i0=idx.astype(int);i1=np.minimum(i0+1,n-1);fr=(idx-i0)[:,None]
    L=lambda A:np.exp(np.log(A[i0]+1e-16)*(1-fr)+np.log(A[i1]+1e-16)*fr)
    S=L(sp);A=np.clip(ap[i0]*(1-fr)+ap[i1]*fr,0,1);v=f0[np.round(idx).astype(int)]>0
    u=np.arange(m)/m;c=np.exp(np.interp(u,[p[0] for p in curve],np.log([p[1] for p in curve])));r=np.random.default_rng(seed)
    j=np.convolve(r.normal(0,1,m+8),np.ones(9)/9,'valid');c=c*(1+.012*j+.012*np.sin(np.arange(m)*.005*2*np.pi*5.5)*np.clip((u-.5)*3,0,1))
    k=S.shape[1];q=np.arange(k)*SR/2/(k-1);w=np.clip(np.arange(k)/form,0,k-1);wi=w.astype(int);S=S[:,wi]*(1-(w-wi))+S[:,np.minimum(wi+1,k-1)]*(w-wi)
    S=S*10**(edge*np.clip(np.log2(np.maximum(q,1)/700),-1,2.2)/10);A=np.clip(A+breath,0,1)
    if rough:
        A=np.clip(A+rough*.35*(q>1200),0,1)
    y=pw.synthesize(np.where(v,c,0),S.copy(order='C'),A.copy(order='C'),SR)
    if rough:  # vocal fry: every other pulse a little weaker
        ph=np.cumsum(np.interp(np.arange(len(y)),np.arange(m)*120,c))/SR;y*=1+rough*.5*np.sin(np.pi*ph*1.0)
    n=int(soft*SR)
    if n:y=y[np.argmax(np.abs(y)>.004*np.abs(y).max()):];y[:n]*=np.linspace(0,1,n)**2
    return y
def fin(y,drive=1.6,low=0):
    y=sosfilt(butter(2,110 if not low else 60,'hp',fs=SR,output='sos'),y);y/=np.sort(np.abs(y))[-40];y=np.tanh(y*drive)/np.tanh(drive);o=int(.06*SR);y[-o:]*=np.linspace(1,0,o);return y
G={
'hizu':[(f,dict(stretch=[(0,h,k),(h,.45,1.3),(.6,.97,3)],curve=[(0,200),(.25,235),(.45,285),(.75,300),(1,215)],form=1.06,edge=5,rough=.25,soft=.05)) for f,h,k in(('v/hizu00_0',.18,2.6),('v/hizu03_0',.18,2.6),('v/hizu06_0',.18,2.6),('v/hizu07_1',.18,2.6),('v/hizu06_0',.12,4),('v/hizu03_0',.12,4))],
'ono':[(f,dict(stretch=[(0,.4,1.9),(.55,.97,3)],curve=[(0,105),(.3,135),(.55,128),(.8,112),(1,72)],form=.9,edge=3,rough=.5)) for f in('v/ono00_0','v/ono02_1','v/ono04_2','v/ono06_0','u/ono18_1','u/ono20_2')],
'jin':[(f,dict(stretch=[(.25,.95,1.7)],curve=[(0,128),(.3,122),(1,92)],form=.98,edge=1.5,breath=.3)) for f in('v/jin01_1','v/jin05_2')],
'mugen':[(f,dict(stretch=[(0,.35,1.6),(.45,.8,2.6),(.8,1,1.5)],curve=c,form=1.03,edge=5,rough=.55)) for f in('m/mugen07_69','m/mugen05_76') for c in([(0,150),(.3,215),(.5,330),(.62,265),(.78,320),(1,150)],[(0,140),(.3,190),(.55,290),(.8,240),(1,130)])],
'cougar':[(f,dict(stretch=st,curve=[(0,190),(.25,260),(.5,245),(1,150)],form=1.03,edge=4,rough=.1)) for f in('t/cougar02','t/cougar09','t/cougar00') for st in([(.35,.95,1.0)],[(.12,.4,1.5),(.5,.9,1.5)])]}
if __name__=='__main__':
    os.makedirs('s',exist_ok=True)
    for n in G:
        for i,(f,k) in enumerate(G[n]):save(f's/{n}{i}.wav',fin(shout(rd(f+'.wav'),**k)))
