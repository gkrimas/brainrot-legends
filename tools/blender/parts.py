from sculptlib import *
from sculptlib import _on
def fuzz(a,f): return lambda P: a*np.sin(P[...,0]*f+1.3*np.sin(P[...,1]*f*.7))*np.sin(P[...,1]*f*.9)*np.sin(P[...,2]*f+.7)
def limb(b,pts,rs,col,fin='skin',k=.05,cell=.028,**kw): G(col,T(b,*chain(pts,rs)),fin,k,cell,**kw)
def shoe(*a,**k): _on('leg',_shoe,*a,**k)
def _shoe(x,z,ry=0,up='#f4f4f2',sole='#f3f4f4',acc='#22242a',s=1,high=0,lace='#ffffff',fin='leather'):
    c,sn=math.cos(ry),math.sin(ry); P=lambda a,b,d:(x+(a*c+d*sn)*s,b*s,z+(-a*sn+d*c)*s); cl=.026*max(.75,min(1.3,s))
    G(sole,[C(*P(0,.1,-.24),*P(0,.1,.1),.17*s),C(*P(0,.1,.1),*P(0,.12,.5),.17*s)],'rubber',.08*s,cl,cut=[(B(x,-.2*s,z,2,.2*s,2,.01),.01),(B(x,.35*s,z,2,.17*s,2,.01),.03)])
    G(up,[C(*P(0,.22,-.24),*P(0,.24,.1),.16*s,.155*s),C(*P(0,.22,.1),*P(0,.19,.46),.155*s,.125*s),C(*P(0,.25,-.2),*P(0,.46+high,-.2),.15*s,.14*s)],fin,.1*s,cl,cut=[(E(*P(0,.6+high,-.19),.12*s,.14*s,.12*s),.03),(B(x,.02*s,z,2,.12*s,2,.01),.01)])
    G(lace,[C(*P(-.09,.39-.05*i,-.03+.085*i),*P(.09,.385-.05*i,-.01+.085*i),.018*s) for i in range(5)],'cloth',.005,.016*max(1,s),ratio=.5)
    if acc:
        for k in(-1,1): G(acc,chain([P(k*.15,.2,.22),P(k*.168,.17,.06),P(k*.172,.24,-.12),P(k*.166,.31,-.28)],[.012*s,.034*s,.028*s,.012*s]),'rubber',.01,.018*max(1,s*.8),ratio=.5)
def sheet(fn,nu,nv,fin,col,col2=None,th=.03,back=None,paint=()): # thin two-sided surface fn(u,v), u,v in 0..1
    g=np.array([[fn(i/nu,j/nv) for j in range(nv+1)] for i in range(nu+1)],float); du=np.gradient(g,axis=0); dv=np.gradient(g,axis=1); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; w=nv+1
    q=[[a,b,b+1] for i in range(nu) for j in range(nv) for a,b in((i*w+j,(i+1)*w+j),)]+[[a,b+1,a+1] for i in range(nu) for j in range(nv) for a,b in((i*w+j,(i+1)*w+j),)]
    put((g+n*th/2).reshape(-1,3),q,fin,col,col2,paint=paint); put((g-n*th/2).reshape(-1,3),[t[::-1] for t in q],fin,back or col,col2)
def grin(x,y,z,w,h,n=6,curve=.12,col='#fbf6ea',ry=0): # row of teeth in an open smile
    for i in range(n):
        t=(i+.5)/n*2-1; ball(x+t*w,y+curve*t*t,z-abs(t)**2*w*.35,w/n*.92,'bone',col,sy=h/(w/n)*(1-.25*t*t),sz=.6,seg=10)
def whisk(x,y,z,k,col='#f4f4f0',n=3,L=.5):
    for i in range(n): cone((x,y+.05*(1-i),z),(x+k*L,y+.12*(1-i),z-.1),.011,'plastic',col,4)
def ear(x,y,z,w,h,col,inner='#e0a090',fin='fur',lean=.2,d=.07):
    k=1 if x>0 else -1; G(col,[C(x,y,z,x+k*w*lean,y+h,z-.02,w*.5,.03),C(x-k*w*.3,y,z,x+k*w*lean,y+h,z-.02,w*.35,.03),C(x+k*w*.35,y-.04,z,x+k*w*lean,y+h,z-.02,w*.35,.03)],fin,.04,.024,cut=[(E(x+k*.01,y+h*.32,z+d+.06,w*.42,h*.42,.09),.03)]); G(inner,[E(x+k*w*lean*.3,y+h*.3,z+.012,w*.36,h*.36,.035)],'skin',.02,.022)
def tie(x,y,z,col='#c02a22'): G(col,[E(x-.1,y,z,.1,.06,.03),E(x+.1,y,z,.1,.06,.03),E(x,y,z+.02,.035)],'cloth',.02,.018)
def shades(y,z,w=.2,sep=.23,curve=.0):
    for k in(-1,1): G('#0c0d10',[B(k*sep,y,z,w*.95,w*.62,.05,.05,(0,k*.22,0))],'eye',.02,.02); G('#1a1b20',[C(k*(sep+w*.85),y+.04,z-.02,k*(sep+w*1.5),y+.06,z-.45,.03)],'plastic',.01,.02)
    G('#1a1b20',[C(-sep*.6,y+.06,z+.03,sep*.6,y+.06,z+.03,.035)],'plastic',.01,.02)
def pumpkin(x,y,z,r):
    G('#f07a18',[E(x+math.sin(i*.785)*r*.45,y,z+math.cos(i*.785)*r*.45,r*.6,r*.86,r*.6) for i in range(8)],'peel',.04,.03,col2='#c84a10',cut=[(E(x,y+r*.95,z,r*.75,r*.35,r*.75),.03)])
    for k in(-1,1): cone((x+k*r*.38,y+r*.02,z+r*.9),(x+k*r*.3,y+r*.42,z+r*.86),r*.17,'glow','#ffd23f',4)
    mouth([(x-r*.55,y-r*.12,z+r*.86),(x-r*.25,y-r*.38,z+r*.97),(x+r*.25,y-r*.38,z+r*.97),(x+r*.55,y-r*.12,z+r*.86)],r*.13,'#ffd23f','glow'); G('#22201e',chain([(x-r*.8,y+r*.5,z),(x-r*.5,y+r*1.35,z),(x+r*.5,y+r*1.35,z),(x+r*.8,y+r*.5,z)],[.02]*4),'plastic',.02,.02)
    cs=['#e02a5a','#3aa0ff','#f5d13a','#6adb4a','#b04ae0']; [ball(x+math.sin(i*2.4)*r*.45*(i%3)/2,y+r*.72,z+math.cos(i*2.4)*r*.45*(i%3)/2,r*.17,'plastic',cs[i%5],seg=8) for i in range(9)]
def witchhat(y,z,s=1,col='#4a2470',x=0):
    lathe([(.02,.03),(.8*s,-.02),(.86*s,.0),(.8*s,.045),(.42*s,.1),(.0,.1)],'cloth',col,at=(x,y,z),col2='#2a1244'); G(col,chain([(x,y+.05,z),(x,y+.45*s,z),(x-.12*s,y+.8*s,z),(x-.42*s,y+1.02*s,z-.02),(x-.62*s,y+.92*s,z)],[.44*s,.27*s,.17*s,.09*s,.03]),'cloth',.08,.032,col2='#2a1244')
    lathe([(.45*s,.06),(.46*s,.08),(.415*s,.2),(.39*s,.2)],'leather','#2a1a14',at=(x,y,z)); G('#e8b52a',[B(x,y+.14,z+.43*s,.11*s,.09*s,.03,.02)],'gold',.01,.02,cut=[(B(x,y+.14,z+.46*s,.06*s,.045*s,.08,.01),.01)])
def build(ns,argv):
    out,face=argv[1],argv[2]
    for n in argv[3:]:
        t=time.time(); reset(); ns[n](); a=time.time()-t; w=n.startswith('w_'); mob=any(b.name.startswith(('leg','arm','spin','head','whl')) for o in OBJ for b in o.vertex_groups); finish(os.path.join(out,n+'.glb'),size=(1024 if CAPT[0]>8000 or 'wall' in n or 'arch' in n else 512) if w else 1024,face=os.path.join(face,n+'.png') if w else None,cam=CAM.get(n),bones=mob or not w); print('DONE',n,round(a),round(time.time()-t),os.path.getsize(os.path.join(out,n+'.glb'))//1024,'KB',flush=True)
import sys,os,time
CAM={}
