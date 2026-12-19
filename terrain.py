"""Original seeded game terrains. Python, numpy, scipy, Pillow."""
import numpy as np
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image,ImageDraw
rng=np.random.default_rng(576)
h=1024
y,x=np.mgrid[-1:1:1024j,-1:1:2048j]
def noise(k):
 a=rng.normal(size=(k,2*k))
 a[:,-1]=a[:,0]
 return zoom(a,h/k,mode='grid-wrap')
def save(a,name):
 Image.fromarray(np.uint8(a.clip(0,255))).save('src/'+name+'.webp',quality=90)
for t in ['mars','moon','earth']:
 z=sum(noise(2**i)*.79**(i-3) for i in range(3,11))
 b=noise(16)
 if t!='earth':
  for _ in range(2900 if t=='mars' else 13000):
   r=min(126,int(2*rng.pareto(1.35))+2)
   i,j=rng.integers(0,h),rng.integers(0,2*h)
   s=np.s_[max(i-2*r,0):i+2*r,max(j-2*r,0):j+2*r]
   d=np.hypot((x[s]-x[i,j])*np.cos(y[i,j]*1.4),(y[s]-y[i,j])/2)*h/r
   z[s]+=((.56*np.exp(-((d-1)*7)**2)-np.maximum(0,1-d*d)**.55)*min(3,r**.4))
  if t=='mars':
   d=abs(y-.03-.075*np.sin(7*x)-.019*b-.009*z)
   z-=np.exp(-(d/.034)**2)*np.exp(-(x/.29)**6)*2
 a=np.clip((z+3)/6,0,1)
 relief=np.clip(sum(np.gradient(gaussian_filter(z,1)))*.85,-.54,.48)
 if t=='mars':
  c=np.array([86,39,34])+a[:,:,None]*[181,116,76]+b[:,:,None]*[9,14,12]
  c=np.where((abs(y)+.02*z>.87)[:,:,None],np.array([233,209,196]),c)
 elif t=='moon':
  c=np.array([85,83,84])+a[:,:,None]*[124,125,133]
 else:
  c=np.where((z>.55)[:,:,None],[81,121,73]+b[:,:,None]*[35,14,2],[9,44,92]+a[:,:,None]*[15,65,82])
  relief[z<.55]*=.08
  c[abs(y)+.05*b>.8]=230
  cloud=np.clip((noise(32)+noise(64)*.62+noise(256)*.3)*.52,0,.92)[:,:,None]
  c=c*(1-cloud)+cloud*246
 save(c*(1+relief[:,:,None]),t)
 np_height=Image.fromarray(np.uint8(a*255)).resize((768,384))
 np_height.save('src/'+t+'-h.webp')
im=Image.new('RGB',(512,512),'#081420')
p=ImageDraw.Draw(im)
p.ellipse((101,101,411,411),outline='#66eadf',width=32)
p.line([(49,369),(463,143)],fill='#fff',width=30)
p.ellipse((366,97,446,177),fill='#ffab72')
for n in [192,512]: im.resize((n,n)).save(f'public/icon{n}.png')
rng=np.random.default_rng(576)
sky=np.zeros((1200,1920,3))+[5,10,18]
for _ in range(5100):
 i,j=rng.integers(1,1199),rng.integers(1,1919)
 power=min(245,rng.exponential(47))
 sky[i,j]+=power
 if power>170:sky[i-1:i+2,j-1:j+2]+=20
save(sky,'stars')
