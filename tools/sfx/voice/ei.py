from shout import *;from say import say
from say2x import last
V=[{'jm_kumo':1},{'jm_kumo':.6,'am_fenrir':.4},{'jm_kumo':.6,'am_onyx':.4},{'jm_kumo':.6,'am_puck':.4},{'jm_kumo':.6,'am_michael':.4}]
r=np.random.default_rng(3);E=[];O=[]
for v in V:
    a=last(say('βaɡa na βa, ˈeːi!',v,.9)).astype(np.float64);b=last(say('βaɡa na βa, ˈoːː!',v,.85)).astype(np.float64)
    for k in range(4):
        g=r.uniform(.85,1.2);f=r.uniform(.92,1.1)
        E.append(fin(shout(a,stretch=[(0,1,1.0)],curve=[(0,170*g),(.4,250*g),(1,190*g)],form=f,edge=4,rough=.3,seed=k)));O.append(fin(shout(b,stretch=[(.1,.95,2.6)],curve=[(0,170*g),(.25,245*g),(.75,225*g),(1,140*g)],form=f,edge=3,rough=.35,seed=k)))
y=np.zeros((2,int(3.4*SR)))
for L,t0 in((E,.05),(E,.75),(O,1.45)):
    for i,x in enumerate(L):t=int((t0+abs(r.normal(0,.035)))*SR);x=x[:y.shape[1]-t];y[0,t:t+len(x)]+=x*r.uniform(.4,1)
save('../snd/voice/eiei.wav',y[0]);print('eiei',len(E[0])/SR,len(O[0])/SR)
