"""Tidal Lanterns — original score for Future Star. Run from this directory.
No third-party audio. All times here are seconds; pitches are MIDI note numbers.
"""
from pathlib import Path
from io import BytesIO
import base64, numpy as np
import wave
Path("play").mkdir(exist_ok=True)
S=22050
rng=np.random.default_rng(27418)
tau=2*np.pi
def smooth(x):
 x=np.clip(x,0,1)
 return x*x*(3-2*x)
def hz(n):
 return 440*2**((n-69)/12)
def track(length):
 return np.zeros((S*length,2),np.float32)
def put(dst,start,a,pan):
 i=round(start*S)%len(dst)
 n=len(a)
 for j,b in enumerate([np.sqrt(1-pan),np.sqrt(1+pan)]):
  k=min(n,len(dst)-i)
  dst[i:i+k,j]+=a[:k]*b
  dst[:n-k,j]+=a[k:]*b
def bow(dst,start,key,dur,amp,attack=4,release=5):
 t=np.arange(round(S*dur))/S
 env=smooth(t/attack)*smooth((dur-t)/release)
 f=hz(key)
 for i in range(5):
  p=rng.uniform(0,tau)
  cents=(i-2)*rng.uniform(1.35,2.3)
  phase=tau*f*t*2**(cents/1200)+p+.17*np.sin(tau*t*rng.uniform(.14,.29)+p)+.029*np.sin(tau*t*4.5+p)
  shape=np.sin(phase)+.256*np.sin(phase*2+.5)+.13*np.sin(phase*3+.8)+.045*np.sin(phase*4)+.019*np.sin(phase*6+.4)
  a=shape*env*(.91+.09*np.sin(.81*t+p))
  put(dst,start,a*amp*.35,(i-2)*(.106 if key<45 else .335))
def keyhit(dst,start,key,amp,pan,glass=False):
 f=hz(key)
 t=np.arange(9*S)/S
 a=0
 partials=[(1,.85),(2,.16),(3.016,.078),(4.18,.033),(5.51,.01)] if glass else [(1,1),(2,.46),(3,.196),(4,.072),(5,.049),(6,.021),(7,.012)]
 for h,g in partials:
  life=(2.63 if glass else 1.78)*(330/f)**.27/(h**.69)
  ph=t*tau*f*h*(1+.00012*h*h)
  a+=g*np.exp(-t/life)*(np.sin(ph)+.56*np.sin(ph*1.00083+.16)+.31*np.sin(ph*.99928))
 a*=smooth((9-t)/1.6)*(1-np.exp(-t/(.055 if glass else .0058)))**2
 if not glass:
  # Short hammer and soundboard modes give the keys a soft-edged attack.
  touch=(1-np.exp(-t/.003))**2*np.exp(-t/.128)
  a+=touch*(.26*np.sin(tau*f*t*.5003)+.19*np.sin(tau*f*t*2.004)+.13*np.sin(tau*f*t*3.016)+.064*np.sin(tau*f*t*5.045))
  a*=.88+.26*np.exp(-t/.42)
 put(dst,start,a*amp*.61,pan)
def wash(src,loop,wet):
 result=src.copy()
 for c in range(2):
  t=np.arange(9*S)/S
  ir=rng.normal(size=t.size)
  bins=np.fft.rfftfreq(t.size,1/S)
  ir=np.fft.irfft(np.fft.rfft(ir)*smooth(bins/130)/(1+(bins/3200)**4))
  ir*=smooth((t-.052)/.16)*np.exp(-t*.64)*smooth((9-t)/2)
  ir/=np.linalg.norm(ir)
  # Reflections fade into a diffuse hall; wrap the entire tail onto the head.
  a=src[:,c]*.61+src[:,1-c]*.39
  n=1<<int(len(a)+len(ir)).bit_length()
  y=np.fft.irfft(np.fft.rfft(a,n)*np.fft.rfft(ir,n),n)[:len(a)+len(ir)-1]
  tail=y[len(a):]
  y=y[:len(a)]
  if loop:y[:len(tail)]+=tail
  result[:,c]+=wet*y
  for delay,lev in [(.118,.093),(.32,.076),(.716,.108),(1.25,.055)]:
   z=np.roll(a,round((delay+c*.023)*S))
   if not loop:z[:round((delay+c*.023)*S)]=0
   result[:,c]+=lev*z
 if not loop:result*=smooth(np.arange(len(src),0,-1)/(S*3.5))[:,None]
 return result
def mix(a,target,peak):
 rms=np.sqrt(np.mean(a*a))
 return a*min(target/rms,peak/abs(a).max())
# 96-second suspended sequence. The upper voices move independently of the roots.
pads=track(96);keys=track(96);light=track(20)
chords=[
 (0,[32,51,60,65,70]),(11.7,[41,48,56,63,72]),(23.8,[39,51,58,65,68]),
 (33.8,[37,48,56,65,72]),(47.4,[44,51,58,60,75]),(60.9,[34,53,60,65,68]),
 (70.7,[41,51,56,60,70]),(83.4,[39,46,56,65,70])]
for j,(start,notes) in enumerate(chords):
 gap=(chords[j+1][0] if j<7 else 96)-start
 for i,n in enumerate(notes):
  bow(pads,start-3.5+i*.32,n,gap+6.3,[.74,.46,.345,.29,.122][i],5.4,6.1)
phrases=[
 (1.2,72,.54),(3.1,70,.38),(6.6,63,.52),(8.17,68,.31),
 (13.4,60,.45),(14.05,65,.57),(19.7,75,.36),
 (25.15,70,.48),(28.2,65,.42),(31.35,63,.27),
 (36.5,56,.46),(37.53,65,.58),(40.6,72,.36),(44.86,68,.295),
 (49.37,63,.49),(51.38,70,.48),(52.55,72,.26),(56.9,77,.37),
 (62.6,65,.48),(65.8,60,.4),(67.19,68,.35),
 (72,72,.36),(74.8,63,.33),(79.06,65,.48),
 (85.26,58,.415),(86.2,68,.49),(90.9,70,.34)]
for j,(at,n,v) in enumerate(phrases):
 keyhit(keys,at,n,v,rng.uniform(-.39,.39),j in [1,6,9,12,17,21,26])
# An independent, non-looping bloom. All voices emerge from silence.
for i,n in enumerate([32,44,51,60,63,70,77,80]):
 bow(light,i*.19,n,15.4,[.8,.44,.51,.38,.33,.25,.12,.056][i],2.2+.27*i,10)
for t,n,amp,pan in [(.18,51,.45,-.12),(.42,60,.48,.12),(1.48,70,.39,.19),(2.91,75,.27,-.32),(6.45,72,.31,.16),(9.9,63,.26,-.22)]:
 keyhit(light,t,n,amp,pan,n>70)
stems=dict(veil=mix(wash(pads,True,.26),.104,.47),felt=mix(wash(keys,True,.55),.075,.51),dawn=mix(wash(light,False,.36),.136,.59))
with Path('play/score.js').open('w',encoding='ascii') as js:
 js.write('const recordings={\n')
 for name,a in stems.items():
  raw=BytesIO()
  with wave.open(raw,'wb') as w:
   w.setnchannels(2);w.setsampwidth(2);w.setframerate(S);w.writeframes(np.rint(a*32767).astype('<i2').tobytes())
  print(name,'peak',round(float(abs(a).max()),4),'loop delta',abs(a[0]-a[-1]).max(),'rms',np.sqrt(np.mean(a*a)))
  js.write(name+":'"+base64.b64encode(raw.getvalue()).decode()+"',\n")
 js.write('}\n')
