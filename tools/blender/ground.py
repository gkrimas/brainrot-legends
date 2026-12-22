"""Tileable ground textures for the two worlds and the ball pit. python ground.py <out dir> [names]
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
def flat(name,c,h): os.makedirs(sys.argv[1],exist_ok=True); Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{sys.argv[1]}/{name}.webp',quality=86); Image.fromarray((np.clip(h,.004,1)*255).astype(np.uint8)).resize((512,512)).save(f'{sys.argv[1]}/{name}_h.webp',quality=80)
def stones(n,seed,cols,gap,edge=.16,dome=.35,warp=.05,rough=.25,gapw=.07):
    e,i,_=cells(n,seed,.75,warp); r=np.random.default_rng(seed+5); t=r.random(i.max()+1)[i]; tone=r.uniform(.78,1.12,i.max()+1)[i]; tilt=(r.uniform(-1,1,(i.max()+1,2))[i]); f=noise(1.5,4,220,seed+3); m=np.clip((e-gapw)/edge,0,1); m=m*m*(3-2*m); y,x=np.mgrid[0:N,0:N]/N; h=.18+m*(.45+.2*t)+f*rough*.5*m+(.06*np.sin(x*6.28*3+tilt[...,0]*6)*tilt[...,1])*m; c=ramp(t*.7+f*.3,cols)*tone[...,None]*(.8+.4*f[...,None]); g=ramp(noise(1.6,3,200,seed+8),gap); return c*m[...,None]+g*(1-m[...,None]),np.clip(h,0,1),m,e

TAU=2*np.pi
def pdraw(fn,n,seed,bg=None): # draws n random shapes on a tile that repeats without seams
    S=N*SS; r=np.random.default_rng(seed); im=Image.new('RGBA',(S,S),(0,0,0,0)) if bg is None else bg; d=ImageDraw.Draw(im)
    for i in range(n):
        x,y=r.uniform(0,S,2); st=r.bit_generator.state
        for ox in(-S,0,S):
            for oy in(-S,0,S): r.bit_generator.state=st; fn(d,x+ox,y+oy,r,i)
    return im
def layer(im): a=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float)/255; return a[...,:3],a[...,3]
def grid(k,rr=.16,gap=.03,ox=0,oy=0): # rounded square tiles: inside mask, distance to edge, tile id
    y,x=np.mgrid[0:N,0:N]/N; X,Y=x*k+ox,y*k+oy; i,j=np.floor(X).astype(int)%k,np.floor(Y).astype(int)%k; u,v=abs(X%1-.5),abs(Y%1-.5); a=np.maximum(np.stack([u,v])-(.5-gap-rr),0); d=rr-np.hypot(a[0],a[1])-np.maximum(rr-(.5-gap-np.maximum(u,v)),0)*0; e=np.where((a[0]>0)&(a[1]>0),d,.5-gap-np.maximum(u,v)); return e,i,j,X%1,Y%1
def hexes(k,gap=.05): # hexagons, k columns (rows = k*1.1547 rounded to an even number)
    R=int(round(k*1.1547/2))*2; y,x=np.mgrid[0:N,0:N]/N; best=np.full((N,N),9.); sec=best.copy(); idd=np.zeros((N,N),int)
    for j in range(-1,R+1):
        for i in range(-1,k+1):
            cx,cy=(i+.5*(j%2))/k,j/R; dx,dy=(x-cx)*k,(y-cy)*R*.866; m=(abs(dx)<1.1)&(abs(dy)<1.1); q=np.maximum(abs(dx),abs(dx)*.5+abs(dy)*.866); n=m&(q<best); sec=np.where(n,best,np.where(m,np.minimum(sec,q),sec)); best=np.where(n,q,best); idd=np.where(n,(j%R)*k+(i%k),idd)
    return .5-gap-best,idd
def puff(e,w): t=np.clip(e/w,0,1); return np.sqrt(1-(1-t)**2) # cushion profile
def pick(cols,idd,seed): r=np.random.default_rng(seed); C=np.array([hx(c) for c in cols]); return C[r.integers(len(cols),size=idd.max()+1)][idd]
SOFT=dict(warm=(1.07,1.03,.95),cool=(.82,.82,.98))
def main(only):
    want=lambda n: not only or n in only
    n1,n2,n3=noise(2.2,1,40,1),noise(1.5,4,250,2),noise(1.1,20,400,3)
    if want('mat'): # blue floor: one inflatable mat, near white so the shader can colour it; brighter prints on it
        y,x=np.mgrid[0:N,0:N]/N; f=.5+.25*np.sin(x*TAU*128)+.25*np.sin(y*TAU*128); wr=noise(1.9,2,18,71); c=np.ones((N,N,3))*(.66+.05*(n1[...,None]-.5)+.03*(f[...,None]-.5)); h=.4+.25*(wr-.5)
        def snow(d,x,y,r,i): # six-armed flake, gear, star, by turns
            s=[52,40,30][i%3]*SS*1.15; a0=r.uniform(0,TAU); w=int(s*.17); k=i%3; W=(255,255,255)
            if k==0:
                for q in range(6):
                    a=a0+q*TAU/6; e=(x+np.cos(a)*s,y+np.sin(a)*s); d.line([(x,y),e],fill=W,width=w); d.ellipse([e[0]-w/2,e[1]-w/2,e[0]+w/2,e[1]+w/2],fill=W)
                    for g in(-.8,.8): m=(x+np.cos(a)*s*.58,y+np.sin(a)*s*.58); d.line([m,(m[0]+np.cos(a+g)*s*.34,m[1]+np.sin(a+g)*s*.34)],fill=W,width=int(w*.8))
            elif k==1:
                d.polygon([(x+np.cos(a0+q*TAU/32)*s*(1 if q%4<2 else .74),y+np.sin(a0+q*TAU/32)*s*(1 if q%4<2 else .74)) for q in range(32)],fill=W); d.ellipse([x-s*.36,y-s*.36,x+s*.36,y+s*.36],fill=(0,0,0))
            else: d.polygon([(x+np.cos(a0+q*TAU/10)*s*(1 if q%2==0 else .5),y+np.sin(a0+q*TAU/10)*s*(1 if q%2==0 else .5)) for q in range(10)],fill=W)
        a,m=layer(pdraw(snow,15,79)); m=(m*a[...,0])[...,None]; c=c+m*.17; flat('mat',light(c,blur(h,3),9,.3,(1.03,1.03,1.03),(.9,.9,.94)),h)
    if want('lane'): # blue lane: quilted vinyl with diagonal bands, also near white
        y,x=np.mgrid[0:N,0:N]/N; b=np.clip((np.sin((x+y)*TAU*4)-.0)*9+.5,0,1)[...,None]; q=np.minimum(abs((x*8)%1-.5),abs((y*8)%1-.5)); c=np.ones((N,N,3))*.68+b*.1; h=.35+.4*np.sqrt(np.clip(q/.5,0,1)); f=.5+.5*np.sin(x*TAU*160)*np.sin(y*TAU*160); c=c*(.98+.04*f[...,None]); flat('lane',light(c,blur(h,2),4,.5,(1.03,1.03,1.03),(.88,.88,.93)),h)
    if want('dash'): # yellow block tops with short white strokes
        c=ramp(n1*.6+n2*.4,['#ffbf12','#ffc92a','#ffd23e']); h=.5+.06*n1
        def dash(d,x,y,r,i): w=r.uniform(38,64)*SS; t=8*SS; d.rounded_rectangle([x-w,y-t,x+w,y+t],t,fill=(255,250,226))
        a,m=layer(pdraw(dash,17,83)); m=m[...,None]*.9; c=c*(1-m)+a*m; flat('dash',light(c,blur(h,2),3,.3,(1.03,1.02,.98),(.93,.9,.9)),h)
    if want('carpet'): # red floor: looped office carpet, olive beige
        r=np.random.default_rng(91); y,x=np.mgrid[0:N,0:N]; k=8; u=(x+np.where((y//k)%2==0,0,k//2))%k-k/2+.5; v=y%k-k/2+.5; lo=np.clip(1-(u*u+v*v)/(k*k*.27),0,1)**.5; cid=((x+np.where((y//k)%2==0,0,k//2))//k%(N//k))+(y//k)*(N//k); t=r.random((N//k)**2+N)[cid]; st=noise(2.1,1,8,93); c=ramp(t*.55+n2*.45,['#7d6f3c','#95874c','#ab9c5e','#bfb072'])*(.5+.62*lo[...,None]); c=c*(1-.16*np.clip((st-.55)/.12,0,1)[...,None]); h=.25+.5*lo; flat('carpet',light(c,blur(h,.8),2.4,.5,(1.08,1.05,.92),(.8,.78,.78)),h)
    if want('vinyl'): # red lane: worn office vinyl squares
        e,i,j,u,v=grid(6,.01,.008); r=np.random.default_rng(97); sp=noise(.4,60,460,98); c=pick(['#d9cf8e','#cfc482','#e2d99c','#d4c987'],i+j*6,99)*(.93+.1*n2[...,None]); c=c*(1-.1*np.clip((sp-.6)/.12,0,1)[...,None]); sc=noise(2.0,2,40,96); c=c*(1-.07*np.clip((sc-.62)/.1,0,1)[...,None]); m=np.clip(e/.007,0,1)[...,None]; c=c*m+hx('#6f6538')*(1-m); h=.35+.3*m[...,0]; flat('vinyl',light(c,blur(h,1),3,.4,(1.05,1.03,.95),(.85,.83,.85)),h)
    if want('pool'): # tiles round the ball pit on the red side
        e,i,j,u,v=grid(12,.03,.03); c=pick(['#e9f1ea','#dfeae4','#f3f8f2','#cfe3df','#bfe0dd'],i+j*12,101)*(.94+.1*n2[...,None]); m=np.clip(e/.025,0,1)[...,None]; c=c*m+hx('#7f9a96')*(1-m); h=.3+.4*puff(e,.12); flat('pool',light(c,blur(h,1),4,.5,(1.05,1.05,1.),(.8,.85,.92)),h)
    if want('wallpaper'): # one 2.4 m square of the wallpaper: stripes in pairs and small arrows between them
        S=N*SS; im=Image.new('RGB',(S,S),(226,220,128)); d=ImageDraw.Draw(im); K=6; w=S/K
        for a in range(K):
            x0=a*w; [d.line([(x0+q*w,0),(x0+q*w,S)],fill=(196,190,122),width=int(3.2*SS)) for q in(.035,.115)]
            for b in range(-1,K+1):
                y0=(b+(.5 if a%2 else 0))*w; cx=x0+w*.575; t=w*.13; d.polygon([(cx-w*.27,y0+t*1.6),(cx,y0),(cx+w*.27,y0+t*1.6),(cx+w*.27,y0+t*3.2),(cx,y0+t*1.6),(cx-w*.27,y0+t*3.2)],fill=(134,138,142)); [d.line([(cx+g*w*.3,y0+t*2.2),(cx+g*w*.3,y0+w*.86)],fill=(205,199,120),width=int(3*SS)) for g in(-1,1)]
        c=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float)/255; st=noise(2.,1,12,103); y,x=np.mgrid[0:N,0:N]/N; c=c*(.95+.1*n2[...,None])*(1-.12*np.clip((st-.56)/.14,0,1)[...,None]); im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)); im.save(f'{sys.argv[1]}/wallpaper.webp',quality=88)
    if want('river'): # ball pit: packed balls, three deep
        r=np.random.default_rng(41); y,x=np.mgrid[0:N,0:N]/N; H=np.full((N,N),-1.); I=np.zeros((N,N),int); cols=['#ff4f6d','#ffc72e','#3fc1ff','#5fe07a','#ff8ad0','#a56bff','#ff8a2e','#ffffff']; pts=[]
        for l,(k,z) in enumerate(((11,0),(11,.35),(10,.62))): pts+=[((i+.5*(j%2)+r.uniform(-.22,.22))/k,(j+r.uniform(-.2,.2))/k,z*.05+r.uniform(0,.012)) for i in range(k) for j in range(k) if r.random()>(0,.25,.6)[l]]
        R=.052
        for n,(a,b,z) in enumerate(pts): dx,dy=(x-a+.5)%1-.5,(y-b+.5)%1-.5; q=R*R-dx*dx-dy*dy; hh=np.where(q>0,np.sqrt(np.maximum(q,0))+z,-1); w=hh>H; H=np.where(w,hh,H); I=np.where(w,n,I)
        h=np.clip(H/(R+.045),0,1); C=pick(cols,I,42); hi=np.clip((blur(h,3)-.5)*1.2,0,1); c=C*(.35+.75*h[...,None]); c=light(c,h,9,.8,(1.12,1.06,1.),(.7,.66,.95)); gx,gy=np.roll(h,-2,1)-np.roll(h,2,1),np.roll(h,-2,0)-np.roll(h,2,0); sp=np.clip(1-np.hypot(gx-(-.05),gy-(-.05))/.02,0,1)*(H>0); c=c+sp[...,None]*.5; save('river',c,h,2)
    if want('arcade'): # red lane: blacklight arcade carpet
        NE=['#ff2fa0','#22e6ff','#b7ff2a','#ffb01f','#a04bff']; c=ramp(n1*.6+n3*.4,['#1a1338','#241a4a','#2e2058']); 
        def shape(d,x,y,r,i):
            rgb=tuple(int(v*255) for v in hx(NE[i%5])); s=r.uniform(46,84)*SS; a=r.uniform(0,TAU); w=int(8.5*SS); P=lambda u,v:(x+(u*np.cos(a)-v*np.sin(a))*s,y+(u*np.sin(a)+v*np.cos(a))*s); k=i%6
            if k==0: d.line([P(t/12-1,np.sin(t*.95)*.33) for t in range(25)],fill=rgb,width=w,joint='curve')
            elif k==1: q=[P(np.cos(t*TAU/3)*.62,np.sin(t*TAU/3)*.62) for t in range(4)]; d.line(q+q[1:2],fill=rgb,width=w,joint='curve')
            elif k==2: d.ellipse([x-s*.45,y-s*.45,x+s*.45,y+s*.45],outline=rgb,width=w)
            elif k==3: d.line([P(-.8,0),P(-.45,.35),P(-.1,-.2),P(.3,.35),P(.7,-.1)],fill=rgb,width=w,joint='curve')
            elif k==4: [d.ellipse([q[0]-w*.8,q[1]-w*.8,q[0]+w*.8,q[1]+w*.8],fill=rgb) for q in(P(-.4,0),P(0,.1),P(.4,-.05))]
            else: d.line([P(-.45,0),P(.45,0)],fill=rgb,width=w); d.line([P(0,-.45),P(0,.45)],fill=rgb,width=w)
        a,m=layer(pdraw(shape,46,57)); m=m[...,None]*(.8+.2*n3[...,None]); a=np.clip(a/np.maximum(m,1e-3)*m,0,1); g=blur(m[...,0],7)[...,None]; c=c*(1-m)+a*m*.92+g*.06; h=.35+.3*n3+.12*m[...,0]; save('arcade',light(c,blur(h,.8),3,.4,(1.08,1.,1.),(.8,.76,1.)),h,1)
    if want('obsidian'): # red base: black glass floor with neon seams
        e,i,j,u,v=grid(4,.02,.022); t=np.random.default_rng(64).random(16)[(i+j*4)]; c=ramp(t*.5+n2*.5,['#17121f','#221a2c','#2c2038']); s=np.clip(1-e/.012,0,1)*(e<.02); L=np.clip(1-np.maximum(e,-e)/.02,0,1)[...,None]; pal=np.array([hx(q) for q in['#ff2a4d','#ffb52a']])[((i+j)%2)]; dd=np.clip(1-abs(np.maximum(abs(u-.5),abs(v-.5))-.3)/.012,0,1)*(t>.6); L=np.maximum(L[...,0],dd)[...,None]; c=c*(1-L)+pal*L; h=.45+.2*n2-.1*L[...,0]; save('obsidian',c,h,1)
main(sys.argv[2:])
