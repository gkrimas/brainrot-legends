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
BONE=[None]; PIV={}
def T(bone, *ps): # tag primitives with a bone. 'leg','arm','wing','ear' pick L/R from the side they are on
    return [dict(p, bone=bone) for p in flat(ps)]
def bone(name=None, pivot=None): # bone for the parts that follow
    BONE[0]=name
    if name and pivot is not None: PIV[name]=pivot
def side(b, x): return b+('R' if x<0 else 'L') if b in('leg','arm','wing','ear') else b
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
    if D.min()>=0: return mesh(ps,k,cell*.5,cut,disp) # thinner than the grid: refine
    v,f,_,_=marching_cubes(D,0,spacing=(cell,)*3); return v+lo,f

# ---------- procedural materials ----------
def lin(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]+[1]
MATS={}; STRIPE=[1.05]
def material(fin, col, col2=None, paint=()):
    key=(fin,col,col2,repr(paint))
    if key in MATS: return MATS[key]
    m=bpy.data.materials.new(fin+col); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; p=N['Principled BSDF']; co=N.new('ShaderNodeTexCoord').outputs['Object']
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
        c=mix(ramp(h,[(.18,col2 or '#3d1d0b'),(.42,col),(.95,'#b5713a')]),ramp(f,[(.3,.68),(.65,1.)]),.7); bump(math_('ADD',h,math_('MULTIPLY',f,.35)),.4,.03); ro=.36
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
    elif fin=='feather':
        v=nd('ShaderNodeTexVoronoi',feature='F1',i_Scale=1); L.new(mp((9,9,5.5)),v.inputs['Vector']); g=noise((14,14,3),1.4,5,.7); c=mix(mix(ramp(big,[(.32,col2 or col),(.66,col)]),ramp(v.outputs[0],[(.25,1.),(.75,.5)]),.7),ramp(g,[(.3,.7),(.7,1.)]),.7); bump(math_('ADD',v.outputs[0],math_('MULTIPLY',g,.4)),.45,.03); ro=.6
    elif fin=='bark':
        g=noise((5,5,.8),1.6,7,.68,1.8); f=noise((14,14,3),1.4,4); c=mix(ramp(g,[(.3,col2 or '#2e2216'),(.5,col),(.75,'#a08a68')]),ramp(f,[(.3,.6),(.65,1.)]),.7); bump(math_('ADD',g,math_('MULTIPLY',f,.3)),1.,.08); ro=.85
    elif fin=='moss':
        g=noise((1,1,1),9,6,.7); f=noise((1,1,1),34,3); c=mix(ramp(g,[(.3,col2 or '#2b4514'),(.55,col),(.75,'#a8c24a')]),ramp(f,[(.3,.55),(.65,1.)]),.7); bump(math_('ADD',g,f),1.,.07); ro=.9
    elif fin=='melon':
        a=nd('ShaderNodeTexGradient',gradient_type='RADIAL'); r=nd('ShaderNodeMapping'); r.inputs['Rotation'].default_value=(math.pi/2,0,0); r0=nd('ShaderNodeMapping'); r0.inputs['Location'].default_value=(0,-.55,-1.7); L.new(co,r0.inputs['Vector']); L.new(r0.outputs['Vector'],r.inputs['Vector']); w=noise((1,1,1),3.4,5,.65); q=math_('ADD',a.outputs[1],math_('MULTIPLY',w,.0)); L.new(r.outputs['Vector'],a.inputs['Vector']); sn=math_('SINE',math_('ADD',math_('MULTIPLY',a.outputs[1],6.2832*11),math_('MULTIPLY',w,3.2)),0); c=mix(ramp(sn,[(.0,'#163c12'),(.3,'#24591a'),(.44,'#7fb23c'),(.9,'#a9cf5a')]),ramp(noise((1,1,1),14,4),[(.3,.78),(.7,1.)]),.7); ro=.28
    elif fin=='peel':
        g=noise((1,1,1),30,2); c=mix(ramp(big,[(.3,col2 or col),(.7,col)]),ramp(g,[(.35,.85),(.6,1.)]),.6); bump(g,.35,.02); ro=.36
    elif fin=='coir':
        g=noise((3,22,22),1.6,5,.7,.8); c=mix(ramp(g,[(.3,col2 or '#3a2010'),(.55,col),(.8,'#b98a55')]),'#ffffff',.0); bump(g,1.,.06); ro=.9
    elif fin=='static':
        g=nd('ShaderNodeTexWhiteNoise',noise_dimensions='3D'); sn=nd('ShaderNodeVectorMath',operation='SNAP'); sn.inputs[1].default_value=(.022,.022,.014); L.new(co,sn.inputs[0]); L.new(sn.outputs[0],g.inputs['Vector']); c=mix(ramp(g.outputs[0],[(.25,'#20242c'),(.5,'#8a93a0'),(.75,'#f2f5f8')]),ramp(g.outputs[1],[(0,'#ff9a9a'),(.5,'#9affc0'),(1,'#9ab8ff')]),.45); ro=.12
    elif fin=='brick': ro=.32; g=noise((1,1,1),3,2); c=mix(col,ramp(g,[(.3,.9),(.7,1.)]),.7)
    elif fin=='leather': g=noise((1,1,1),16,6,.65); c=mix(ramp(big,[(.3,col2 or col),(.7,col)]),ramp(g,[(.3,.62),(.65,1.)]),.7); bump(g,.4,.02); ro=.42
    elif fin=='cloth':
        a=noise((1,1,1),42,2); g=noise((2,2,5),2,5); c=mix(col,ramp(g,[(.3,.55),(.7,1.)]),.7); bump(math_('ADD',a,g),.4,.02); ro=.85
    elif fin=='mouth': g=noise((1,1,1),8,5); c=mix(col,ramp(g,[(.3,.5),(.7,1.)]),.8); bump(g,.5,.04); ro=.25
    elif fin=='bone': g=noise((6,6,2),3,4); c=mix(col,ramp(g,[(.3,'#b89a62'),(.6,'#ffffff')]),.55); ro=.34
    elif fin=='eye': ro=.06
    elif fin=='iris': g=noise((1,1,1),26,4); c=mix(col,ramp(g,[(.35,.35),(.65,1.)]),.8); ro=.06
    elif fin=='stone': g=noise((1,1,1),3.2,7,.68); cr=noise((1,1,1),1.3,6,.72,.6); c=mix(ramp(big,[(.32,col2 or col),(.62,col)]),ramp(g,[(.3,.62),(.6,1.),(.78,1.12)]),.75); c=mix(c,ramp(cr,[(.485,1.),(.5,.45),(.515,1.)]),.45); bump(g,.5,.06); ro=.78
    elif fin=='wallpaper': # yellowed office wallpaper with faint chevrons and damp stains
        sp=nd('ShaderNodeSeparateXYZ'); L.new(co,sp.inputs[0]); u=math_('ADD',sp.outputs[0],sp.outputs[1]); st=math_('ADD',math_('MULTIPLY',math_('SINE',math_('MULTIPLY',u,15.7),0),.5),.5); ch=math_('ADD',math_('MULTIPLY',math_('SINE',math_('ADD',math_('MULTIPLY',sp.outputs[2],17.),math_('MULTIPLY',math_('ABSOLUTE',math_('SINE',math_('MULTIPLY',u,7.85),0),0),2.4)),0),.5),.5); c=mix(mix(ramp(st,[(.3,col2 or '#b89a3e'),(.7,col)]),ramp(ch,[(.3,.8),(.6,1.)]),.8),ramp(noise((1,1,1),.9,5,.6),[(.4,'#8a7440'),(.5,'#ffffff')]),.55); ro=.8
    elif fin=='tub': # upright red and white stripes round the y axis
        a=nd('ShaderNodeTexGradient',gradient_type='RADIAL'); L.new(co,a.inputs['Vector']); c=ramp(math_('FRACT',math_('MULTIPLY',a.outputs[1],10.),0),[(.0,col),(.49,col),(.51,col2),(.99,col2),(1.,col)]); ro=.4
    elif fin=='candy': # crisp diagonal bands of col and col2
        sp=nd('ShaderNodeSeparateXYZ'); L.new(co,sp.inputs[0]); u=math_('ADD',math_('ADD',sp.outputs[0],math_('MULTIPLY',sp.outputs[1],-1.)),sp.outputs[2]); c=mix(ramp(math_('FRACT',math_('ADD',math_('MULTIPLY',u,STRIPE[0]),20.),0),[(.0,col),(.485,col),(.515,col2),(.985,col2),(1.,col)]),ramp(noise((1,1,1),3,2),[(.3,.93),(.7,1.)]),.6); ro=.34
    elif fin=='dash': # block top with short white strokes
        b=nd('ShaderNodeTexBrick',i_Scale=1,i_Mortar_Size=.36,i_Mortar_Smooth=.04,i_Brick_Width=1.75,i_Row_Height=.86); L.new(mp((1,1,1)),b.inputs['Vector']); c=mix(col,'#fffbe4',ramp(b.outputs[1],[(.0,1.),(.12,0.)]),'MIX'); ro=.36
    elif fin=='leaf': g=noise((2,2,2),2.4,4); c=mix(ramp(big,[(.3,col2 or col),(.7,col)]),ramp(g,[(.3,.74),(.7,1.08)]),.8); ro=.62
    elif fin=='rubber': g=noise((1,1,1),24,3); c=mix(col,ramp(g,[(.3,.8),(.7,1.)]),.6); bump(g,.12,.01); ro=.5
    else: ro=.35
    for q in paint: # crisp painted patches: (ellipsoid, colour, edge softness, wobble)
        e,pc,ed=q[0],q[1],(q[2] if len(q)>2 else .06); wb=q[3] if len(q)>3 else .06
        for sg in((1,-1) if e.get('m') else (1,)):
            mpn=nd('ShaderNodeMapping',vector_type='TEXTURE'); mpn.inputs['Location'].default_value=(e['c'][0]*sg,-e['c'][2],e['c'][1]); mpn.inputs['Scale'].default_value=(e['h'][0],e['h'][2],e['h'][1])
            if e['R'] is not None: a=e['R']; mpn.inputs['Rotation'].default_value=(math.atan2(a[2,1],a[2,2]),math.atan2(a[1,0],a[0,0])*-sg,0)
            L.new(co,mpn.inputs['Vector']); ln=nd('ShaderNodeVectorMath',operation='LENGTH'); L.new(mpn.outputs['Vector'],ln.inputs[0]); dd=math_('ADD',ln.outputs['Value'],math_('MULTIPLY',math_('SUBTRACT',noise((1,1,1),7,4),.5),wb*2)); c=mix(c,pc,ramp(dd,[(max(.0,1-ed),1.),(min(1.,1+ed*.0),0.)]),'MIX')
    ao=nd('ShaderNodeAmbientOcclusion',samples=8); ao.inputs['Distance'].default_value=.5
    if fin in('eye','iris','glow'): out=c
    else: # painted light: warm crevices, brighter top planes, darker towards the feet
        out=mix(c,ramp(ao.outputs['AO'],[(.08,'#4a3040'),(.4,'#c4aeb6'),(.75,'#ffffff')]),.85); ge=nd('ShaderNodeNewGeometry'); sx=nd('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Normal'],sx.inputs[0]); up=math_('ADD',math_('MULTIPLY',sx.outputs[2],.5),.5); out=mix(out,ramp(up,[(.0,'#aaa2b4'),(.45,'#f0eef0'),(.8,'#ffffff')]),.8); px=nd('ShaderNodeSeparateXYZ'); L.new(co,px.inputs[0]); out=mix(out,ramp(math_('MULTIPLY',px.outputs[2],.3),[(.0,'#b8b0bc'),(.45,'#ffffff')]),.75); 
        if fin in('stone','croc','wood','bark','leather','coir','skin','shark'): out=mix(out,'#fff0d0',math_('MULTIPLY',ramp(ge.outputs['Pointiness'],[(.54,0.),(.64,1.)]),.14),'SCREEN')
    if isinstance(out,str): p.inputs['Base Color'].default_value=lin(out)
    else: L.new(out,p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=ro; p.inputs['Metallic'].default_value=me; MATS[key]=m; return m

OBJ=[]
def put(v,f,fin,col,col2=None,ratio=None,name='part',paint=(),prims=None):
    v=np.asarray(v,float); w=np.stack([v[:,0],-v[:,2],v[:,1]],1); me=bpy.data.meshes.new(name); me.from_pydata(w.tolist(),[],np.asarray(f).tolist()); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(material(fin,col,col2,paint))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if ratio:
        d=o.modifiers.new('d','DECIMATE'); d.ratio=ratio; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d')
    n=len(me.vertices); co=np.zeros(n*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); P=np.stack([co[:,0],co[:,2],-co[:,1]],1); grp={}
    if prims and any(p.get('bone') for p in prims): # soft weights from the distance to each bone's own primitives
        bd={}
        for p in prims:
            d=dist(p,P); cx=(p['c'] if 'c' in p else p.get('b',np.array([p.get('x',0),0,0])))[0]*(-1 if p.get('m') else 1); b=side(p.get('bone') or BONE[0] or 'body',cx); bd[b]=np.minimum(bd[b],d) if b in bd else d
            if p.get('bone') and b not in PIV and p['t']=='c': PIV[b]=tuple(p['a']*(np.array([-1,1,1]) if p.get('m') else 1))
        ks=list(bd); M=np.stack([bd[k] for k in ks]); W=np.exp(-(M-M.min(0))/.045); W/=W.sum(0); grp={k:W[i] for i,k in enumerate(ks)}
    else: grp={side(BONE[0] or 'body',P[:,0].mean()):np.ones(n)}
    for k,w in grp.items():
        vg=o.vertex_groups.new(name=k)
        for i in np.nonzero(w>.02)[0]: vg.add([int(i)],float(w[i]),'REPLACE')
    OBJ.append(o); return o
def G(col,ps,fin='skin',k=.12,cell=.035,cut=None,ratio=.3,col2=None,disp=None,paint=()):
    ps=flat(ps)
    v,f=mesh(ps,k,cell,cut,disp); return put(v,f[:,::-1] if orient(v,f)<0 else f,fin,col,col2,ratio,paint=paint,prims=ps)
def orient(v,f): a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; return np.einsum('ij,ij->i',a-v.mean(0),np.cross(b-v.mean(0),c-v.mean(0))).sum()
def ball(x,y,z,r,fin,col,sy=1,sz=1,rot=None,seg=20,col2=None,paint=()):
    u=np.linspace(0,2*np.pi,seg,endpoint=False); t=np.linspace(0,np.pi,seg//2+1); v=[[np.sin(a)*np.sin(b),np.cos(a),np.sin(a)*np.cos(b)] for a in t for b in u]; f=[]
    for i in range(seg//2):
        for j in range(seg): a=i*seg+j; b=i*seg+(j+1)%seg; f+=[[a,a+seg,b+seg],[a,b+seg,b]]
    v=np.array(v)*[r,r*sy,r*sz]; R=rotm(rot); v=v@R.T if R is not None else v; return put(v+[x,y,z],f,fin,col,col2,paint=paint)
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
    ar=sum((prof[i][0]+prof[i+1][0])/2*(prof[i+1][1]-prof[i][1]) for i in range(len(prof)-1))
    if ar<-1e-5 or (abs(ar)<=1e-5 and prof[0][0]<prof[-1][0]): prof=prof[::-1] # keep the outside facing out
    v=[];n=len(prof)
    for r,y in prof:
        for i in range(seg): a=i*2*math.pi/seg; v.append([x+r*math.sin(a),y,z+r*math.cos(a)])
    f=[]
    for i in range(n-1):
        for j in range(seg): a=i*seg+j;b=i*seg+(j+1)%seg; f+=[[a,b,b+seg],[a,b+seg,a+seg]]
    v=np.array(v); 
    if R is not None: v=v@rotm(R).T
    o=put(v+np.array(at),f,fin,col,col2); return o
def _foot(x,y,z,s=1,col='#d99a78',fin='skin',ry=0,side=1,ankle=.5,cell=.03,toes=5,nail=None):
    if nail is None: nail='#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.72+255*.28*w) for i,w in((1,1.),(3,.93),(5,.86))) # a lighter tone of the same skin, so it reads as a nail and not as a white dot
    c,sn=math.cos(ry),math.sin(ry); P=lambda a,b,d:(x+(a*c+d*sn)*s,y+b*s,z+(-a*sn+d*c)*s); ps=[C(*P(0,.2,-.22),*P(0,.17,.2),.17*s,.16*s),C(*P(-.07,.13,.12),*P(.08,.12,.34),.13*s,.12*s),C(*P(0,.2,-.15),*P(0,ankle,-.14),.15*s,.115*s),C(*P(0,.42,-.12),*P(0,.24,.2),.1*s,.09*s),E(*P(.1,.34,-.14),.05*s),E(*P(-.1,.34,-.14),.05*s)]; q=[]
    for i in range(toes): a=(-.16+i*.32/(toes-1)); L=.6-abs(i-(0 if side>0 else toes-1))*.045; r=(.078 if i==(0 if side>0 else toes-1) else .055); ps+=[C(*P(a*.95,.1,.34),*P(a*1.22,.075,L),r*s,r*s*.95)]; q.append((P(a*1.24,.075+r*.55,L+.03),r*s*.8))
    G(col,ps,fin,.06*s,cell,ratio=.35)
    for X,r in q: ball(*X,r,fin if fin=='wood' else 'eye',col if fin=='wood' else nail,sy=.62,seg=12)
def _hand(x,y,z,s,col,fin,axis=(0,1,0)): # fist closed around something along axis
    ax=np.array(axis,float); ax/=np.linalg.norm(ax); f=np.array([0,0,1.])-ax*ax[2]; f/=np.linalg.norm(f)+1e-9; sd=np.cross(ax,f); c=np.array([x,y,z],float); ps=[C(*(c-ax*.09*s-f*.07*s),*(c+ax*.09*s-f*.07*s),.095*s)]
    for i in range(4): o=c+ax*(.135-.09*i)*s; ps+=chain([o-sd*.09*s-f*.06*s,o-sd*.12*s+f*.07*s,o+f*.125*s,o+sd*.1*s+f*.07*s],[.05*s]*4)
    ps+=chain([c+sd*.08*s-f*.06*s+ax*.05*s,c+sd*.13*s+f*.05*s+ax*.12*s,c+sd*.04*s+f*.14*s+ax*.17*s],[.055*s]*3); G(col,ps,fin,.035*s,.022 if s<1.2 else .03,ratio=.4)
def _prop(x,y,z,r,n=3,col='#24262a',tip='#d8b13a'):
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
def _on(b,f,x,*a,**k):
    was=BONE[0]
    if was in(None,'body'): BONE[0]=b
    f(x,*a,**k); BONE[0]=was
def foot(x,*a,**k): _on('leg',_foot,x,*a,**k)
def hand(x,*a,**k): _on('arm',_hand,x,*a,**k)
NP=[0]
def prop(x,y,z,r,*a,**k): was=BONE[0]; bone('spin%d'%NP[0],(x,y,z)); NP[0]+=1; _prop(x,y,z,r,*a,**k); BONE[0]=was
def lid(x,y,z,r,col,fin='skin',yaw=0,pitch=0,open=.6,roll=0,low=False,col2=None): # eyelid cap; open 0..1, roll tilts it (anger or sadness)
    R=rotm((0,yaw,0))@rotm((-pitch,0,0))@rotm((0,0,roll)); n=18; v=[];f=[]; m=8; a1=math.pi*(.5-.38*open if not low else .28); q=1.09
    for i in range(m+1):
        t=a1*i/m
        for j in range(n): p=j*2*math.pi/n; v.append([math.sin(t)*math.sin(p),math.cos(t)*(-1 if low else 1),math.sin(t)*math.cos(p)])
    T_=rotm((-.35 if not low else .35,0,0)) if False else rotm((.62*(1 if not low else -1),0,0)); v=np.array(v)*r*q@T_.T@R.T+[x,y,z]
    for i in range(m):
        for j in range(n): a=i*n+j; b=i*n+(j+1)%n; f+=[[a,a+n,b+n],[a,b+n,b]]
    f=np.array(f); put(v,f[:,::-1] if orient(v,f)<0 else f,fin,col,col2)
def mouth(pts,r,col='#3a1418',fin='mouth'): n=len(pts); G(col,chain(pts,[r*(.5+.5*math.sin(math.pi*(i+.6)/(n+.2))) for i in range(n)]),fin,.02,.018,ratio=.6)
def bricks(boxes,col,s=.2,stud=.3,faces='tf',fin='brick',bev=.025): # toy-brick boxes (x,y,z,hx,hy,hz) with studs on the chosen faces
    V=[];F=[]
    def add(v,f): b=len(V); V.extend(v); F.extend([[i+b for i in t] for t in f])
    for x,y,z,hx,hy,hz in boxes:
        b=min(bev,hx*.5,hy*.5,hz*.5); v=[];idx={}
        for sx in(-1,1):
            for sy in(-1,1):
                for sz in(-1,1):
                    for ax in range(3): p=[sx*(hx-b),sy*(hy-b),sz*(hz-b)]; p[ax]+=[sx,sy,sz][ax]*b; idx[(sx,sy,sz,ax)]=len(v); v.append([x+p[0],y+p[1],z+p[2]])
        f=[]; c=np.array([x,y,z])
        def quad(q): 
            for t in((q[0],q[1],q[2]),(q[0],q[2],q[3])):
                a=np.array([v[i] for i in t]); n=np.cross(a[1]-a[0],a[2]-a[0]); f.append(list(t) if n@(a.mean(0)-c)>0 else list(t)[::-1])
        for ax in range(3):
            o=[i for i in range(3) if i!=ax]
            for sg in(-1,1):
                q=[]
                for a,b2 in((-1,-1),(1,-1),(1,1),(-1,1)): k=[0,0,0]; k[ax]=sg;k[o[0]]=a;k[o[1]]=b2; q.append(idx[(*k,ax)])
                quad(q)
            for a in(-1,1):
                for b2 in(-1,1):
                    q=[]
                    for e,axx in((-1,o[0]),(1,o[0]),(1,o[1]),(-1,o[1])): k=[0,0,0]; k[ax]=e;k[o[0]]=a;k[o[1]]=b2; q.append(idx[(*k,axx)])
                    quad(q)
        for sx in(-1,1):
            for sy in(-1,1):
                for sz in(-1,1): t=[idx[(sx,sy,sz,i)] for i in range(3)]; a=np.array([v[i] for i in t]); n=np.cross(a[1]-a[0],a[2]-a[0]); f.append(t if n@(a.mean(0)-c)>0 else t[::-1])
        add(v,f); H=[hx,hy,hz]
        for fc in faces:
            ax,sg={'t':(1,1),'f':(2,1),'b':(2,-1),'l':(0,1),'r':(0,-1)}[fc]; o=[i for i in range(3) if i!=ax]; nu,nv=[max(1,int(round(2*H[i]/s))) for i in o]; r=s*stud
            if min(H[o[0]],H[o[1]])<r*1.1: continue
            for i in range(nu):
                for j in range(nv):
                    p=[0,0,0]; p[ax]=sg*H[ax]; p[o[0]]=(-1+(2*i+1)/nu)*H[o[0]]; p[o[1]]=(-1+(2*j+1)/nv)*H[o[1]]; v=[]; m=8
                    for h,rr in((0,r),(s*.17,r*.93)):
                        for q in range(m): a=q*2*math.pi/m; w=list(p); w[ax]+=sg*h; w[o[0]]+=rr*math.cos(a); w[o[1]]+=rr*math.sin(a); v.append([x+w[0],y+w[1],z+w[2]])
                    ff=[]
                    for l in range(1):
                        for q in range(m): a=l*m+q;b=l*m+(q+1)%m; ff+=[[a,b,b+m],[a,b+m,a+m]]
                    ff+=[[m,m+q,m+q+1] for q in range(1,m-1)]; a=np.array([v[i] for i in ff[-1]]); n=np.cross(a[1]-a[0],a[2]-a[0]); 
                    if n[ax]*sg<0: ff=[t[::-1] for t in ff]
                    add(v,ff)
    o=put(np.array(V),F,fin,col); o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons)); return o
def pix(art,col,x0,y0,z,s,d,faces='f',stud=.3,fin='brick',m={}): # pixel art to bricks; art rows go top to bottom
    by={}
    for r,row in enumerate(art):
        i=0
        while i<len(row):
            ch=row[i]
            if ch in' .': i+=1; continue
            j=i
            while j<len(row) and row[j]==ch: j+=1
            by.setdefault(ch,[]).append((x0+(i+j)/2*s,y0+(len(art)-r-.5)*s,z,(j-i)*s/2,s/2,d)); i=j
    for ch,bx in by.items(): bricks(bx,m.get(ch,col),s,stud,faces,fin,bev=.012)
def reset(): CAPT[0]=22000; STRIPE[0]=1.05; BONE[0]=None; PIV.clear(); NP[0]=0; bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); OBJ.clear()
def portrait(a,path,cam=None,size=384):
    s=bpy.context.scene; bb=np.array([v.co for v in a.data.vertices]); lo,hi=np.percentile(bb,1,axis=0),np.percentile(bb,99,axis=0); h=hi[2]-lo[2]; w=max(hi[0]-lo[0],(hi[1]-lo[1])*.6); c=(lo+hi)/2
    at,d=cam or ((c[0],c[1],c[2]+h*.06),max(h*1.25,w*1.16)); cd=bpy.data.cameras.new('c'); cd.lens=70; co=bpy.data.objects.new('c',cd); s.collection.objects.link(co); f=d*70/36; yaw=.42; pt=.16; co.location=(at[0]+math.sin(yaw)*math.cos(pt)*f,at[1]-math.cos(yaw)*math.cos(pt)*f,at[2]+math.sin(pt)*f)
    from mathutils import Vector; aim=lambda o,t: setattr(o,'rotation_euler',(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()); aim(co,at); s.camera=co; L=[]
    for p,e,cc,sz in(((3.4,-5.5,5),1500,(1,.93,.82),3),((-5,-4,2),420,(.62,.76,1),4),((-4,5,5),900,(.45,.75,1),1.6),((5,4,4),700,(1,.5,.25),1.6)): ld=bpy.data.lights.new('l','AREA'); ld.energy=e; ld.color=cc; ld.size=sz; o=bpy.data.objects.new('l',ld); s.collection.objects.link(o); o.location=[at[i]+p[i]*1.1 for i in range(3)]; aim(o,at); L.append(o)
    s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.42,.45,.55,1); s.render.film_transparent=True; s.render.resolution_x=s.render.resolution_y=size; s.cycles.samples=28; s.cycles.use_denoising=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.9; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def rig(a): # simple skeleton: every bone points up, so its axes match hero space
    names=[g.name for g in a.vertex_groups]; bb=np.array([v.co for v in a.data.vertices]); ar=bpy.data.armatures.new('rig'); ao=bpy.data.objects.new('rig',ar); bpy.context.scene.collection.objects.link(ao); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    body=ar.edit_bones.new('body'); lp=[PIV[k][1] for k in('legL','legR') if k in PIV]; y=max(lp) if lp else (bb[:,2].min()+bb[:,2].max())*.4; x,yy,z=PIV.get('body',(0,y,0)); body.head=(x,-z,yy); body.tail=(x,-z,yy+.3); body.roll=0
    for n in names:
        if n=='body': continue
        b=ar.edit_bones.new(n); g=a.vertex_groups[n].index; vs=[v.co for v in a.data.vertices if any(q.group==g and q.weight>.5 for q in v.groups)] or [v.co for v in a.data.vertices]
        if n in PIV: x,yy,z=PIV[n]
        else: M=np.array(vs); x,yy,z=M[:,0].mean(),M[:,2].max(),-M[:,1].mean(); print('auto pivot',n)
        b.head=(x,-z,yy); b.tail=(x,-z,yy+.3); b.roll=0
        if not n.startswith('leg'): b.parent=ar.edit_bones[PARENT.get(n,'body')] if PARENT.get(n,'body') in ar.edit_bones else body
    bpy.ops.object.mode_set(mode='OBJECT'); a.parent=ao; m=a.modifiers.new('rig','ARMATURE'); m.object=ao; return ao
PARENT={'jaw':'head'}; CAPT=[22000]
def finish(out,size=1024,samples=6,face=None,cam=None,bones=True):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.world=bpy.data.worlds.new('w'); bpy.ops.object.select_all(action='DESELECT')
    for o in OBJ: o.select_set(True)
    a=OBJ[0]; bpy.context.view_layer.objects.active=a; bpy.ops.object.join(); nt=len(a.data.polygons); cap=CAPT[0]
    if nt>cap: d=a.modifiers.new('d','DECIMATE'); d.ratio=cap/nt; bpy.ops.object.modifier_apply(modifier='d')
    print('TRIS',nt,len(a.data.polygons)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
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
    for (m,_),(p,v) in zip(nodes,metal): # metalness (R) and glow (G) through emission
        g=.55 if m.name.startswith('static') else 1. if m.name.startswith('glow') else 0.; p.inputs['Emission Color'].default_value=(v,g,0,1); p.inputs['Emission Strength'].default_value=1
    bk('EMIT','orm'); mt=np.array(img['orm'].pixels[:]).reshape(-1,4); r[:,2]=mt[:,0]; r[:,0]=1-mt[:,1]; # occlusion slot holds 1 - glow
    r[:,3]=1; img['orm'].pixels=r.ravel().tolist(); img['color'].pixels=keep.tolist()
    for im in img.values(): im.pack()
    m=bpy.data.materials.new('hero'); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; T={k:t.nodes.new('ShaderNodeTexImage') for k in img}
    for k in img: T[k].image=img[k]
    sp=t.nodes.new('ShaderNodeSeparateColor'); nm=t.nodes.new('ShaderNodeNormalMap'); L=t.links; L.new(T['color'].outputs[0],p.inputs['Base Color']); L.new(T['orm'].outputs[0],sp.inputs[0]); L.new(sp.outputs[1],p.inputs['Roughness']); L.new(sp.outputs[2],p.inputs['Metallic']); L.new(T['normal'].outputs[0],nm.inputs['Color']); L.new(nm.outputs[0],p.inputs['Normal'])
    a.data.materials.clear(); a.data.materials.append(m); a.data.polygons.foreach_set('material_index',[0]*len(a.data.polygons))
    if face: portrait(a,face,cam)
    if bones: ao=rig(a); bpy.ops.object.select_all(action='DESELECT'); a.select_set(True); ao.select_set(True)
    else: a.vertex_groups.clear()
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_image_quality=82,use_selection=True,export_yup=True); return a
