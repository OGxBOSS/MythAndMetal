# measures each clip: length, loudness, how fast it starts, brightness, how long it rings, noise floor
import sys,subprocess,numpy as np,glob,os
SR=44100
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def info(f):
    x=load(f)
    if len(x)<400:return None
    n=441;e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same')[::n]);p=e.max();i=e.argmax()
    on=np.where(e>p*.1)[0];pk=[]
    j=0
    while j<len(e):
        if e[j]>p*.35 and e[j]==e[max(0,j-12):j+13].max():pk.append(j/100)
        j+=1
    s=np.abs(np.fft.rfft(x));fr=np.fft.rfftfreq(len(x),1/SR);c=(s*fr).sum()/s.sum();ps=s**2/ (s**2).sum()
    lo=ps[fr<250].sum();mid=ps[(fr>=250)&(fr<2500)].sum();hi=ps[fr>=2500].sum()
    return f"{len(x)/SR:5.2f}s peak {np.abs(x).max():.2f} start {on[0]/100:.2f} loudest {i/100:.2f} end {on[-1]/100:.2f} bright {c:5.0f} low/mid/high {lo:.2f}/{mid:.2f}/{hi:.2f} floor {20*np.log10(np.percentile(e,8)/p+1e-6):.0f}dB hits {pk[:9]}"
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    F=sys.argv[1:]
    with ProcessPoolExecutor(4) as ex:
        for f,r in zip(F,ex.map(info,F)):print(f"{os.path.basename(f):26.26}",r)
