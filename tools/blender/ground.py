"""Hand-painted style tileable ground textures, stroke by stroke. python ground.py <out dir>
Each tile is RGBA: colour plus height in alpha (used for blending and relief in the shader)."""
import numpy as np, sys, os
from PIL import Image, ImageDraw
N=1024; SS=2; rng=np.random.default_rng(11)
hx=lambda h: np.array([int(h[i:i+2],16) for i in(1,3,5)],float)/255
def noise(beta=1.8,lo=1,hi=200,seed=0): # periodic fractal noise
    r=np.random.default_rng(seed); f=np.fft.fftfreq(N)*N; k=np.hypot(*np.meshgrid(f,f)); a=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1)**beta,0); z=np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*a).real; z-=z.mean(); z/=z.std(); return np.clip(z*.22+.5,0,1)
def blur(a,s):
    f=np.fft.fftfreq(N); g=np.exp(-2*(np.pi*s)**2*(f[:,None]**2+f[None]**2)); g=g if a.ndim==2 else g[...,None]; return np.fft.ifft2(np.fft.fft2(a,axes=(0,1))*g,axes=(0,1)).real
def ramp(t,cs): t=np.clip(t,0,1)*(len(cs)-1); i=np.minimum(t.astype(int),len(cs)-2); f=(t-i)[...,None]; C=np.array([hx(c) for c in cs]); return C[i]*(1-f)+C[i+1]*f
def light(c,h,k=6,ao=.8,warm=(1.12,1.04,.86),cool=(.66,.7,.92)): # painted light from the top left, cool shadows, dark crevices
    gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); l=np.clip(.5-(gx+gy)*k,0,1)[...,None]; c=c*(np.array(cool)*(1-l)+np.array(warm)*l)*1.08; o=np.clip(1-(blur(h,10)-h)*ao*2.2,.4,1.12)[...,None]; return c*o
def paint(img,r=4,q=8): # Kuwahara filter: flat brush-like patches
    out=np.zeros_like(img); best=np.full((N,N),1e9); box=lambda a,dx,dy: np.roll(boxf(a,r),(dy,dx),(0,1)); lum=img.mean(-1)
    def boxf(a,r):
        for ax in(0,1): a=sum(np.roll(a,i,ax) for i in range(-r,r+1))/(2*r+1)
        return a
    m=boxf(img,r//1); m2=boxf(lum**2,r)-boxf(lum,r)**2
    for a in range(q): d=(int(round(np.cos(a*2*np.pi/q)*r)),int(round(np.sin(a*2*np.pi/q)*r))); v=np.roll(m2,d,(0,1)); u=np.roll(m,d,(0,1)); w=v<best; best=np.where(w,v,best); out=np.where(w[...,None],u,out)
    return out
def strokes(c,h,n,L,W,cols,dirn=None,lift=.35,curve=.6,seed=0,mask=None,tip=1.25): # tapered blades, back to front
    r=np.random.default_rng(seed); S=N*SS; im=Image.fromarray((np.clip(np.repeat(np.repeat(c,SS,0),SS,1),0,1)*255).astype(np.uint8)); hh=Image.fromarray((np.clip(np.repeat(np.repeat(h,SS,0),SS,1),0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im); dh=ImageDraw.Draw(hh); C=[hx(x) for x in cols]
    for i in range(n):
        x,y=r.uniform(0,S,2); 
        if mask is not None and mask[int(y/SS)%N,int(x/SS)%N]<r.random(): continue
        a=(r.uniform(0,6.283) if dirn is None else dirn+r.normal()*.55); l=L*SS*r.uniform(.55,1.25); w=W*SS*r.uniform(.6,1.2); b=r.uniform(-curve,curve); col=C[r.integers(len(C))]*r.uniform(.82,1.12); t0=i/n; pts=[]
        for k in range(6): t=k/5; aa=a+b*t; pts.append((x+np.cos(aa)*l*t,y+np.sin(aa)*l*t,w*(1-t)**.75*(.75+.5*min(1,t*3))))
        for k in range(5):
            (x0,y0,w0),(x1,y1,w1)=pts[k],pts[k+1]; nx,ny=-(y1-y0),(x1-x0); q=np.hypot(nx,ny)+1e-6; nx/=q;ny/=q; f=.5+(tip-.5)*(k/4)*(.6+.4*t0); cc=tuple(int(max(0,min(1,v*f))*255) for v in col); cd=tuple(int(max(0,min(1,v*f*.72))*255) for v in col); hv=int(np.clip(.3+lift*(k/4)+.3*t0,0,1)*255)
            for ox in(-S,0,S):
                for oy in(-S,0,S):
                    if x0+ox<-90 or x0+ox>S+90 or y0+oy<-90 or y0+oy>S+90: continue
                    A=(x0+ox,y0+oy);B_=(x1+ox,y1+oy); d.polygon([(A[0]+nx*w0,A[1]+ny*w0),(B_[0]+nx*w1,B_[1]+ny*w1),B_,A],fill=cc); d.polygon([A,B_,(B_[0]-nx*w1,B_[1]-ny*w1),(A[0]-nx*w0,A[1]-ny*w0)],fill=cd); dh.polygon([(A[0]+nx*w0,A[1]+ny*w0),(B_[0]+nx*w1,B_[1]+ny*w1),(B_[0]-nx*w1,B_[1]-ny*w1),(A[0]-nx*w0,A[1]-ny*w0)],fill=hv)
    f=lambda i: np.asarray(i.resize((N,N),Image.LANCZOS)).astype(float)/255; return f(im),f(hh)
def cells(n,seed,jit=.9,warp=0,aniso=1): # periodic voronoi: distance to edge, cell id
    r=np.random.default_rng(seed); g=int(np.sqrt(n)); P=np.array([((i+.5+r.uniform(-.5,.5)*jit+(j%2)*.5)/g%1,(j+.5+r.uniform(-.5,.5)*jit)/g) for i in range(g) for j in range(g)]); y,x=np.mgrid[0:N,0:N]/N
    if warp: x=(x+(noise(2,2,30,seed+1)-.5)*warp)%1; y=(y+(noise(2,2,30,seed+2)-.5)*warp)%1
    d1=np.full((N,N),9.); d2=d1.copy(); id1=np.zeros((N,N),int); px=np.zeros((N,N)); py=px.copy(); D=[]
    for i,(a,b) in enumerate(P): dx=(x-a+.5)%1-.5; dy=((y-b+.5)%1-.5)*aniso; d=np.hypot(dx,dy); n1=d<d1; d2=np.where(n1,d1,np.minimum(d2,d)); d1=np.where(n1,d,d1); id1=np.where(n1,i,id1)
    return (d2-d1)*g,id1,d1*g
def save(name,c,h,p=3):
    c=paint(np.clip(c,0,1),p); c=c+.35*(c-blur(c,3)); im=np.concatenate([np.clip(c,0,1),np.clip(h,.004,1)[...,None]],-1); out=sys.argv[1]; os.makedirs(out,exist_ok=True); Image.fromarray((im[...,:3]*255).astype(np.uint8)).save(f'{out}/{name}.webp',quality=86,method=6); Image.fromarray((im[...,3]*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(f'{out}/{name}_h.webp',quality=80,method=6); print(name,flush=True)
def stones(n,seed,cols,gap,edge=.16,dome=.35,warp=.05,rough=.25,gapw=.07):
    e,i,_=cells(n,seed,.75,warp); r=np.random.default_rng(seed+5); t=r.random(i.max()+1)[i]; tone=r.uniform(.78,1.12,i.max()+1)[i]; tilt=(r.uniform(-1,1,(i.max()+1,2))[i]); f=noise(1.5,4,220,seed+3); m=np.clip((e-gapw)/edge,0,1); m=m*m*(3-2*m); y,x=np.mgrid[0:N,0:N]/N; h=.18+m*(.45+.2*t)+f*rough*.5*m+(.06*np.sin(x*6.28*3+tilt[...,0]*6)*tilt[...,1])*m; c=ramp(t*.7+f*.3,cols)*tone[...,None]*(.8+.4*f[...,None]); g=ramp(noise(1.6,3,200,seed+8),gap); return c*m[...,None]+g*(1-m[...,None]),np.clip(h,0,1),m,e
def main():
    n1,n2,n3=noise(2.2,1,40,1),noise(1.5,4,250,2),noise(1.1,20,400,3)
    c=ramp(n1*.7+n2*.3,['#1f3a14','#2f5319','#3f6a1e']); h=.12+.2*n2
    c,h=strokes(c,h,5200,34,4.4,['#3f6d1f','#4c7f24','#5b9029','#437522'],seed=1); c,h=strokes(c,h,4200,30,3.6,['#5d942a','#74a833','#88b53c','#4f8526','#9abf48'],seed=2,mask=np.clip(n1*1.8-.3,0,1)); 
    r=np.random.default_rng(3); im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im)
    for k in range(70):
        x,y=r.uniform(12,N-12,2); s=r.uniform(3,5.5); col=[(246,240,214),(250,214,90),(214,160,232)][k%3]
        for q in range(5): a=q*1.257+k; d.ellipse([x+np.cos(a)*s-s*.62,y+np.sin(a)*s-s*.62,x+np.cos(a)*s+s*.62,y+np.sin(a)*s+s*.62],fill=col)
        d.ellipse([x-s*.45,y-s*.45,x+s*.45,y+s*.45],fill=(232,150,40))
    c=np.asarray(im)/255.; save('grass',light(c,blur(h,1.2),2.2,.9),h,2)
    e,i,_=cells(260,21,.9,.1); f=noise(1.7,2,220,22); m=np.clip(e/.35,0,1); peb=np.random.default_rng(1).random(i.max()+1)[i]>.8; h=.35+f*.3+np.where(peb,m*.35,0)-.08*np.clip(1-e/.06,0,1)*(noise(2,2,20,29)>.55); c=ramp(f*.55+n1*.45,['#6d4a2a','#94693c','#b78a54','#cba56c']); c=np.where((peb&(m>.1))[...,None],ramp(np.random.default_rng(2).random(i.max()+1)[i],['#8a7a68','#b5a58e','#a0826a']),c); c,h=strokes(c,h,420,22,3,['#8a9a3a','#6f8a2c','#a89a4a'],seed=5,mask=np.clip(noise(2,2,14,6)*2.4-1.3,0,1)); save('path',light(c,blur(h,1.5),5,1),h,4)
    c,h,m,e=stones(64,31,['#8d8574','#a89d86','#c2b698','#9a948c'],['#3a4a1c','#54632a','#4a3a24'],.2); c,h=strokes(c,h,900,17,2.6,['#5f8a2a','#7aa036','#4a7022'],seed=7,mask=np.clip((.2-e)*8,0,1)); save('cobble',light(c,blur(h,1.6),5.5,1.1),h,4)
    c,h,m,e=stones(320,41,['#4a7078','#6a8f8c','#8fa695','#3f5f72','#a8a88a'],['#1f3f48','#2a5058'],.35,warp=.03); save('river',light(c,blur(h,1.5),5,1),h,3)
    e,i,_=cells(90,51,.95,.12); f=noise(1.6,2,250,52); cr=np.clip(1-e/.07,0,1); h=.45+f*.35-cr*.4; c=ramp(f*.6+n1*.4,['#2a2022','#40302c','#57423a','#6a5248']); c=c*(1-cr[...,None]*.75); c,h=strokes(c,h,1500,26,2.8,['#5a3a2c','#7a4a30','#4a3a38','#8a5a34'],seed=9,mask=np.clip(noise(2,2,16,8)*2.2-.9,0,1),curve=1.1); c,h=strokes(c,h,500,20,2.6,['#a8482a','#c2602c','#8a3a28'],seed=10,mask=np.clip(noise(2,2,12,18)*2.6-1.5,0,1)); save('dire',light(c,blur(h,1.4),5,1.1,(1.2,1.0,.86),(.62,.6,.86)),h,3)
    e,i,_=cells(240,61,.9,.1); f=noise(1.7,2,220,62); t=np.random.default_rng(3).random(i.max()+1)[i]; m=np.clip(e/.3,0,1); peb=t>.72; h=.35+f*.3+np.where(peb,m*.4,0); c=ramp(f*.6+n1*.4,['#3a3236','#544a4c','#6e625e','#85766c']); c=np.where((peb&(m>.1))[...,None],ramp(t,['#4a4448','#4a4448','#6a6468','#8a8080']),c); save('direpath',light(c,blur(h,1.5),5,1,(1.16,1.02,.9),(.64,.64,.9)),h,4)
    def slabs(k,seed,cols,gap,inl=None):
        y,x=np.mgrid[0:N,0:N]/N; row=np.floor(y*k).astype(int); xx=(x*k+.5*(row%2))%k; col=np.floor(xx).astype(int); fx=xx-col; fy=y*k-row; e=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy)); f=noise(1.6,2,220,seed); e=e+(f-.5)*.035; r=np.random.default_rng(seed); t=r.random((k,k))[row,col]; m=np.clip((e-.025)/.05,0,1); vein=np.clip(1-abs(noise(1.9,2,60,seed+1)-.5)/.012,0,1); h=.2+m*(.5+.12*t)+f*.12; c=ramp(t*.5+f*.5,cols); return c*m[...,None]+ramp(f,gap)*(1-m[...,None]),h,m,vein,e,(row+col)
    c,h,m,v,e,rc=slabs(4,71,['#b9b4a6','#d2ccba','#e6dfcb','#c4c6c4'],['#5a5644','#6f6a50']); c=c*(1-.18*(v*m)[...,None]); ring=np.clip(1-abs(e-.13)/.012,0,1)*(rc%2==0); c=c*(1-ring[...,None])+hx('#d8a93a')*ring[...,None]; save('marble',light(c,blur(h-.1*ring,1.6),5,1),h,4)
    c,h,m,v,e,rc=slabs(4,81,['#2c282e','#3b353b','#4d444a','#5a4c4c'],['#140c0c','#2a1010']); L=np.clip(v*1.2,0,1)*m*(noise(2,1,8,83)>.45); c=c*(1-L[...,None])+hx('#ff6a1e')*L[...,None]; c=light(c,blur(h-.25*L,1.6),5,1,(1.18,1.0,.88),(.66,.62,.9)); c=c*(1-L[...,None])+hx('#ff7a22')*L[...,None]; save('obsidian',c,h,3)
    y,x=np.mgrid[0:N,0:N]/N; w=noise(2,1,24,91); s=(y*9+w*2.2)%1; st=np.floor(y*9+w*2.2)%9; f=noise(1.5,3,250,92); e,i,_=cells(100,93,.9,.12,1.6); t=np.random.default_rng(4).random(i.max()+1)[i]; m=np.clip(e/.2,0,1); h=.2+m*.45+.2*t+f*.2-.2*np.clip(1-s/.12,0,1); c=ramp(t*.5+f*.5,['#6a5c50','#8a7a68','#a8957c','#75706a']); save('cliff',light(c,blur(h,1.6),7,1.3),np.clip(h,0,1),5)
main()
