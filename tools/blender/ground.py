"""Tileable ground textures: the sunny coast, the village of logs and the river of cappuccino. python ground.py <out dir> [names]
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
def puff(e,w): t=np.clip(e/w,0,1); return np.sqrt(1-(1-t)**2) # cushion profile
def pick(cols,idd,seed): r=np.random.default_rng(seed); C=np.array([hx(c) for c in cols]); return C[r.integers(len(cols),size=idd.max()+1)][idd]
def calm(c,k,s=26): return blur(c,s)*k+c*(1-k) # less contrast, so that heroes stand out
def look(a,dx,dy): y,x=np.mgrid[0:N,0:N]; return a[((y+dy*N).astype(int))%N,((x+dx*N).astype(int))%N] # reads a tile at bent coordinates
def main(only):
    want=lambda n: not only or n in only
    n1,n2,n3=noise(2.2,1,40,1),noise(1.5,4,250,2),noise(1.1,20,400,3); y,x=np.mgrid[0:N,0:N]/N
    if want('grass'): # meadow of the coast
        c=ramp(n1*.7+n2*.3,['#3c7f2a','#55992f','#74b13c']); c,h=strokes(c,.3+.2*n2,5200,30,4.2,['#4c942c','#62a934','#7dbd42','#94cc50','#4a8f36'],lift=.4,seed=5); c=calm(c,.42)
        def flower(d,x,y,r,i):
            q=r.uniform(3.6,5.6)*SS; col=[(255,250,236),(255,214,70),(255,150,170)][i%3]; a=r.uniform(0,TAU); [d.ellipse([x+np.cos(a+k*TAU/5)*q-q*.72,y+np.sin(a+k*TAU/5)*q-q*.72,x+np.cos(a+k*TAU/5)*q+q*.72,y+np.sin(a+k*TAU/5)*q+q*.72],fill=col) for k in range(5)]; d.ellipse([x-q*.5,y-q*.5,x+q*.5,y+q*.5],fill=(240,160,30))
        a,m=layer(pdraw(flower,30,6)); m=m[...,None]; c=c*(1-m)+a*m; save('grass',light(c,blur(h,1),2.2,.5),h,2)
    if want('piazza'): # honey-coloured cobbles
        c,h,m,e=stones(170,21,['#c9a06a','#d8b47c','#e4c592','#cfa878'],['#8f6c44','#a37d50'],edge=.2,warp=.02,rough=.16,gapw=.05); save('piazza',calm(light(c,blur(h,2),4.5,.7),.22),h)
    if want('azul'): # painted tiles, blue and yellow on white
        e,i,j,u,v=grid(4,.02,.012); u,v=u-.5,v-.5; r=np.hypot(u,v); t=np.arctan2(v,u); W,B1,B2,YE=[hx(q) for q in('#f4efe2','#1f57b8','#4f8fe0','#f2b32c')]; f=lambda k,w=.012: np.clip(k/w,0,1)[...,None]; c=np.ones((N,N,3))*W; k=((i+j)%2)[...,None]
        pet=.3*(.62+.38*np.cos(4*t))-r; pet2=.2*(.6+.4*np.cos(4*t+np.pi))-r; cor=np.hypot(abs(u)-.5,abs(v)-.5); A=c*(1-f(pet))+B1*f(pet); A=A*(1-f(pet2))+B2*f(pet2); A=A*(1-f(.055-r))+YE*f(.055-r); D=c*(1-f(.4-r))+B2*f(.4-r); D=D*(1-f(.33-r))+W*f(.33-r); st=.27*(.55+.45*np.cos(8*t))-r; D=D*(1-f(st))+B1*f(st); D=D*(1-f(.09-r))+YE*f(.09-r); c=A*(1-k)+D*k; q=f(.2-cor); c=c*(1-q)+B1*q; q=f(.145-cor); c=c*(1-q)+YE*q; q=f(.09-cor); c=c*(1-q)+W*q
        m=np.clip(e/.012,0,1)[...,None]; c=c*(.93+.12*n2[...,None])*m+hx('#a89a80')*(1-m); h=.3+.4*puff(e,.07); save('azul',light(c,blur(h,1),3,.5,(1.05,1.03,.98),(.84,.86,.95)),h,2)
    if want('sand'): # beach
        w=look(np.sin(y*TAU*9),(n1-.5)*.0,(n1-.5)*.35); c=ramp(n1*.45+n2*.25+w*.08+.2,['#d3aa68','#e2be7e','#efd298']); c=c*(.97+.06*n3[...,None])
        def shell(d,x,y,r,i): q=r.uniform(3,8)*SS; k=r.uniform(.6,1); d.ellipse([x-q,y-q*k,x+q,y+q*k],fill=[(250,236,214),(238,160,140),(190,150,110)][i%3])
        a,m=layer(pdraw(shell,34,9)); m=m[...,None]*.85; c=c*(1-m)+a*m; h=.35+.14*w+.2*n2+.2*m[...,0]; save('sand',light(c,blur(h,1.4),3.5,.4),h,2)
    if want('coffee'): # cappuccino: milk pulled through coffee
        a,b=noise(2.4,1,9,31),noise(2.4,1,9,32); t=look(noise(1.9,2,40,33),(a-.5)*.7,(b-.5)*.7); t=look(t,(t-.5)*.12,(a-.5)*.2); t=np.clip((t-.5)*1.55+.5,0,1); c=ramp(t,['#6a3a18','#8a5226','#a86c38','#c6935c','#e6c698','#fbeed6']); e,i,d1=cells(420,34,.95,.02); q=np.random.default_rng(35).random(i.max()+1)[i]; bub=np.clip(1-abs(d1-.17-.16*q)/.05,0,1)*(q>.62)*np.clip((t-.45)/.2,0,1); c=c+(.16*bub)[...,None]; save('coffee',c,np.clip(t*.8+.1+bub*.1,0,1),3)
    if want('moss'): # floor of the deep forest
        c=ramp(n1*.65+n2*.35,['#24483e','#315e49','#457452']); c,h=strokes(c,.28+.2*n2,3600,24,5,['#2f5f4c','#3f7556','#558a5a','#2c5a58','#6a9a5c'],lift=.35,curve=1.1,seed=15); c=calm(c,.45)
        def leaf(d,x,y,r,i):
            q=r.uniform(9,17)*SS; a=r.uniform(0,TAU); P=lambda u,v:(x+(u*np.cos(a)-v*np.sin(a))*q,y+(u*np.sin(a)+v*np.cos(a))*q); d.polygon([P(np.cos(k*TAU/14),np.sin(k*TAU/14)*.42*(1-.3*np.cos(k*TAU/14))) for k in range(14)],fill=[(176,96,44),(148,74,40),(196,140,58),(110,84,60)][i%4]); d.line([P(-1.2,0),P(.9,0)],fill=(90,50,30),width=int(1.4*SS))
        a,m=layer(pdraw(leaf,38,16)); m=m[...,None]*.85; c=c*(1-m)+a*m; h=np.clip(h+.18*m[...,0],0,1); save('moss',light(c,blur(h,1.2),2.6,.6),h,2)
    if want('earth'): # trodden path
        c=ramp(n1*.5+n2*.5,['#5c4030','#74523a','#8a6546']); e,i,d1=cells(150,51,.95,.06); q=np.random.default_rng(52).random(i.max()+1)[i]; m=np.clip((.24*q-d1+.05)/.05,0,1)*(q>.5); c=c*(1-m[...,None])+ramp(q*.6+n3*.4,['#6e6258','#8d8072','#a5988a'])*m[...,None]; h=np.clip(.3+.3*n2+.3*m,0,1); save('earth',light(calm(c,.25),blur(h,1.3),3.4,.6),h)
    if want('slice'): # sliced logs set in the ground
        r=np.random.default_rng(61); P=[]
        for R in(.098,.08,.062,.045,.03):
            for _ in range(1500):
                p=r.uniform(0,1,2)
                if all(np.hypot((p[0]-a+.5)%1-.5,(p[1]-b+.5)%1-.5)>R+q+.006 for a,b,q in P): P.append((*p,R))
        c=ramp(n1*.4+n2*.6,['#4a3628','#604632','#74563c']); h=.2+.15*n2
        for k,(a,b,R) in enumerate(P):
            dx,dy=(x-a+.5)%1-.5,(y-b+.5)%1-.5; t=np.arctan2(dy,dx); d=np.hypot(dx-R*.1,dy)*(1+.035*np.sin(3*t+k)+.02*np.sin(7*t+k*2)); w=d<R*.98; z=d/R; ring=.5+.5*np.sin(z*R*430+np.sin(t*2+k)*.8); cc=ramp(z*.8+.1*n2,['#c08a50','#cc9a60','#b98048','#94602f'])*(.86+.16*ring[...,None])*r.uniform(.84,1.08); crack=np.clip(1-abs(np.sin((t+k)*1.5))*z*R*150,0,1)*(z>.25)*.35; cc=cc*(1-crack[...,None]); bark=(z>.87)[...,None]; cc=cc*(1-bark)+hx('#5a3820')*(.8+.4*n3[...,None])*bark; c=np.where(w[...,None],cc,c); h=np.where(w,.62+.05*ring-.12*(z>.87)*0,h)
        save('slice',light(c,blur(h,1.6),4,.7),h,2)
main(sys.argv[2:])
