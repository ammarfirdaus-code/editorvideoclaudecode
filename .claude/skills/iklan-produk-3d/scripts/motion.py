import sys,subprocess,numpy as np
w,h=160,90
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(np.float32)
d=np.abs(np.diff(F,axis=0)).mean((1,2)); t=np.arange(1,len(F))/30
print(len(F),'frames')
med=np.median(d)
print('largest frame-to-frame changes (t, diff, x median):',[(round(t[i],2),round(d[i],1),round(d[i]/med,1)) for i in np.argsort(d)[::-1][:10]])
# hard-cut-like: diff > 4x both neighbours' average
cuts=[round(t[i],2) for i in range(2,len(d)-2) if d[i]>18 and d[i]>3*np.mean([d[i-2],d[i-1],d[i+1],d[i+2]])]
print('cut-like spikes:',cuts)
st=[];s0=None
for i,v in enumerate(d):
    if v<0.25: s0=t[i] if s0 is None else s0
    else:
        if s0 is not None and t[i]-s0>=0.2: st.append((round(s0,2),round(t[i],2)))
        s0=None
if s0 is not None: st.append((round(s0,2),'end'))
print('frozen runs >=0.2s:',st)
