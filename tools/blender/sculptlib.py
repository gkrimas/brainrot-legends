"""Sculpting helpers for Blender (bpy). Hero space: +Y up, +Z front, feet on y=0.
Shapes are distance fields blended in numpy, meshed, shaded with procedural nodes,
then baked to one texture set per hero and exported as GLB."""
import bpy, math, numpy as np
from skimage.measure import marching_cubes

def rotm(r):
    if r is None: return None
    a, b, c = r; X = np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); Y = np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]); Z = np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]])
    return X @ Y @ Z
def E(x, y, z, rx, ry=None, rz=None, rot=None): return dict(t='e', c=np.array([x,y,z],float), h=np.array([rx, rx if ry is None else ry, rx if rz is None else rz],float), R=rotm(rot))
def C(ax, ay, az, bx, by, bz, r, q=None): return dict(t='c', a=np.array([ax,ay,az],float), b=np.array([bx,by,bz],float), r=r, q=r if q is None else q)
def B(x, y, z, hx, hy, hz, r=.04, rot=None, taper=0): return dict(t='b', c=np.array([x,y,z],float), h=np.array([hx,hy,hz],float), r=r, R=rotm(rot), taper=taper)
def Y(x, y0, y1, z, r0, r1, r=.03): return dict(t='y', x=x, z=z, y0=y0, y1=y1, r0=r0, r1=r1, r=r)   # capped cone, vertical
def Mi(*ps):
    out = []
    for p in ps: out += [p, dict(p, m=1)]
    return out
def chain(pts, rs): return [C(*pts[i], *pts[i+1], rs[i], rs[i+1]) for i in range(len(pts)-1)]
def flat(ps):
    o = []
    for p in ps: o += flat(p) if isinstance(p, (list, tuple)) else [p]
    return o
def dist(p, P):
    if p.get('m'): P = P * np.array([-1,1,1], np.float32)
    if p['t'] == 'c':
        d = p['b']-p['a']; q = P-p['a']; h = np.clip(q@d/(d@d+1e-9),0,1); return np.linalg.norm(q-h[...,None]*d,axis=-1)-(p['r']+(p['q']-p['r'])*h)
    if p['t'] == 'y':
        h = (p['y1']-p['y0'])/2; y = P[...,1]-(p['y0']+p['y1'])/2; R = p['r0']+(p['r1']-p['r0'])*np.clip(y/h*.5+.5,0,1); a = np.hypot(P[...,0]-p['x'],P[...,2]-p['z'])-R+p['r']; b = np.abs(y)-h+p['r']; return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-p['r']
    q = P-p['c']
    if p['R'] is not None: q = q@p['R']
    if p['t'] == 'e': k0 = np.linalg.norm(q/p['h'],axis=-1); k1 = np.linalg.norm(q/p['h']**2,axis=-1)+1e-6; return k0*(k0-1)/k1
    h = p['h']
    if p['taper']: q = q.copy(); s = 1-p['taper']*np.clip(q[...,0]/h[0]*.5+.5,0,1); q[...,2] /= s
    a = np.abs(q)-h+p['r']; return np.linalg.norm(np.maximum(a,0),axis=-1)+np.minimum(a.max(-1),0)-p['r']
def mesh(ps, k, cell, cut=None, disp=None):
    ps = flat(ps); lo = np.full(3,1e9); hi = -lo
    for p in ps:
        s = np.array([-1,1,1]) if p.get('m') else 1
        if p['t']=='c': pts=[(p['a']*s,p['r']),(p['b']*s,p['q'])]
        elif p['t']=='y': m=max(p['r0'],p['r1']); pts=[(np.array([p['x'],p['y0'],p['z']])*s,m),(np.array([p['x'],p['y1'],p['z']])*s,m)]
        else: pts=[(p['c']*s, np.linalg.norm(p['h']) if p['R'] is not None else p['h'])]
        for c,r in pts: lo=np.minimum(lo,c-r); hi=np.maximum(hi,c+r)
    pad = k*.3+cell*2+.02; lo-=pad; hi+=pad; n=np.ceil((hi-lo)/cell).astype(int)+1
    G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*cell for i in range(3)],indexing='ij'),-1).astype(np.float32); D=None
    for p in ps:
        e=dist(p,G)
        if D is None: D=e
        else: h=np.maximum(k-np.abs(D-e),0)/k; D=np.minimum(D,e)-h*h*k*.25
    for p,ck in (cut or []):
        e=-dist(p,G); h=np.maximum(ck-np.abs(D-e),0)/ck; D=np.maximum(D,e)+h*h*ck*.25
    if disp: D=D+disp(G)
    v,f,_,_=marching_cubes(D,0,spacing=(cell,)*3); return v+lo,f

# ---------- procedural materials ----------
def lin(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]+[1]
MATS={}
def material(fin, col, col2=None):
    key=(fin,col,col2)
    if key in MATS: return MATS[key]
    m=bpy.data.materials.new('_'.join(map(str,key))); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; p=N['Principled BSDF']; co=N.new('ShaderNodeTexCoord').outputs['Object']
    def nd(ty,**kw):
        n=N.new(ty)
        for k,v in kw.items():
            if k.startswith('i_'): n.inputs[k[2:].replace('_',' ')].default_value=v
            else: setattr(n,k,v)
        return n
    def mp(s): n=nd('ShaderNodeMapping'); n.inputs['Scale'].default_value=s; L.new(co,n.inputs['Vector']); return n.outputs['Vector']
    def noise(s,scale=1,detail=5,rough=.6,dist=0): n=nd('ShaderNodeTexNoise',i_Scale=scale,i_Detail=detail,i_Roughness=rough,i_Distortion=dist); L.new(mp(s),n.inputs['Vector']); return n.outputs[0]
    def ramp(f,stops):
        r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for i,(pos,c) in enumerate(stops): e[i].position=pos; e[i].color=lin(c) if isinstance(c,str) else [c,c,c,1]
        L.new(f,r.inputs['Fac']); return r.outputs['Color']
    def mix(a,b,f,mode='MULTIPLY'):
        n=nd('ShaderNodeMix',data_type='RGBA',blend_type=mode); A,B_=n.inputs[6],n.inputs[7]
        for s,v in ((A,a),(B_,b)): 
            if isinstance(v,str): s.default_value=lin(v)
            else: L.new(v,s)
        if isinstance(f,(int,float)): n.inputs[0].default_value=f
        else: L.new(f,n.inputs[0])
        return n.outputs[2]
    def math_(op,a,b): 
        n=nd('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    def bump(h,s,d=.03):
        n=nd('ShaderNodeBump',i_Strength=s,i_Distance=d); L.new(h,n.inputs['Height']); L.new(n.outputs[0],p.inputs['Normal'])
    c=col; ro=.6; me=0; big=noise((1,1,1),1.6,3)
    if fin=='croc':
        v=nd('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i_Scale=1); L.new(mp((8,6.5,8)),v.inputs['Vector']); e=ramp(v.outputs[0],[(0,0.),(.16,1.)]); g=noise((1,1,1),14)
        c=mix(mix(ramp(big,[(.3,col2 or '#4c5442'),(.7,col)]),ramp(e,[(0,'#3a3b30'),(1,'#ffffff')]),.75),ramp(g,[(.3,.62),(.7,1.)]),.7); bump(math_('ADD',e,math_('MULTIPLY',g,.5)),.85,.05); ro=.55
    elif fin=='wood':
        g=noise((3.2,3.2,.42),2.2,6,.62,1.6); f=noise((26,26,1.6),1.5,4); w=nd('ShaderNodeTexWave',wave_type='BANDS',bands_direction='X',i_Scale=1.7,i_Distortion=9,i_Detail=3); L.new(mp((1.5,1.5,.28)),w.inputs['Vector']); h=math_('ADD',math_('MULTIPLY',w.outputs[1],.55),math_('MULTIPLY',g,.6))
        c=mix(ramp(h,[(.25,col2 or '#3d1d0b'),(.52,col),(.85,'#c98a4a')]),ramp(f,[(.3,.55),(.65,1.)]),.7); bump(math_('ADD',h,math_('MULTIPLY',f,.35)),.7,.045); ro=.36
    elif fin=='plane':
        b=nd('ShaderNodeTexBrick',i_Scale=1,i_Mortar_Size=.012,i_Brick_Width=.55,i_Row_Height=.34); L.new(mp((1,1,1)),b.inputs['Vector']); ln=b.outputs[1]; s=noise((1,1,1),7,8,.7); g=noise((2,9,2),1.4,5)
        c=mix(mix(ramp(big,[(.3,col2 or col),(.7,col)]),'#b9bab2',ramp(s,[(.6,0.),(.72,.75)]),'MIX'),ramp(g,[(.3,.6),(.62,1.)]),.7); c=mix(c,'#23231f',math_('MULTIPLY',ln,.8),'MIX'); bump(math_('MULTIPLY',ln,-1.),.6,.02); ro=.44; me=.45
    elif fin in('steel','gold'):
        g=noise((3,3,3),4,6); c=mix(col,ramp(g,[(.3,.6),(.7,1.)]),.7); bump(g,.12,.02); ro=.28; me=.95
    elif fin=='shark':
        g=noise((1,1,1),9,7,.65); f=noise((1,1,1),60,2); c=mix(ramp(big,[(.3,col2 or col),(.72,col)]),ramp(g,[(.3,.72),(.7,1.)]),.65); bump(math_('ADD',g,math_('MULTIPLY',f,.4)),.25,.02); ro=.33
    elif fin=='skin':
        g=noise((1,1,1),7,6); f=noise((1,1,1),45,3); c=mix(ramp(big,[(.3,col2 or '#b8664c'),(.62,col)]),ramp(g,[(.3,'#d99a86'),(.65,'#ffffff')]),.55); bump(math_('ADD',math_('MULTIPLY',g,.6),math_('MULTIPLY',f,.35)),.3,.02); ro=.46
    elif fin=='fur':
        g=noise((26,26,5),1.3,5,.7,.6); c=mix(col,ramp(g,[(.3,.55),(.65,1.)]),.8); bump(g,.7,.03); ro=.8
    elif fin=='planet':
        w=nd('ShaderNodeTexWave',wave_type='BANDS',bands_direction='Z',i_Scale=.95,i_Distortion=4.5,i_Detail=6,i_Detail_Scale=1.6); L.new(mp((.55,.55,1)),w.inputs['Vector']); s=noise((1.2,1.2,7),1.3,8,.6,1.2); c=mix(ramp(w.outputs[1],[(0,'#5f559c'),(.35,'#8d86c8'),(.62,'#cfc4e6'),(.85,'#f1e4ea'),(1,'#a58fc9')]),ramp(s,[(.3,'#8a86c4'),(.6,'#ffffff')]),.6); ro=.5
    elif fin=='paper':
        g=noise((1,1,1),30,3); c=mix(ramp(big,[(.2,'#d9d8d4'),(.6,col)]),ramp(g,[(.2,.9),(.6,1.)]),.6); bump(g,.1,.01); ro=.55
    elif fin=='cloth':
        a=noise((1,1,1),42,2); g=noise((2,2,5),2,5); c=mix(col,ramp(g,[(.3,.55),(.7,1.)]),.7); bump(math_('ADD',a,g),.4,.02); ro=.85
    elif fin=='mouth': g=noise((1,1,1),8,5); c=mix(col,ramp(g,[(.3,.5),(.7,1.)]),.8); bump(g,.5,.04); ro=.25
    elif fin=='bone': g=noise((6,6,2),3,4); c=mix(col,ramp(g,[(.3,'#b89a62'),(.6,'#ffffff')]),.55); ro=.34
    elif fin=='eye': ro=.06
    elif fin=='iris': g=noise((1,1,1),26,4); c=mix(col,ramp(g,[(.35,.35),(.65,1.)]),.8); ro=.06
    elif fin=='rubber': g=noise((1,1,1),24,3); c=mix(col,ramp(g,[(.3,.8),(.7,1.)]),.6); bump(g,.12,.01); ro=.5
    else: ro=.35
    ao=nd('ShaderNodeAmbientOcclusion',samples=8); ao.inputs['Distance'].default_value=.5
    if fin in('eye','iris'): out=c
    else: out=mix(c,ramp(ao.outputs['AO'],[(.12,'#2e2028'),(.8,'#ffffff')]),.85)
    if isinstance(out,str): p.inputs['Base Color'].default_value=lin(out)
    else: L.new(out,p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=ro; p.inputs['Metallic'].default_value=me; MATS[key]=m; return m

OBJ=[]
def put(v,f,fin,col,col2=None,ratio=None,name='part'):
    v=np.asarray(v,float); w=np.stack([v[:,0],-v[:,2],v[:,1]],1); me=bpy.data.meshes.new(name); me.from_pydata(w.tolist(),[],np.asarray(f).tolist()); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(material(fin,col,col2))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if ratio:
        d=o.modifiers.new('d','DECIMATE'); d.ratio=ratio; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d')
    OBJ.append(o); return o
def G(col,ps,fin='skin',k=.12,cell=.035,cut=None,ratio=.3,col2=None,disp=None):
    v,f=mesh(ps,k,cell,cut,disp); return put(v,f[:,::-1] if orient(v,f)<0 else f,fin,col,col2,ratio)
def orient(v,f): a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; return np.einsum('ij,ij->i',a-v.mean(0),np.cross(b-v.mean(0),c-v.mean(0))).sum()
def ball(x,y,z,r,fin,col,sy=1,sz=1,rot=None,seg=20):
    u=np.linspace(0,2*np.pi,seg,endpoint=False); t=np.linspace(0,np.pi,seg//2+1); v=[[np.sin(a)*np.sin(b),np.cos(a),np.sin(a)*np.cos(b)] for a in t for b in u]; f=[]
    for i in range(seg//2):
        for j in range(seg): a=i*seg+j; b=i*seg+(j+1)%seg; f+=[[a,a+seg,b+seg],[a,b+seg,b]]
    v=np.array(v)*[r,r*sy,r*sz]; R=rotm(rot); v=v@R.T if R is not None else v; return put(v+[x,y,z],f,fin,col)
def cone(a,b,r,fin='bone',col='#f3e6c4',n=8):
    a,b=np.array(a,float),np.array(b,float); d=b-a; d/=np.linalg.norm(d); s=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]); s/=np.linalg.norm(s); t=np.cross(d,s); v=[a+r*(math.cos(i*2*math.pi/n)*s+math.sin(i*2*math.pi/n)*t) for i in range(n)]+[(a+b)/2+r*.72*(math.cos(i*2*math.pi/n)*s+math.sin(i*2*math.pi/n)*t) for i in range(n)]+[b]; f=[]
    for i in range(n): j=(i+1)%n; f+=[[i,j,n+j],[i,n+j,n+i],[n+i,n+j,2*n]]
    v=np.array(v); f=np.array(f); return put(v,f[:,::-1] if orient(v,f)<0 else f,fin,col)
def eye(x,y,z,r,yaw=0,pitch=0,iris='#6b3d1c',ir=.52,pr=.26,slit=0,white='#f2ede2'):
    ball(x,y,z,r,'eye',white,seg=26); R=rotm((0,yaw,0))@rotm((-pitch,0,0)); at=lambda u,v,d: np.array([x,y,z])+R@np.array([u*r,v*r,math.sqrt(max(0,1-u*u-v*v))*r*d]); ro=(-pitch,yaw,0)
    for q,d,s,c,fin in((ir*1.12,.85,1,'#1c120c','eye'),(ir,.885,1,iris,'iris'),(pr,.95,1,'#070506','eye')): X=at(0,0,d); o=ball(*X,r*q*(.45 if slit and q==pr else 1),fin,c,sy=(2.6 if slit and q==pr else 1),sz=.3,rot=None); tilt(o,X,R)
    X=at(.24,.3,1.02); ball(*X,r*.11,'eye','#ffffff',seg=10)
def tilt(o,X,R):
    A=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); W=A@R@A.T; c=A@np.array(X)
    for v in o.data.vertices: v.co=(W@(np.array(v.co)-c)+c).tolist()
def lathe(prof,fin,col,x=0,z=0,seg=48,col2=None,R=None,at=(0,0,0)):
    v=[];n=len(prof)
    for r,y in prof:
        for i in range(seg): a=i*2*math.pi/seg; v.append([x+r*math.sin(a),y,z+r*math.cos(a)])
    f=[]
    for i in range(n-1):
        for j in range(seg): a=i*seg+j;b=i*seg+(j+1)%seg; f+=[[a,b,b+seg],[a,b+seg,a+seg]]
    v=np.array(v); 
    if R is not None: v=v@rotm(R).T
    o=put(v+np.array(at),f,fin,col,col2); return o
def foot(x,y,z,s=1,col='#d99a78',fin='skin',ry=0,side=1,ankle=.5,cell=.03,toes=5,nail='#f0c9b4'):
    c,sn=math.cos(ry),math.sin(ry); P=lambda a,b,d:(x+(a*c+d*sn)*s,y+b*s,z+(-a*sn+d*c)*s); ps=[C(*P(0,.2,-.22),*P(0,.17,.2),.17*s,.16*s),C(*P(-.07,.13,.12),*P(.08,.12,.34),.13*s,.12*s),C(*P(0,.2,-.15),*P(0,ankle,-.14),.15*s,.115*s),C(*P(0,.42,-.12),*P(0,.24,.2),.1*s,.09*s),E(*P(.1,.34,-.14),.05*s),E(*P(-.1,.34,-.14),.05*s)]; q=[]
    for i in range(toes): a=(-.16+i*.32/(toes-1)); L=.6-abs(i-(0 if side>0 else toes-1))*.045; r=(.078 if i==(0 if side>0 else toes-1) else .055); ps+=[C(*P(a*.95,.1,.34),*P(a*1.22,.075,L),r*s,r*s*.95)]; q.append((P(a*1.23,.075+r*.72,L+.02),r*s*.62))
    G(col,ps,fin,.06*s,cell,ratio=.35)
    for X,r in q: ball(*X,r,fin if fin=='wood' else 'eye',col if fin=='wood' else nail,sy=.45,seg=10)
def hand(x,y,z,s,col,fin,axis=(0,1,0)): # fist closed around something along axis
    ax=np.array(axis,float); ax/=np.linalg.norm(ax); f=np.array([0,0,1.])-ax*ax[2]; f/=np.linalg.norm(f)+1e-9; sd=np.cross(ax,f); c=np.array([x,y,z],float); ps=[C(*(c-ax*.09*s-f*.07*s),*(c+ax*.09*s-f*.07*s),.095*s)]
    for i in range(4): o=c+ax*(.135-.09*i)*s; ps+=chain([o-sd*.09*s-f*.06*s,o-sd*.12*s+f*.07*s,o+f*.125*s,o+sd*.1*s+f*.07*s],[.05*s]*4)
    ps+=chain([c+sd*.08*s-f*.06*s+ax*.05*s,c+sd*.13*s+f*.05*s+ax*.12*s,c+sd*.04*s+f*.14*s+ax*.17*s],[.055*s]*3); G(col,ps,fin,.035*s,.022 if s<1.2 else .03,ratio=.4)
def prop(x,y,z,r,n=3,col='#24262a',tip='#d8b13a'):
    ball(x,y,z+.05,.09,'steel','#b9bcc0',sz=1.5)
    for i in range(n):
        a=i*2*math.pi/n+.35; d=np.array([math.sin(a),math.cos(a),0]); s=np.array([math.cos(a),-math.sin(a),.45]); s/=np.linalg.norm(s)
        for t0,t1,cc in((.05,.84,col),(.84,1.,tip)):
            v=[];w=lambda t:(.05+.06*math.sin(min(1,t*1.25)*math.pi*.8)); k=np.cross(d,s)*.014
            for t in np.linspace(t0,t1,5): 
                o=np.array([x,y,z+.05])+d*r*t
                for q in(-1,1):
                    for e in(-1,1): v.append(o+s*q*w(t)+k*e)
            f=[]
            for i2 in range(4):
                b=i2*4
                for p_,q_ in((0,1),(1,3),(3,2),(2,0)): f+=[[b+p_,b+q_,b+4+q_],[b+p_,b+4+q_,b+4+p_]]
            f+=[[0,2,3],[0,3,1],[16,17,19],[16,19,18]]; v=np.array(v);f=np.array(f); put(v,f[:,::-1] if orient(v,f)<0 else f,'rubber' if t0<.5 else 'plastic',cc)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); OBJ.clear()
def finish(out,size=1024,samples=6):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.world=bpy.data.worlds.new('w'); bpy.ops.object.select_all(action='DESELECT')
    for o in OBJ: o.select_set(True)
    a=OBJ[0]; bpy.context.view_layer.objects.active=a; bpy.ops.object.join(); print('TRIS',len(a.data.polygons)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
    img={}
    for k in('color','normal','orm'): im=bpy.data.images.new(k,size,size,alpha=False); im.colorspace_settings.name='sRGB' if k=='color' else 'Non-Color'; img[k]=im
    nodes=[]
    for m in a.data.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active=n; nodes.append((m,n))
    def bk(ty,k,**kw):
        for m,n in nodes: n.image=img[k]
        bpy.ops.object.bake(type=ty,margin=6,**kw)
    metal=[(m.node_tree.nodes['Principled BSDF'],m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value) for m,_ in nodes]
    bk('NORMAL','normal'); bk('ROUGHNESS','orm'); r=np.array(img['orm'].pixels[:]).reshape(-1,4)
    for p,v in metal: p.inputs['Metallic'].default_value=0
    bk('DIFFUSE','color',pass_filter={'COLOR'})
    keep=np.array(img['color'].pixels[:])
    for (m,_),(p,v) in zip(nodes,metal): # metalness through emission
        p.inputs['Emission Color'].default_value=(v,v,v,1); p.inputs['Emission Strength'].default_value=1
    bk('EMIT','orm'); mt=np.array(img['orm'].pixels[:]).reshape(-1,4); r[:,2]=mt[:,0]; r[:,0]=1; r[:,3]=1; img['orm'].pixels=r.ravel().tolist(); img['color'].pixels=keep.tolist()
    for im in img.values(): im.pack()
    m=bpy.data.materials.new('hero'); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; T={k:t.nodes.new('ShaderNodeTexImage') for k in img}
    for k in img: T[k].image=img[k]
    sp=t.nodes.new('ShaderNodeSeparateColor'); nm=t.nodes.new('ShaderNodeNormalMap'); L=t.links; L.new(T['color'].outputs[0],p.inputs['Base Color']); L.new(T['orm'].outputs[0],sp.inputs[0]); L.new(sp.outputs[1],p.inputs['Roughness']); L.new(sp.outputs[2],p.inputs['Metallic']); L.new(T['normal'].outputs[0],nm.inputs['Color']); L.new(nm.outputs[0],p.inputs['Normal'])
    a.data.materials.clear(); a.data.materials.append(m); a.data.polygons.foreach_set('material_index',[0]*len(a.data.polygons)); bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_image_quality=82,use_selection=True,export_yup=True); return a
