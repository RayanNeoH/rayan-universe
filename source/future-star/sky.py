"""Original sky texture. Self-contained data URI keeps file:// export origin-clean."""
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
from pathlib import Path
import io,base64
rng=np.random.default_rng(2027)
w,h=2180,1500
y,x=np.mgrid[:h,:w].astype(np.float32)/h
def noise(a,b,scale):
 k=int(scale*2+16)
 grid=rng.normal(size=(k,k)).astype('f')
 return map_coordinates(grid,[a*scale,b*scale],order=1,mode='wrap')
def fbm(a,b,n,start,rough):
 return sum(noise(a,b,start*2**i)*rough**i for i in range(n))
fx=fbm(x,y,7,2.6,.51)
fy=fbm(y,x,7,3,.5)
a=x+.072*fx
b=y+.081*fy
n=fbm(a,b,9,3.8,.64)
f=fbm(a+.052*n,b+.03*n,9,7,.62)
r=fbm(a-.02*f,b+.03*f,8,11,.67)
band=np.exp(-((y-.59+.25*np.sin(x*3.8-1)+.065*fy+.045*n)*4.7)**2)
shelf=np.exp(-((y-.53+.06*fx+.04*f)*7)**2)
gas=np.exp(np.clip(.38*f+.25*n,-4,2.4))
edge=np.exp(-abs(n+.25*f)*3)
dust=np.clip(.44+.24*r,0,1)
cloud=band*(.27+gas*.55+edge*.63)*(.35+dust*.82)+shelf*.24*gas
blue=np.clip(.62+.29*fx+.2*np.cos(x*7),0,1)
purple=np.clip(.3+fy*.34,0,1)
col=np.stack([.072+.068*purple,.087+.15*blue,.24+.17*blue],axis=2)
rgb=col*(.11+.85*cloud[:,:,None])
rgb+=np.stack([.32*purple,.12*purple,.095*purple],axis=2)*band[:,:,None]*gas[:,:,None]*.53
rgb+=np.maximum(cloud-1.6,0)[:,:,None]*np.array([.13,.19,.21])
rgb*=np.clip(1.1-.44*((x-.72)**2+(y-.5)**2),0,1)[:,:,None]
rgb=(1-np.exp(-rgb))*245+np.array([1,3,7])+rng.normal(0,1.6,(h,w,1))
for j in range(16800):
 i,k=rng.integers(4,w-4),rng.integers(4,h-4)
 size=rng.random()**8
 u,v=np.mgrid[-3:4,-3:4]
 rgb[k-3:k+4,i-3:i+4]+=np.exp(-(u*u+v*v)/(.24+size*1.78))[:,:,None]*np.array([.78,.91,1])*rng.uniform(15,110)*(1+size*1.7)
im=Image.fromarray(np.uint8(np.clip(rgb,0,255)))
im.save('sky-preview.jpg',quality=91)
data=io.BytesIO()
im.save(data,format='WEBP',quality=92)
Path('play').mkdir(exist_ok=True)
Path('play/sky.js').write_text("const sky=new Image();sky.src='data:image/webp;base64,"+base64.b64encode(data.getvalue()).decode()+"'",encoding='ascii')
print(len(data.getvalue()))