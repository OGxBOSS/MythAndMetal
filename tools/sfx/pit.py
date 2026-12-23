import numpy as np,sys;from an import load,SR
def f0(x,lo=60,hi=1400):
    n=8192;out=[]
    for i in range(0,len(x)-n,n//2):
        w=x[i:i+n]*np.hanning(n);
        if (w**2).mean()<1e-6:out.append(0);continue
        S=np.fft.rfft(w,2*n);a=np.fft.irfft(np.abs(S)**2);a/=a[0];L,H=int(SR/hi),int(SR/lo);j=L+a[L:H].argmax()
        # first strong peak
        c=[k for k in range(L+1,H) if a[k]>a[k-1] and a[k]>=a[k+1] and a[k]>.85*a[j]];j=c[0] if c else j
        d=(a[j-1]-a[j+1])/(2*(a[j-1]-2*a[j]+a[j+1])+1e-12);out.append(SR/(j+d) if a[j]>.4 else 0)
    return out
N='C C# D D# E F F# G G# A A# B'.split()
def nm(f):
    if f<=0:return '-'
    m=69+12*np.log2(f/440);r=round(m);return f"{N[r%12]}{r//12-1}{(m-r)*100:+.0f}"
if __name__=='__main__':
    for f in sys.argv[1:]:
        x=load(f);p=f0(x);print(f.split('/')[-1],round(len(x)/SR,1),' '.join(nm(v) for v in p[::max(1,len(p)//16)]))
