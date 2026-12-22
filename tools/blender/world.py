"""Map models: trees, rocks, towers, maze walls, the two AI data centres, minions, camps and bosses. Ids start with w_.
Blue side: a soft toy world. Red side: endless yellow office rooms with neon left on."""
from parts import *
def rnd(s): return np.random.default_rng(s)
def bump(a,f): return lambda P: a*np.sin(P[...,0]*f+1.7*np.sin(P[...,2]*f*.6))*np.sin(P[...,1]*f*.8+.6)*np.sin(P[...,2]*f*1.1)
def lean(seed,a=.12): r=rnd(seed); return r.uniform(-a,a),r.uniform(-a,a)
CANDY=['#ff6fae','#ffd23f','#4fc8ff','#6fe07a','#b98aff','#ff9a3d']
def star(x,y,z,r,fin='plastic',col='#ffd23f',d=.12,R=None,n=5,q=.5): # chunky star prism with a raised middle
    v=[[0,0,d],[0,0,-d]]+[[math.sin(i*math.pi/n)*r*(1 if i%2==0 else q),math.cos(i*math.pi/n)*r*(1 if i%2==0 else q),s*d*.45] for s in(1,-1) for i in range(2*n)]; m=2*n; f=[]
    for i in range(m): j=(i+1)%m; f+=[[0,2+j,2+i],[1,2+m+i,2+m+j],[2+i,2+j,2+m+j],[2+i,2+m+j,2+m+i]]
    v=np.array(v,float); f=np.array(f); f=f[:,::-1] if orient(v,f)<0 else f; v=v@rotm(R).T if R else v; return put(v+[x,y,z],f,fin,col)
def tor(y,R,r,col,fin='plastic',at=(0,0),seg=24,m=10,ry=1): return lathe([(R+math.sin(i*TAU/m)*r,y-math.cos(i*TAU/m)*r*ry) for i in range(m+1)],fin,col,at=(at[0],0,at[1]),seg=seg)
TAU=2*math.pi
def bigeyes(x,y,z,s,look=(0,0),lash=False,w='#ffffff'): # wide open cartoon eyes
    for k in(-1,1): ball(x+k*s*.95,y,z,s,'eye',w,sy=1.15,sz=.45,seg=16); ball(x+k*s*.95+look[0]*s,y+look[1]*s,z+s*.36,s*.52,'eye','#120d18',sy=1.1,sz=.35,seg=12); ball(x+k*s*.95+look[0]*s+s*.2,y+look[1]*s+s*.28,z+s*.52,s*.17,'eye','#ffffff',seg=8)
def smile(x,y,z,w,r=.03,col='#5a1a2c'): mouth([(x-w,y+w*.35,z-w*.12),(x-w*.5,y,z),(x+w*.5,y,z),(x+w,y+w*.35,z-w*.12)],r,col)
# --- blue side: an inflatable obstacle course, the kind you fall off on television ---
def pine(x,y,z,s): # small padded fir
    lathe([(.09*s,0),(.08*s,.3*s),(0,.3*s)],'plastic','#8a5a3a',at=(x,y,z),seg=8)
    for i in range(3): lathe([(0,.18*s+.3*s*i),(.42*s-.1*s*i,.16*s+.3*s*i),(.45*s-.1*s*i,.23*s+.3*s*i),(.12*s,.6*s+.3*s*i),(0,.64*s+.3*s*i)],'plastic',['#1f9a4a','#2bb356','#45c968'][i],at=(x,y,z),seg=9)
def snow(x,y,z,hx,hz,seed=1): # snow lying on a block, with drips over the front and back
    r=rnd(seed); G('#ffffff',[B(x,y,z,hx,.13,hz,.13)]+[E(x+u*hx*.8,y+.1,z,.42,.15,hz*.75) for u in(-.7,0,.6)]+[C(x+u*hx,y,z+k*hz*.93,x+u*hx,y-r.uniform(.15,.5),z+k*(hz+.03),.15,.05) for k in(-1,1) for u in np.linspace(-.9,.9,max(3,int(hx*2.6)))],'plastic',.1,.07,ratio=.3,col2='#cfe6ff')
def bolt(x,y,z,s=.09,col='#ffffff'): ball(x,y,z,s,'plastic',col,sz=.5,seg=6)
def w_tree0(): # giant bouncy ball on a ring
    CAPT[0]=1500; STRIPE[0]=.62; ball(0,1.42,0,1.18,'candy','#ff3f86',col2='#ff79ab',seg=30); tor(.3,.86,.3,'#ff8a1c',seg=22,m=8); [ball(math.sin(i*TAU/8)*1.12,.32,math.cos(i*TAU/8)*1.12,.12,'plastic','#ffe04a',seg=6) for i in range(8)]
def w_tree1(): # candy crate under snow, with a fir on top
    CAPT[0]=1700; STRIPE[0]=1.5; G('#ffffff',[B(0,.85,0,.85,.78,.85,.14)],'candy',.02,.08,ratio=.3,col2='#ff5f95'); G('#22b7b0',[B(0,.14,0,.95,.15,.95,.08)],'plastic',.02,.08,ratio=.3); snow(0,1.72,0,.92,.92,3); pine(-.12,1.82,.05,1.5); pine(.55,1.8,-.4,.8)
def w_tree2(): # crown on a padded plinth
    CAPT[0]=1700; STRIPE[0]=1.3; lathe([(0,0),(1.0,0),(1.05,.1),(1.0,.3),(.86,.36),(.84,.95),(.98,1.02),(1.02,1.18),(.95,1.3),(0,1.3)],'candy','#7a4dff',col2='#9d78ff',seg=26); bone(None)
    lathe([(.74,1.3),(.8,1.34),(.92,1.95),(.86,1.97),(.72,1.45)],'gold','#ffc21c',seg=30); [ (cone((math.sin(a)*.86,1.85,math.cos(a)*.86),(math.sin(a)*1.0,2.62,math.cos(a)*1.0),.34,'gold','#ffc21c',6), ball(math.sin(a)*1.0,2.62,math.cos(a)*1.0,.14,'plastic','#ff4f8f',seg=8), ball(math.sin(a+.4)*.86,1.62,math.cos(a+.4)*.86,.1,'eye',['#35c8ff','#7be84a'][i%2],seg=6)) for i in range(8) for a in[i*TAU/8]]; G('#ff5f95',[E(0,1.75,0,.68,.5,.68)],'plastic',.02,.1,ratio=.3)
def w_rock0(): # two wobbly striped cushions
    CAPT[0]=900; STRIPE[0]=1.1; G('#ff4a7d',[B(0,.55,0,.82,.52,.82,.26)],'candy',.02,.08,ratio=.3,col2='#ff86ab'); G('#ffc21c',[B(.08,1.5,-.05,.62,.42,.62,.22,(0,.5,0))],'candy',.02,.08,ratio=.3,col2='#ffe06a'); G('#22a5f2',[B(1.05,.36,.5,.36,.34,.36,.14,(0,.3,0))],'plastic',.02,.08,ratio=.3)
def w_rock1(): # crate with a trampoline on top
    CAPT[0]=900; STRIPE[0]=2.6; G('#128a70',[B(0,.5,0,.85,.5,.85,.1)],'plastic',.02,.08,ratio=.3); G('#ffffff',[B(0,.62,0,.88,.14,.88,.03)],'candy',.02,.07,ratio=.3,col2='#6a4dd8'); G('#0f9f7e',[B(0,1.08,0,.95,.12,.95,.09)],'plastic',.02,.07,ratio=.3); G('#ff4a7d',[B(0,1.2,0,.74,.06,.74,.05)],'plastic',.02,.07,ratio=.3); [bolt(a*.83,1.22,b*.83,.08,'#ffe04a') for a in(-1,1) for b in(-1,1)]
def w_bush(): # a thicket of pool noodles
    CAPT[0]=2400; r=rnd(3); by={}
    for i in range(46):
        a=i*2.4; d=math.sqrt((i+.5)/46)*1.0; x,z=math.sin(a)*d,math.cos(a)*d; h=r.uniform(1.0,1.7)*(1.12-.3*d); t=a+r.uniform(-.6,.6); o=.18+.42*d; c=['#8df09a','#b6f56a','#5fe0c0','#ffa6dc','#7be08a'][i%5]
        by.setdefault(c,[]).extend(chain([(x,0,z),(x+math.sin(t)*o*.25,h*.6,z+math.cos(t)*o*.25),(x+math.sin(t)*o,h,z+math.cos(t)*o)],[.085,.1,.11]))
    for c,p in by.items(): G(c,p,'plastic',.03,.01,ratio=.35)
def bushy(seed,cols,glow=None,tips=None):
    r=rnd(seed); by={}
    for i in range(170):
        a=r.uniform(0,6.283); d=math.sqrt(r.random())*.95; x,z=math.sin(a)*d,math.cos(a)*d; h=r.uniform(.95,1.65)*(1.1-.3*d); t=a+r.uniform(-.7,.7); o=.3+.45*d; w=.1; V,F=by.setdefault(cols[r.integers(len(cols))],([],[])); b=len(V); sx,sz=math.cos(t)*w,-math.sin(t)*w; P=lambda q: np.array([x+math.sin(t)*o*q**2,h*q*(1-.18*q*q),z+math.cos(t)*o*q**2])
        for k in range(4): q=k/3; ww=[.8,1.1,1,.45][k]; p=P(q); V+=[p-[sx*ww,0,sz*ww],p+[sx*ww,0,sz*ww]]
        for k in range(3): c=b+k*2; F+=[[c,c+1,c+3],[c,c+3,c+2]]
        if tips and i%4==0: ball(*P(1.02),.06,'glow',tips[i//4%len(tips)],seg=5)
    for c,(V,F) in by.items(): put(np.array(V),np.array(F),'plastic',c)
    if glow: [ball(math.sin(i*2.4)*.6,.95+.12*(i%4),math.cos(i*2.4)*.6,.11,'plastic',glow,seg=6) for i in range(8)]
def w_mush(): # launch pad, flat enough to run over
    CAPT[0]=500; G('#ff4a7d',[B(0,.06,0,1.0,.07,.74,.05)],'plastic',.02,.06,ratio=.25); G('#17a56f',[B(0,.12,0,.84,.05,.58,.04)],'plastic',.02,.06,ratio=.25); [bolt(a*.9,.13,b*.64,.055) for a in(-1,1) for b in(-1,1)]; [G('#8ff0b4',[C(-.24,.17,z-.12,0,.17,z+.1,.05),C(.24,.17,z-.12,0,.17,z+.1,.05)],'plastic',.01,.035,ratio=.4) for z in(-.16,.14)]
def w_sign(): # soft arrow sign
    CAPT[0]=900; lathe([(.1,0),(.1,1.5),(0,1.5)],'plastic','#ffffff',seg=10); [lathe([(.1,.2+.3*i),(.14,.27+.3*i),(.1,.34+.3*i)],'plastic','#ff6fae',seg=10) for i in range(4)]; G('#4fc8ff',[B(-.1,1.55,.05,.6,.24,.1,.09)],'plastic',.02,.05,ratio=.3); G('#ffd23f',[C(.5,1.95,.05,1.0,1.55,.05,.1),C(1.0,1.55,.05,.5,1.15,.05,.1),C(.0,1.55,.1,.95,1.55,.05,.09)],'plastic',.05,.05,ratio=.3); bigeyes(-.35,1.6,.14,.1)
def w_lamp_b(): # flag pole with a banner and a light
    CAPT[0]=900; STRIPE[0]=3.; lathe([(0,0),(.4,0),(.42,.08),(.2,.5),(0,.5)],'plastic','#1fb5ad',seg=12); lathe([(.09,.4),(.09,3.0),(0,3.0)],'candy','#ffffff',col2='#ff4a7d',seg=8); ball(0,3.12,0,.2,'glow','#ffe88a',seg=10)
    cone((0,2.78,0),(.98,2.78,0),.05,'plastic','#ffd23f',6); G('#1f7fe8',[B(.52,2.0,0,.38,.72,.04,.02)],'plastic',.01,.05,ratio=.3); [cone((.52+k*.2,1.3,0),(.52+k*.2,1.02,0),.19,'plastic','#1f7fe8',3) for k in(-1,1)]
    for z in(-.05,.05): star(.52,2.18,z,.27,'plastic','#ffffff',.02,None,8,.74); ball(.52,2.18,z*1.3,.1,'plastic','#1f7fe8',sz=.3,seg=8); G('#ffd23f',[B(.52,1.62,z,.3,.045,.012,.01)],'plastic',.01,.03,ratio=.4)
def wall(n,L=3.3): return [(-L+(i+.5)*2*L/n) for i in range(n)]
def w_wall_b(): # padded pink block, yellow lid, orange foot
    CAPT[0]=1300; STRIPE[0]=.72; G('#ff3f77',[B(0,1.12,0,3.24,.9,.44,.2)],'candy',.02,.09,ratio=.3,col2='#ff7fa6'); G('#ffc41c',[B(0,2.12,0,3.32,.24,.53,.17)],'dash',.02,.08,ratio=.3); G('#ff8a1c',[B(0,.15,0,3.34,.17,.52,.08)],'plastic',.02,.08,ratio=.3); [bolt(x,.17,k*.53,.075) for x in wall(7) for k in(-1,1)]
    for k in(-1,1):
        for x,c in((-1.65,'#ffffff'),(1.65,'#ffffff')): star(x,1.15,k*.44,.5,'plastic',c,.05,None,8,.76); ball(x,1.15,k*.48,.18,'plastic','#ff3f77',sz=.25,seg=10)
def w_wall_b1(): # candy block with snow running over it
    CAPT[0]=1700; STRIPE[0]=.95; G('#ffffff',[B(0,1.05,0,3.24,.95,.46,.12)],'candy',.02,.09,ratio=.3,col2='#ff5f95'); G('#1fb5ad',[B(0,.14,0,3.34,.15,.54,.07)],'plastic',.02,.08,ratio=.3); snow(0,2.08,0,3.32,.54,5); pine(-2.3,2.15,0,1.0); pine(1.7,2.15,0,.8)
def w_wall_b2(): # orange rail with yellow caps and a vine, blue panel below
    CAPT[0]=1900; G('#1e8fee',[B(0,.95,0,3.2,.82,.22,.06)],'plastic',.02,.09,ratio=.25); G('#0f6fcb',[B(0,.2,0,3.3,.2,.36,.07)],'plastic',.02,.09,ratio=.25)
    [cone((x,.38,k*.24),(x,1.0,k*.24),.42,'plastic','#6fd0ff',3) for x in wall(9) for k in(-1,1)]; [bolt(x,1.55,k*.23,.06,'#ffe04a') for x in wall(8) for k in(-1,1)]
    G('#ff7a14',[B(0,1.86,0,3.24,.16,.3,.1)],'plastic',.02,.08,ratio=.3)
    for x in(-3.1,-1.03,1.03,3.1): G('#ff7a14',[B(x,1.1,0,.22,1.1,.36,.08)],'plastic',.02,.08,ratio=.3); G('#ffd21c',[B(x,2.28,0,.3,.17,.42,.13),E(x,2.5,0,.17,.12,.17)],'plastic',.05,.07,ratio=.3)
    q=[(-3.2+.16*i,1.9+.24*math.sin(i*.8),.36*math.cos(i*.8)) for i in range(41)]; G('#7fd21c',chain(q,[.06]*41),'plastic',.01,.045,ratio=.3); [ball(q[i][0],q[i][1]+.1,q[i][2]*1.15,.12,'plastic',['#9be82a','#5fc21a'][i%2],sy=.5,seg=5) for i in range(2,40,4)]
def w_blk0(): # border: tall pink and yellow block
    CAPT[0]=500; STRIPE[0]=.45; G('#ff4a7d',[B(0,1.8,0,2.0,1.8,2.0,.22)],'candy',.02,.2,ratio=.25,col2='#ff86ab'); G('#ffc41c',[B(0,3.72,0,2.08,.3,2.08,.22)],'dash',.02,.16,ratio=.25)
def w_blk1(): # border: blue block with a crown of white studs
    CAPT[0]=600; STRIPE[0]=.45; G('#1e8fee',[B(0,1.8,0,2.0,1.8,2.0,.22)],'candy',.02,.2,ratio=.25,col2='#45aef8'); G('#ff8a1c',[B(0,3.72,0,2.08,.28,2.08,.2)],'plastic',.02,.16,ratio=.25); [bolt(a*1.65,4.02,b*1.65,.2,'#ffe04a') for a in(-1,0,1) for b in(-1,0,1) if a or b]
def w_blk2(): # border: candy block in snow
    CAPT[0]=900; STRIPE[0]=.55; G('#ffffff',[B(0,1.75,0,1.95,1.75,1.95,.2)],'candy',.02,.2,ratio=.25,col2='#ff6f9f'); snow(0,3.6,0,2.05,2.05,8); pine(-.7,3.7,.4,1.7); pine(.8,3.7,-.6,1.2)
def w_spin_b(): # striped arm that never stops turning
    CAPT[0]=2200; STRIPE[0]=.8; lathe([(0,0),(1.1,0),(1.15,.2),(.7,.6),(.5,1.5),(0,1.5)],'plastic','#ff8a1c',seg=22); tor(.35,1.02,.2,'#ffd21c',seg=20,m=8); bone('spin0',(0,1.9,0)); lathe([(0,1.5),(.62,1.55),(.66,1.9),(.6,2.2),(0,2.3)],'plastic','#ffd21c',seg=18); G('#ffffff',[C(-3.4,1.9,0,3.4,1.9,0,.36)],'candy',.02,.1,ratio=.3,col2='#ff3f77'); [ball(k*3.5,1.9,0,.52,'plastic','#7a4dff',seg=12) for k in(-1,1)]; star(0,2.3,0,.4,'plastic','#ffffff',.1,(1.571,0,0)); bone()
def w_arch_b(): # inflatable gate over a lane
    CAPT[0]=2600; STRIPE[0]=.6; q=[(math.cos(math.pi*i/14)*4.6,.2+math.sin(math.pi*i/14)**.7*5.0,0) for i in range(15)]; G('#ff4a7d',chain(q,[.5]*15),'candy',.02,.14,ratio=.3,col2='#ffffff'); [G('#1fb5ad',[B(k*4.6,.3,0,.85,.32,.85,.12)],'plastic',.02,.1,ratio=.3) for k in(-1,1)]; G('#1f7fe8',[B(0,5.15,0,1.75,.52,.42,.2)],'plastic',.02,.09,ratio=.3)
    for k in(-1,1): [star(x,5.15,k*.42,.36 if x else .48,'plastic','#ffd21c',.06) for x in(-1.05,0,1.05)]
# --- red side: endless yellow office rooms, with an arcade left on in the dark ---
YW,YD='#d3d270','#b9bb68'
def w_dead1(): # tower of old TVs that never turn off
    CAPT[0]=1500; S=[('#22e6ff',':)'),('#ff3fa8','x'),('#b7ff2a','o'),('#ffb01f',':)')]; y=0
    for i,(c,f) in enumerate(S):
        s=1-.13*i; h=.52*s; r=[.25,-.4,.5,-.15][i]; G(['#4a4238','#5c5444','#3a3440','#6a604a'][i],[B(0,y+h,0,.72*s,h,.58*s,.08,(0,r,0))],'plastic',.02,.09,ratio=.25); R=rotm((0,r,0)); at=lambda u,v,d: tuple(np.array([0,y+h,0])+R@np.array([u*s,v*s,d*s])); X=at(-.08,0,.58); G(c,[B(*X,.5*s,.38*s,.03,.07,(0,r,0))],'glow',.01,.06,ratio=.3)
        [ball(*at(-.08+k*.18,.1,.63),.07*s,'eye','#0c0a12',sy=1.5,seg=6) for k in(-1,1)]; mouth([at(-.28,-.08,.62),at(-.08,-.2,.63),at(.12,-.08,.62)],.035,'#0c0a12'); [ball(*at(.57,.15-.25*k,.59),.055*s,'steel','#a09880',seg=6) for k in(0,1)]; y+=2*h
    [G('#22202a',[C(0,y-.05,0,k*.42,y+.55,.05,.025)],'steel',.01,.03,ratio=.5) for k in(-1,1)]
def w_drock0(): # filing cabinet and boxes
    CAPT[0]=700; G('#7d8478',[B(0,.75,0,.5,.75,.55,.04)],'steel',.01,.08,ratio=.25,col2='#4c5248'); [G('#939a8c',[B(0,.3+.45*i,.56+(.16 if i==1 else 0),.43,.19,.03+(.14 if i==1 else 0),.02)],'steel',.01,.05,ratio=.3) for i in range(3)]; [G('#2a2a2a',[B(0,.3+.45*i,.62+(.26 if i==1 else 0),.12,.03,.03,.01)],'plastic',.01,.03,ratio=.4) for i in range(3)]; G('#b98a52',[B(1.0,.35,.2,.42,.35,.38,.02,(0,.4,0)),B(.95,.85,.15,.28,.2,.28,.02,(0,-.3,0))],'paper',.01,.06,ratio=.25)
def w_drock1(): # one lonely TV
    CAPT[0]=700; G('#4a4238',[B(0,.55,0,.75,.55,.6,.09)],'plastic',.02,.08,ratio=.25); G('#a04bff',[B(-.1,.58,.6,.5,.4,.03,.08)],'glow',.01,.06,ratio=.3); [ball(-.1+k*.2,.66,.64,.08,'eye','#0c0a12',sy=1.4,seg=6) for k in(-1,1)]; mouth([(-.35,.42,.64),(-.1,.32,.65),(.15,.42,.64)],.04,'#0c0a12'); G('#b98a52',[B(.95,.3,.35,.36,.3,.34,.02,(0,.5,0))],'paper',.01,.06,ratio=.25)
def w_dbush(): CAPT[0]=2400; bushy(5,['#8f7d33','#a8954a','#6f6126','#c4b264'],None,['#ff3fa8','#22e6ff','#fff3a0','#fff3a0']) # carpet that kept growing
def w_grave(): # wet floor sign, or an office chair turned away from you
    CAPT[0]=700; [G('#f2c21e',[B(0,.5,k*.2,.32,.55,.06,.03,(k*-.32,0,0))],'plastic',.01,.05,ratio=.3) for k in(-1,1)]; [ (cone((0,.45,k*.29),(0,.82,k*.2),.17,'plastic','#2a2320',3), ball(0,.3,k*.35,.05,'plastic','#2a2320',seg=6)) for k in(-1,1)]
def w_lamp_r(): # ceiling light on a stand, still buzzing
    CAPT[0]=700; lathe([(0,0),(.4,0),(.38,.07),(.05,.12),(.05,2.35),(0,2.35)],'steel','#8a8468',seg=10); G('#d9d4b4',[B(0,2.5,.12,.72,.09,.42,.03,(.55,0,0))],'plastic',.01,.05,ratio=.3); G('#fffbe0',[B(0,2.42,.17,.62,.05,.33,.02,(.55,0,0))],'glow',.01,.05,ratio=.3); G('#2a2620',chain([(0,2.45,-.1),(.1,1.6,-.3),(.05,.6,-.2),(.3,.05,-.5)],[.025]*4),'rubber',.01,.03,ratio=.4)
def w_chair(): # office chair
    CAPT[0]=900; [G('#2a2a2c',[C(0,.22,0,math.sin(i*1.257)*.42,.12,math.cos(i*1.257)*.42,.045)],'plastic',.01,.035,ratio=.35) for i in range(5)]; [ball(math.sin(i*1.257)*.42,.06,math.cos(i*1.257)*.42,.06,'plastic','#17171a',seg=6) for i in range(5)]; cone((0,.2,0),(0,.62,0),.07,'steel','#8a8a88',6); G('#7a3a34',[B(0,.62,0,.36,.08,.36,.07),B(0,1.12,-.34,.33,.36,.07,.07,(-.12,0,0))],'cloth',.02,.05,ratio=.3); G('#2a2a2c',[C(0,.6,-.2,0,.9,-.4,.04)],'plastic',.01,.035,ratio=.35)
def w_arcade(): # arcade machine nobody switched off
    CAPT[0]=1100; G('#3a1f6a',[B(0,.55,0,.55,.55,.5,.04),B(0,1.6,-.12,.55,.62,.38,.04),B(0,2.2,.02,.57,.2,.5,.04)],'plastic',.02,.06,ratio=.3); G('#22e6ff',[B(0,1.55,.27,.42,.36,.03,.02,(-.18,0,0))],'glow',.01,.05,ratio=.3); G('#ff3fa8',[B(0,2.2,.53,.48,.13,.02,.02)],'glow',.01,.04,ratio=.3); G('#1a1426',[B(0,1.08,.42,.53,.06,.24,.03,(.2,0,0))],'plastic',.01,.05,ratio=.3); [ball(-.3+.15*i,1.16,.46,.05,'glow',['#ff3a3a','#ffe04a','#7be84a','#ffffff'][i],seg=6) for i in range(4)]
    [G('#ffb01f',[B(k*.565,1.2,-.05,.012,.9,.05,.005,(.12,0,0))],'glow',.01,.04,ratio=.4) for k in(-1,1)]; [ball(k*.15,1.66,.33,.07,'eye','#0c0a12',sy=1.4,sz=.4,seg=6) for k in(-1,1)]; mouth([(-.2,1.45,.31),(0,1.36,.31),(.2,1.45,.31)],.03,'#0c0a12')
def spin3(y,c,s,sh): # what hangs over a tower and shoots
    bone('spin0',(0,y,0)); star(0,y,0,.62*s,'glow',c,.2*s) if sh=='star' else lathe([(0,-.75*s),(.42*s,-.1*s),(.36*s,.22*s),(0,.85*s)],'glow',c,at=(0,y,0),seg=4); [ (star(math.sin(i*2.094)*.85*s,y+.1*(i-1),math.cos(i*2.094)*.85*s,.22*s,'glow','#ffffff',.08*s) if sh=='star' else ball(math.sin(i*2.094)*.8*s,y+.1*(i-1),math.cos(i*2.094)*.8*s,.13*s,'glow',['#22e6ff','#b7ff2a','#ffb01f'][i],seg=6)) for i in range(3)]; bone()
def w_tower_b(): # bouncy guardian: rings, a cube head, foam gloves
    CAPT[0]=6500; lathe([(0,0),(1.75,0),(1.85,.15),(1.75,.42),(0,.42)],'plastic','#ffffff',seg=28); [ball(math.sin(i*.785)*1.62,.42,math.cos(i*.785)*1.62,.2,'plastic',CANDY[i%6],seg=10) for i in range(8)]
    for i,(R,r,c) in enumerate(((1.05,.5,'#4fc8ff'),(.92,.46,'#ffd23f'),(.8,.42,'#ff6fae'))): tor(.85+.74*i,R,r,c,seg=30,m=12); lathe([(0,.45+.74*i),(R,.6+.74*i),(R,1.15+.74*i),(0,1.25+.74*i)],'plastic',c,seg=20)
    G('#4fc8ff',[B(0,3.55,0,1.05,.88,.95,.34)],'plastic',.05,.08,ratio=.3,col2='#2a9ae8'); bigeyes(0,3.72,.9,.33,(0,-.05)); G('#5a1a2c',[E(0,3.1,.93,.36,.2,.1)],'mouth',.02,.04); G('#ff7a9a',[E(0,2.99,1.0,.2,.09,.06)],'plastic',.02,.035); [ball(k*.78,3.3,.88,.15,'plastic','#ff9fd0',sz=.4,sy=.7,seg=10) for k in(-1,1)]
    lathe([(.7,4.35),(.78,4.42),(.76,4.6),(.66,4.6)],'gold','#ffc93a',seg=24); [cone((math.sin(i*1.257)*.7,4.52,math.cos(i*1.257)*.7),(math.sin(i*1.257)*.86,4.98,math.cos(i*1.257)*.86),.2,'gold','#ffc93a',6) for i in range(5)]
    for k in(-1,1): G('#ffffff',[C(k*1.05,2.9,.1,k*1.55,2.45,.35,.17),E(k*1.72,2.42,.62,.38,.38,.36),C(k*1.72,2.7,.62,k*1.66,3.0,.6,.13),*[C(k*1.72+(i-1)*.2,2.6,.85,k*1.72+(i-1)*.22,2.35,1.02,.14) for i in range(3)]],'plastic',.08,.06,ratio=.25,col2='#d8e4ff')
    spin3(5.45,'#ffe14a',1.0,'star')
def w_tower_r(): # pillar of the back rooms with a screen for a face
    CAPT[0]=6500; lathe([(0,0),(1.8,0),(1.8,.2),(1.55,.32),(1.5,.5),(0,.5)],'stone','#4a4152',seg=8,col2='#221c2a'); lathe([(1.58,.3),(1.66,.34),(1.6,.42)],'glow','#ff3fa8',seg=8)
    G(YW,[B(0,1.85,0,.92,1.4,.92,.03)],'wallpaper',.01,.08,ratio=.1,col2=YD); G('#5a4428',[B(0,.62,0,1.0,.18,1.0,.03),B(0,3.1,0,1.06,.14,1.06,.04)],'wood',.01,.07,ratio=.2,col2='#33240f'); [ (G('#cfcabb',[B(a*.98,1.9,b*.98,.09,1.05,.09,.03)],'steel',.01,.06,ratio=.3), cone((a*1.08,.95,b*1.08),(a*1.08,2.95,b*1.08),.075,'glow','#fff3b0',6)) for a in(-1,1) for b in(-1,1)]
    G('#07060c',[B(0,1.75,.93,.42,.62,.03,.02)],'eye',.01,.05,ratio=.25); [ball(k*.15,2.0,.97,.075,'glow','#ffffff',sz=.3,seg=8) for k in(-1,1)]
    G('#2c2634',[B(0,3.95,.05,1.22,.78,.85,.16),B(0,3.95,-.85,.8,.5,.3,.12)],'plastic',.08,.08,ratio=.25,col2='#18141f'); G('#170d20',[B(0,3.98,.88,1.02,.6,.05,.14)],'eye',.02,.05,ratio=.25)
    [G('#ff3fa8',[C(k*.62,4.35,.95,k*.28,4.2,.96,.06),C(k*.62,4.02,.95,k*.28,4.18,.96,.06)],'glow',.01,.035,ratio=.4) for k in(-1,1)]; [G('#ff3fa8',[B((i-3)*.22,3.68+.05*abs(i-3)*.5,.95,.085,.13-.01*abs(i-3),.03,.02)],'glow',.01,.03,ratio=.35) for i in range(7)]
    [G('#6a6474',[C(k*.4,4.7,-.1,k*1.0,5.6,-.3,.05,.03)],'steel',.01,.045,ratio=.4) for k in(-1,1)]; [ball(k*1.0,5.62,-.3,.12,'glow','#22e6ff',seg=8) for k in(-1,1)]
    for k in(-1,1): G('#d8d4c8',[B(k*1.62,3.6,.2,.2,.18,.4,.05,(.25,k*.4,0)),C(k*1.1,3.7,0,k*1.6,3.62,.1,.07)],'plastic',.02,.05,ratio=.3); ball(k*1.78,3.5,.6,.13,'glow','#ff2a3a',seg=8)
    [G(c,chain([(math.sin(t)*1.0,3.0,math.cos(t)*.98),(math.sin(t)*1.35,1.7,math.cos(t)*1.35),(math.sin(t+.3)*1.55,.5,math.cos(t+.3)*1.55)],[.055,.055,.055]),'rubber',.02,.05,ratio=.35) for t,c in((.8,'#ff3fa8'),(2.2,'#22e6ff'),(3.9,'#b7ff2a'),(5.4,'#ffb01f'))]
    spin3(5.5,'#ff3fa8',.95,'gem')
# --- the two AI data centres ---
def rack(t,r,body,led,trim,h=1.05): # server cabinet with rows of lights, facing out
    R=rotm((0,t,0)); at=lambda u,v,d: tuple(R@np.array([u,v,r+d])); G(body,[B(*at(0,1.0+h,0),.62,h,.42,.07,(0,t,0))],'plastic',.01,.09,ratio=.2); G(trim,[B(*at(0,1.0+2*h,0),.68,.07,.48,.04,(0,t,0))],'plastic',.01,.07,ratio=.25)
    for i in range(6): y=1.25+i*(2*h-.35)/6; G('#0f1220',[B(*at(0,y,.42),.52,.12,.02,.02,(0,t,0))],'eye',.01,.06,ratio=.2); [G(led[(i*2+j)%len(led)],[B(*at(-.38+.19*j,y,.445),.055 if j<3 else .11,.045,.012,.01,(0,t,0))],'glow',.005,.03,ratio=.4) for j in((0,1,2,4) if i%2 else (0,1,3))]
def core(red):
    CAPT[0]=13000; A,Bt,T_,L=(('#f4f8ff','#cfe0ff','#4fc8ff',['#38e0ff','#7dffb0','#ffffff','#ffd84a']) if not red else ('#c42a30','#7a1620','#ffc23a',['#ffcf4a','#ff4a3a','#ffffff','#ff8a2a'])); seg=32 if not red else 8
    lathe([(0,0),(3.9,0),(3.95,.12),(3.8,.34),(3.45,.4),(3.45,.72),(3.1,.95),(0,.95)],'plastic',A if not red else '#2a2030',seg=seg,col2=Bt); lathe([(3.5,.44),(3.58,.54),(3.5,.64)],'glow',L[0],seg=seg)
    for i in range(8):
        t=i*.785+.39; rack(t,2.45,'#ffffff' if not red else '#3a2430',L,['#4fc8ff','#ff9fd0','#ffd23f','#8fe89a'][i%4] if not red else '#ffc23a'); R=rotm((0,t+.39,0)); c=L[0] if not red else L[1]
        G(['#7fd8ff','#ff9fd0'][i%2] if not red else '#ff5a3a',chain([tuple(R@np.array([0,1.0,3.05])),tuple(R@np.array([0,1.9,2.6])),tuple(R@np.array([0,3.2,1.7])),tuple(R@np.array([0,3.5,1.1]))],[.1]*4),'glow' if i%2==0 else 'plastic',.02,.06,ratio=.3)
    lathe([(1.45,.95),(1.5,3.2),(1.25,3.5),(1.1,3.75),(0,3.75)],'plastic',A,seg=seg,col2=Bt); [lathe([(1.5-.01*k,y-.05),(1.56,y),(1.5,y+.05)],'glow',L[k%2],seg=seg) for k,y in enumerate((3.15,3.42))]
    for i in range(4): # cooling fans, corner posts
        t=i*1.571; q=lambda r,y,o=0.: (math.sin(t+o)*r,y,math.cos(t+o)*r)
        if red: G('#8a1a22',[C(*q(3.35,.7),*q(3.35,3.5),.17)],'plastic',.02,.07,ratio=.3); lathe([(.16,3.3),(.42,3.42),(.5,3.75),(.42,4.08),(.16,4.2)],'glow','#ff6a2a',at=(q(3.35,0)[0],0,q(3.35,0)[2]),seg=12); [lathe([(.0,y-.05),(.24,y-.05),(.24,y+.05),(0,y+.05)],'gold','#ffc23a',at=(q(3.35,0)[0],0,q(3.35,0)[2]),seg=12) for y in(3.32,4.2)]
        else: G('#ffffff',[C(*q(3.35,.7),*q(3.35,3.3),.2)],'plastic',.02,.07,ratio=.3); ball(*q(3.35,3.75),.46,'glow',['#ff9fd0','#ffe27a','#8fe89a','#8fdcff'][i],seg=16); lathe([(.2,3.2),(.34,3.3),(.24,3.42)],'plastic','#ffffff',at=(q(3.35,0)[0],0,q(3.35,0)[2]),seg=12)
    bone('head',(0,4.7,0)) # the mascot on top
    if red:
        G('#e8343c',[B(0,4.85,0,1.0,.82,.82,.38)],'plastic',.05,.075,ratio=.3,col2='#a81a2a'); [G('#e8343c',[C(k*.62,5.45,0,k*.85,6.05,0,.32,.06)],'plastic',.05,.06,ratio=.3) for k in(-1,1)]; [G('#ffc23a',[C(k*.64,5.5,.14,k*.83,5.92,.1,.17,.04)],'plastic',.03,.05,ratio=.3) for k in(-1,1)]; e='#ffd84a'
        G('#ffc23a',[C(k*.98,4.75,.1,k*1.25,4.75,.1,.24) for k in(-1,1)],'gold',.02,.06,ratio=.3)
    else:
        G('#ffffff',[E(0,4.85,0,1.12,.9,.95)],'plastic',.05,.075,ratio=.3,col2='#cfe4ff'); G('#8fb4e8',[C(0,5.6,0,0,6.1,0,.05)],'steel',.01,.05,ratio=.4); star(0,6.25,0,.26,'glow','#ffe14a',.1); e='#5cf0ff'; [lathe([(0,-.14),(.36,-.12),(.4,0),(.36,.12),(0,.14)],'plastic','#ff9fd0',R=(0,0,1.571),at=(k*1.12,4.85,0),seg=18) for k in(-1,1)]; G('#ff9fd0',chain([(math.sin(a)*1.16,4.9+math.cos(a)*1.02,0) for a in[-1.5+.5*i for i in range(7)]],[.08]*7),'plastic',.02,.06,ratio=.3)
    G('#0e1224' if not red else '#1c0a14',[B(0,4.85,.72,.8,.52,.2,.26)] if red else [E(0,4.85,.32,.92,.62,.72)],'eye',.04,.06,ratio=.3)
    for k in(-1,1): z=.94 if red else 1.0; G(e,[E(k*.32,4.95,z,.16,.23,.05)],'glow',.01,.035,ratio=.4); red and G(e,[C(k*.12,5.17,z+.0,k*.55,5.3,z-.03,.045)],'glow',.01,.03,ratio=.4)
    G(e,chain([(-.2,4.62,.96),(-.07,4.54,.98),(.07,4.54,.98),(.2,4.62,.96)],[.035]*4),'glow',.01,.03,ratio=.4); bone()
    bone('spin0',(0,4.3,0)); lathe([(1.9,4.22),(2.02,4.22),(2.02,4.38),(1.9,4.38),(1.9,4.22)],'plastic' if not red else 'gold',T_,seg=40); [ (star(math.sin(i*1.047)*1.96,4.3,math.cos(i*1.047)*1.96,.24,'glow',L[i%4],.1,(0,i*1.047,0)) if not red else ball(math.sin(i*1.047)*1.96,4.3,math.cos(i*1.047)*1.96,.17,'glow',L[i%2],seg=8)) for i in range(6)]
    bone()
def w_core_b(): core(False)
def w_core_r(): core(True)
# --- lane creeps ---
def w_minion_b(): # a kid hypnotised by a phone
    CAPT[0]=2600; sk,sk2,h='#f2bd94','#dc9a72','#6a3a22'; G('#3f8cf0',[E(0,.62,0,.27,.3,.22),C(0,.42,0,0,.75,0,.24,.2)],'cloth',.05,.035,ratio=.3,col2='#2a63c4'); G('#ffd23f',[E(0,.6,.215,.12,.12,.03)],'plastic',.01,.025); G('#3f8cf0',[C(-.18,.86,-.1,.18,.86,-.1,.1)],'cloth',.03,.03,ratio=.4)
    bone('head',(0,.85,0)); G(sk,[E(0,1.2,0,.43,.4,.4),Mi(E(.42,1.17,-.02,.07,.1,.06)),Mi(E(.22,1.05,.24,.14,.12,.12))],'skin',.06,.035,ratio=.3,col2=sk2); bigeyes(0,1.22,.33,.165,(0,-.3)); [ball(k*.29,1.02,.33,.06,'skin','#ff8a8a',sz=.4,seg=8) for k in(-1,1)]; G('#7a2030',[E(0,1.0,.375,.07,.06,.04)],'mouth',.01,.022); G('#ffffff',[E(0,1.035,.4,.045,.018,.02)],'eye',.005,.015)
    G(h,[E(0,1.42,-.07,.42,.25,.39),E(0,1.24,-.2,.4,.33,.25),*[C(-.24+.16*i,1.52,.2,-.27+.17*i,1.41,.37,.085,.03) for i in range(4)]],'fur',.05,.035,ratio=.3,col2='#3c2014'); G('#ff5a6a',[C(0,1.62,-.05,.02,1.72,-.08,.06,.05)],'plastic',.01,.03); G('#e8f0ff',chain([(math.sin(a)*.47,1.2+math.cos(a)*.47,-.03) for a in[-1.45+.48*i for i in range(7)]],[.035]*7),'plastic',.01,.03,ratio=.5); [lathe([(0,-.06),(.13,-.05),(.14,.04),(0,.07)],'plastic','#2fd0ff',R=(0,0,-k*1.571),at=(k*.47,1.18,-.03),seg=12) for k in(-1,1)]
    for k in(-1,1): b='R' if k<0 else 'L'; bone('leg'+b,(k*.13,.4,0)); G('#e8edf8',[C(k*.13,.36,0,k*.14,.2,0,.12,.1)],'cloth',.02,.03,ratio=.35); G(['#ff5a6a','#ffd23f'][k>0],[E(k*.145,.08,.06,.11,.085,.17)],'plastic',.02,.03,ratio=.4)
    for k in(-1,1): b='R' if k<0 else 'L'; bone('arm'+b,(k*.26,.78,0)); G('#3f8cf0',[C(k*.26,.76,.0,k*.3,.62,.2,.085,.075)],'cloth',.02,.03,ratio=.4); G(sk,[C(k*.3,.62,.2,k*.16,.7,.42,.06,.055),E(k*.15,.72,.44,.075,.07,.07)],'skin',.03,.028,ratio=.4)
    bone('armR'); G('#ff6fae',[B(0,.8,.48,.15,.23,.03,.03,(-.55,0,0))],'plastic',.01,.03,ratio=.4); G('#7cf4ff',[B(0,.815,.452,.125,.19,.012,.015,(-.55,0,0))],'glow',.005,.022,ratio=.4); [ball(-.07,.92-.01*0,.55,.035,'eye','#20202a',seg=6)]; bone()
def w_minion_r(): # blank block dummy: nothing painted on it yet
    CAPT[0]=1700; c,d='#c9ccd2','#9aa0aa'; bx=lambda *a,**k: G(c,[B(*a,**k)],'plastic',.01,.04,ratio=.35,col2=d); bx(0,.82,0,.27,.27,.15,.035); G('#ff3f4a',[B(0,.99,0,.285,.045,.165,.02)],'cloth',.01,.035,ratio=.35); bone('head',(0,1.1,0)); bx(0,1.33,0,.22,.21,.2,.06); ball(0,1.1,0,.09,'steel','#8a8f98',seg=8); G('#ff3f4a',[B(0,1.55,0,.225,.03,.205,.02)],'glow',.01,.03,ratio=.35)
    for k in(-1,1): G('#8b919c',[C(k*.03,1.4-.05,.2,k*.13,1.35,.2,.012)],'plastic',.005,.014,ratio=.6)
    for k in(-1,1): b='R' if k<0 else 'L'; bone('leg'+b,(k*.14,.55,0)); bx(k*.14,.29,0,.125,.26,.14,.03); bone('arm'+b,(k*.39,1.0,0)); ball(k*.33,.98,0,.08,'steel','#8a8f98',seg=8); bx(k*.41,.84,.08,.11,.24,.125,.03,(-.35,0,0))
    bone('armR'); G('#7d828c',[B(-.41,.7,.38,.05,.05,.12,.02),B(-.41,.7,.5,.17,.055,.035,.02)],'plastic',.01,.03,ratio=.4); G('#ff4a5a',[B(-.41,.72,.95,.035,.11,.42,.03)],'glow',.01,.035,ratio=.35); bone()
def bot(red): # small floating AI: the helpful one, and the fast cheap one
    CAPT[0]=2100; a,b,g,e=('#ffffff','#cfe0ff','#8fd8ff','#4ff0ff') if not red else ('#d8323a','#8a1420','#ffc23a','#ffd84a'); bone('head',(0,.9,0))
    if red: G(a,[B(0,.98,0,.4,.34,.33,.14)],'plastic',.02,.04,ratio=.3,col2=b); [G(g,[C(k*.25,1.25,0,k*.35,1.55,0,.13,.03)],'plastic',.02,.035,ratio=.4) for k in(-1,1)]; G('#16080e',[B(0,.99,.3,.32,.23,.06,.1)],'eye',.01,.035,ratio=.35)
    else: G(a,[E(0,.98,0,.44,.37,.38)],'plastic',.02,.04,ratio=.3,col2=b); G('#0c1024',[E(0,.98,.13,.36,.26,.28)],'eye',.01,.035,ratio=.35); G('#9ab4dc',[C(0,1.32,0,0,1.52,0,.025)],'steel',.01,.025); star(0,1.62,0,.14,'glow','#ffe14a',.05); [lathe([(0,-.06),(.14,-.05),(.15,.04),(0,.06)],'plastic','#ff9fd0',R=(0,0,-k*1.571),at=(k*.45,.98,0),seg=12) for k in(-1,1)]
    for k in(-1,1): G(e,[E(k*.14,1.02,.385 if not red else .36,.065,.095,.03)],'glow',.005,.02,ratio=.5); red and G(e,[C(k*.05,1.13,.37,k*.23,1.19,.355,.02)],'glow',.005,.018,ratio=.5)
    G(e,chain([(-.09,.88,.39),(0,.84,.4),(.09,.88,.39)],[.02]*3) if not red else [C(-.08,.86,.37,.08,.86,.37,.02)],'glow',.005,.018,ratio=.5); bone()
    G(a,[E(0,.5,0,.2,.17,.17)],'plastic',.02,.035,ratio=.35,col2=b); lathe([(0,.36),(.1,.3),(.0,.12)],'glow',e if not red else '#ff7a2a',seg=8); star(0,.52,.17,.08,'glow',e,.03)
    for k in(-1,1): s='R' if k<0 else 'L'; bone('arm'+s,(k*.26,.6,0)); G(a,[E(k*.36,.52,.12,.09,.09,.09)],'plastic',.02,.03,ratio=.4,col2=b)
    bone('armR'); G(g,[C(-.38,.3,.18,-.38,.85,.2,.03)],'plastic',.01,.03,ratio=.4); (ball(-.38,1.0,.2,.14,'glow',e,seg=8) if red else G(e,[B(-.38,1.02,.2,.17,.12,.05,.05),C(-.3,.92,.2,-.24,.84,.2,.05,.01)],'glow',.02,.03,ratio=.4)); bone('spin0',(0,.62,0)); [ball(math.sin(i*2.094)*.62,.62,math.cos(i*2.094)*.62,.05,'glow',e,seg=6) for i in range(3)]; bone()
def w_caster_b(): bot(False)
def w_caster_r(): bot(True)
def w_siege_b(): # the phone that scrolls the kid
    CAPT[0]=3200; G('#ff6fae',[B(0,1.3,-.1,.52,.88,.13,.11)],'plastic',.02,.05,ratio=.3,col2='#d8408a'); G('#1a1030',[B(0,1.3,.025,.45,.79,.03,.07)],'eye',.01,.045,ratio=.3); [G(c,[B(0,.75+.27*i,.06,.38,.1,.012,.03)],'glow',.005,.03,ratio=.35) for i,c in enumerate(('#4fc8ff','#ffd23f'))]; bigeyes(0,1.72,.06,.19,(0,-.25)); G('#ff3a5a',[E(0,1.4,.06,.16,.09,.04)],'mouth',.01,.03); G('#ff9fc8',[E(0,1.36,.1,.09,.035,.02)],'plastic',.01,.02)
    [lathe([(0,.0),(.11,.0),(.11,.03),(0,.03)],'eye','#20202a',R=(-1.571,0,0),at=(-.3+.0*k,1.95-.24*k,-.24),seg=10) for k in(0,1)]
    for k in(-1,1): b='R' if k<0 else 'L'; bone('leg'+b,(k*.25,.45,-.1)); G('#ffffff',[C(k*.25,.45,-.1,k*.27,.15,-.1,.1)],'plastic',.02,.04,ratio=.35); G('#4fc8ff',[E(k*.27,.1,.02,.15,.11,.24)],'plastic',.02,.04,ratio=.35)
    bone('armL',(.5,1.25,0)); G('#ffffff',[*chain([(.5,1.25,0),(.72,1.05,.35),(.4,.95,.72)],[.085]*3),E(.3,.94,.82,.15,.13,.13)],'plastic',.04,.04,ratio=.35); bone('armR',(-.5,1.25,0)); G('#ffffff',[*chain([(-.5,1.25,0),(-.74,1.35,.4),(-.35,1.45,.72)],[.085]*3),E(-.28,1.44,.78,.12,.12,.12),C(-.24,1.44,.8,-.06,1.34,.88,.055)],'plastic',.04,.04,ratio=.35)
    bone('armL'); G('#ffd23f',[E(.08,1.0,.86,.15,.19,.13)],'cloth',.02,.03,ratio=.4); G('#f2bd94',[E(.08,1.32,.86,.2,.19,.18)],'skin',.02,.03,ratio=.35,col2='#dc9a72'); G('#e0852a',[E(.08,1.42,.82,.2,.13,.18)],'fur',.02,.03,ratio=.35); [ (ball(.08+k*.08,1.32,1.02,.075,'eye','#ffffff',sz=.5,seg=10), ball(.08+k*.08,1.32,1.055,.035,'eye','#120d18',seg=6), G('#3f8cf0',[C(.08+k*.07,.86,.88,.08+k*.1,.68,.95,.05)],'cloth',.01,.03,ratio=.4)) for k in(-1,1)]; bone()
    G('#4fc8ff',[C(0,2.2,-.3,0,2.45,.35,.17,.22)],'plastic',.02,.045,ratio=.3,cut=[(C(0,2.38,.15,0,2.52,.6,.14),.02)]); G('#ff3a5a',[E(-.07,2.5,.42,.09,.09,.05),E(.07,2.5,.42,.09,.09,.05),C(0,2.46,.42,0,2.34,.42,.09,.03)],'glow',.03,.03,ratio=.4)
def w_siege_r(): # the gamepad that plays the dummy
    CAPT[0]=3200; G('#2c2834',[E(0,1.45,0,.66,.36,.27),C(-.52,1.35,.0,-.72,.85,.18,.25,.16),C(.52,1.35,.0,.72,.85,.18,.25,.16)],'plastic',.14,.05,ratio=.28,col2='#17141d'); [G(c,[E(.42+.11*x,1.6+.11*y,.25,.055,.055,.04)],'glow',.005,.025,ratio=.45) for x,y,c in((1,0,'#ff3f4a'),(-1,0,'#22e6ff'),(0,1,'#b7ff2a'),(0,-1,'#ffb01f'))]; G('#8a8f98',[B(-.42,1.6,.25,.15,.045,.03,.01),B(-.42,1.6,.25,.045,.15,.03,.01)],'plastic',.005,.03,ratio=.4)
    for k in(-1,1): lathe([(0,0),(.17,0),(.17,.05),(.07,.08),(.07,.16),(0,.16)],'plastic','#17141d',R=(1.571,0,0),at=(k*.2,1.35,.22),seg=12); ball(k*.2,1.35,.42,.15,'eye','#ffffff',sz=.6,seg=12); ball(k*.18,1.32,.5,.07,'glow','#ff2a3a',seg=8)
    [G('#f4efe0',[B((i-2)*.09,1.12,.26,.035,.05,.02,.01)],'bone',.005,.02,ratio=.5) for i in range(5)]; [G('#ff3f4a',[C(k*.25,1.8,-.08,k*.5,1.78,-.08,.07)],'plastic',.01,.035,ratio=.4) for k in(-1,1)]
    for k in(-1,1): b='R' if k<0 else 'L'; bone('leg'+b,(k*.26,1.1,-.1)); G('#c9ccd2',[C(k*.26,1.1,-.1,k*.36,.6,-.12,.08),C(k*.36,.6,-.12,k*.3,.14,-.05,.08),B(k*.3,.08,.03,.13,.08,.22,.03)],'plastic',.03,.04,ratio=.35,col2='#9aa0aa')
    bone('armL',(0,1.2,.3)); c='#c9ccd2'; [G('#ffd84a',[C(x0,y0,z0,x1,y1,z1,.012)],'glow',.003,.018,ratio=.6) for x0,y0,z0,x1,y1,z1 in((-.65,.95,.3,-.26,.72,.85),(.65,.95,.3,.26,.72,.85),(0,1.15,.3,0,.98,.85))]; G(c,[B(0,.62,.85,.15,.15,.09,.02),B(0,.9,.85,.12,.11,.11,.03),B(-.23,.62,.88,.055,.14,.06,.02,(.0,0,-.5)),B(.23,.62,.88,.055,.14,.06,.02,(0,0,.5)),B(-.08,.33,.85,.06,.14,.07,.02),B(.08,.33,.88,.06,.14,.07,.02,(-.3,0,0))],'plastic',.01,.03,ratio=.35,col2='#9aa0aa'); bone()
    G('#ff3f4a',[C(0,1.75,-.25,0,2.25,.3,.15,.24)],'plastic',.02,.045,ratio=.3,cut=[(C(0,2.1,.15,0,2.4,.45,.16),.02)]); [ball(math.sin(i*2.1)*.09,2.24+.05*(i%2),.32+math.cos(i*2.1)*.07,.075,'glow',['#22e6ff','#b7ff2a','#ffb01f','#ff3fa8'][i],seg=6) for i in range(4)]
# --- creatures ---
def leafcards(blobs,cols,n,size,seed,droop=.35,fin='moss'): # clumps of leaf shapes
    r=rnd(seed); by={}
    for i in range(n):
        x,y,z,q=blobs[r.integers(len(blobs))]; d=r.normal(size=3); d[1]=abs(d[1])*.9-.15; d/=np.linalg.norm(d); p=np.array([x,y,z])+d*q*np.array([1,.8,1])*r.uniform(.86,1.04); s=size*r.uniform(.7,1.25); t=np.cross(d,[r.normal(),r.normal()+.4,r.normal()]); t/=np.linalg.norm(t)+1e-9; u=d*.55-np.array([0,droop,0])+t*.5; u/=np.linalg.norm(u); w=np.cross(u,d); w/=np.linalg.norm(w)+1e-9; nn=np.cross(w,u)
        V,F=by.setdefault(cols[int(np.clip((p[1]-min(b[1] for b in blobs))/3*len(cols)+r.uniform(-.6,.6),0,len(cols)-1))],([],[])); b=len(V); V+=[p-u*s*.1,p+u*s*.45+w*s*.34+nn*s*.08,p+u*s*1.05-nn*s*.12,p+u*s*.45-w*s*.34+nn*s*.08,p+u*s*.5+nn*s*.2]; F+=[[b,b+1,b+4],[b+1,b+2,b+4],[b+2,b+3,b+4],[b+3,b,b+4],[b,b+4,b+1],[b+1,b+4,b+2],[b+2,b+4,b+3],[b+3,b+4,b]][:4]
    for c,(V,F) in by.items(): put(np.array(V),np.array(F),fin,c)
def w_small(): # Rana: grumpy frog with a loaf-of-bread back
    CAPT[0]=3200; g='#7aa83a'; G(g,[E(0,.62,.05,.62,.5,.62),C(-.28,.72,.5,.28,.72,.5,.24),Mi(E(.28,1.08,.32,.19,.19,.18))],'skin',.12,.05,ratio=.25,col2='#4a7020',disp=bump(.012,14),paint=[(E(0,.45,.6,.5,.3,.3),'#e6dfa8',.3)]); [eye(k*.29,1.14,.4,.13,k*.25,0,'#e0a020',.8,.45) for k in(-1,1)]; [lid(k*.29,1.14,.4,.13,g,'skin',k*.25,0,.62,k*.25,col2='#4a7020') for k in(-1,1)]; mouth([(-.42,.72,.54),(0,.62,.74),(.42,.72,.54)],.03,'#2c3a10'); G('#c8843a',[E(0,.95,-.25,.5,.32,.5)],'peel',.05,.05,ratio=.3,col2='#8a4c1a',disp=lambda P: -.03*np.exp(-((np.mod(P[...,0]+.12,.24)-.12)/.03)**2))
    for k in(-1,1): G(g,T('leg',C(k*.5,.5,-.2,k*.72,.3,.15,.2,.12)),'skin',.05,.05,ratio=.3,col2='#4a7020'); bone('leg'+('R' if k<0 else 'L')); G(g,[C(k*.7,.08,.1,k*(.7+.14*i),.05,.42,.07,.05) for i in(-1,0,1)],'skin',.04,.045,ratio=.35); bone(); G(g,T('arm',C(k*.42,.5,.42,k*.5,.1,.62,.13,.08)),'skin',.05,.05,ratio=.3)
def golem(c,d,acc,horn): # buff camps: moss giant with a TV face (Hyperfocus) / horned aura golem (Double Aura)
    CAPT[0]=6000; G(c,[E(0,1.75,0,.85,.7,.6),E(0,1.1,0,.6,.45,.5),Mi(E(.85,2.05,0,.42,.38,.4))],'stone',.12,.07,ratio=.2,col2=d,disp=bump(.045,6)); bone('head',(0,2.2,.2))
    if not horn: G('#6a4a30',[B(0,2.6,.35,.55,.42,.32,.08)],'wood',.02,.06,ratio=.25,col2='#33200f'); G(acc,[B(0,2.6,.62,.42,.31,.08,.08)],'glow',.02,.05,ratio=.3); [ball(k*.17,2.64,.7,.075,'eye','#0a1624',sz=.5,sy=1.4,seg=8) for k in(-1,1)]; mouth([(-.14,2.45,.71),(0,2.42,.72),(.14,2.45,.71)],.025,'#0a1624'); [G('#c8ccd0',[C(0,3.0,.3,k*.3,3.5,.25,.025)],'steel',.01,.03,ratio=.4) for k in(-1,1)]
    else: G(c,[E(0,2.6,.32,.42,.4,.4)],'stone',.05,.06,ratio=.25,col2=d); [ball(k*.17,2.66,.66,.09,'glow',acc,sz=.5,seg=8) for k in(-1,1)]; G(d,[C(k*.06,2.77,.7,k*.32,2.88,.6,.05) for k in(-1,1)],'stone',.01,.04); [G('#e0cfa6',[C(i*.09,2.42,.68,i*.09,2.32,.69,.04)],'bone',.01,.035,ratio=.4) for i in(-2,-1,0,1,2)]; [G('#d8c8a4',chain([(k*.35,2.85,.3),(k*.8,3.1,.3),(k*.9,3.6,.45)],[.15,.11,.02]),'bone',.03,.05,ratio=.3,col2='#8a744c') for k in(-1,1)]
    bone(); lathe([(.0,.1),(.16,.08),(.2,0)],'glow',acc,R=(1.57,0,0),at=(0,1.75,.58),seg=8)
    for k in(-1,1): G(c,T('arm',C(k*.95,1.95,0,k*1.2,1.25,.15,.26,.24),E(k*1.24,.85,.25,.36,.38,.36)),'stone',.08,.065,ratio=.2,col2=d,disp=bump(.03,7)); G(c,T('leg',C(k*.38,.9,0,k*.42,.3,.05,.3,.28),E(k*.42,.18,.12,.34,.2,.42)),'stone',.08,.065,ratio=.2,col2=d,disp=bump(.03,7)); [G(acc,[E(k*(.6+.2*i),2.3-.08*i,.32,.05,.1,.04)],'glow',.01,.035,ratio=.4) for i in range(3)]
    leafcards([(-.8,2.35,-.1,.4),(.8,2.35,-.1,.4),(0,2.2,-.45,.5)],['#3f7a22','#6a9c30','#90b843'] if not horn else ['#6a1f1c','#a83a22','#d86a2a'],110,.3,4)
def w_hyper(): golem('#7d8a90','#3f4a52','#4ab8ff',False)
def w_double(): golem('#6e5450','#33211f','#ff6a2a',True)
def w_crab(): # Sigma Crab: shades, gold chain, chiselled claws
    CAPT[0]=12000; c,d='#d8482c','#7a1c12'; G(c,[E(0,1.25,0,1.7,.85,1.15),C(-.7,1.2,.85,.7,1.2,.85,.42)],'peel',.2,.07,ratio=.18,col2=d,disp=bump(.03,8),paint=[(E(0,.75,.9,1.2,.35,.7),'#f0b890',.3)]); [G(d,[E(math.sin(i*1.1)*1.0,1.9-.12*(i%2),math.cos(i*1.1)*.55-.2,.16,.1,.16)],'peel',.02,.06,ratio=.3) for i in range(6)]
    [cone((k*(1.2+.12*i),1.55-.22*i,.3-.35*i),(k*(1.85+.1*i),1.85-.25*i,.3-.45*i),.14,'bone','#f0dcb0',6) for i in range(3) for k in(-1,1)]; bone('head',(0,1.6,.6)); [G(c,[C(k*.35,1.7,.75,k*.42,2.3,.95,.12,.1)],'peel',.02,.05,ratio=.3,col2=d) for k in(-1,1)]; G('#0c0d10',[B(k*.42,2.38,1.05,.33,.22,.07,.06,(0,k*.15,0)) for k in(-1,1)]+[C(-.2,2.45,1.1,.2,2.45,1.1,.045)],'eye',.02,.04); G('#ffffff',[C(k*.42-.16,2.47,1.13+.0,k*.42-.02,2.33,1.135,.022) for k in(-1,1)],'eye',.01,.025); bone(); mouth([(-.4,1.22,1.24),(-.05,1.1,1.3),(.45,1.3,1.22)],.045,'#3a0c08'); grin(.02,1.13,1.29,.26,.05,6,.05); G('#e8b52a',chain([(math.sin(a)*.95,.85-.25*math.cos(a)+.12,.55+.75*math.cos(a)) for a in [i*.3-1.5 for i in range(11)]],[.07]*11),'gold',.02,.05,ratio=.35); G('#e8b52a',[E(0,.52,1.38,.24,.24,.06)],'gold',.02,.05,ratio=.35)
    for k in(-1,1):
        b='R' if k<0 else 'L'; G(c,T('arm',C(k*1.35,1.3,.55,k*2.1,1.5,1.0,.3,.26)),'peel',.06,.06,ratio=.22,col2=d); bone('arm'+b); G(c,[E(k*2.35,1.75,1.45,.55,.52,.62),C(k*2.15,1.95,1.75,k*1.95,2.1,2.5,.32,.06),C(k*2.6,1.65,1.75,k*2.35,1.65,2.5,.28,.06)],'peel',.08,.06,ratio=.2,col2=d,disp=bump(.02,8)); [cone((k*(2.12-.04*i),1.85,1.95+.15*i),(k*(2.2-.04*i),1.72,1.97+.15*i),.06,'bone','#f7e8c4',5) for i in range(3)]; bone()
        for i in range(3): z=.35-.5*i; bone('leg'+('R' if (k<0)^(i%2==1) else 'L')+('2' if i>1 else ''),(k*1.3,1.1,z)); G(c,chain([(k*1.3,1.1,z),(k*2.05,1.45,z-.1),(k*2.45,.05,z-.05)],[.22,.18,.05]),'peel',.04,.06,ratio=.22,col2=d); bone()
def w_titan(): # Gigachad Titan: marble giant, impossible jaw, gold laurel
    CAPT[0]=14000; c,d,g='#cfc9bd','#7f796e','#e8b52a'; bone('head',(0,4.1,.1)); G(c,[E(0,4.85,.02,.5,.55,.52),B(0,4.4,.2,.46,.3,.36,.12),B(0,4.2,.36,.3,.16,.26,.1),C(-.36,5.0,.42,.36,5.0,.42,.11),C(0,4.95,.5,0,4.68,.68,.07,.1),Mi(E(.33,4.66,.36,.14,.1,.14)),Mi(E(.5,4.72,0,.07,.15,.1)),C(0,4.1,0,0,3.7,-.05,.42,.5)],'stone',.09,.05,ratio=.22,col2=d,cut=[(E(k*.2,4.83,.52,.13,.07,.1),.03) for k in(-1,1)]+[(E(0,4.42,.6,.24,.018,.1),.01)]); [ball(k*.2,4.83,.45,.075,'glow','#ffd24a',seg=8) for k in(-1,1)]
    G('#8f8a80',[E(math.sin(a)*.42,5.25+.05*(i%2),math.cos(a)*.42-.06,.19,.17,.19) for i,a in enumerate([j*.63 for j in range(10)])]+[E(0,5.4,-.05,.42,.2,.42)],'stone',.05,.05,ratio=.2,col2='#4f4a42'); [cone((math.sin(a)*.57,5.12,math.cos(a)*.55),(math.sin(a+.22)*.7,5.35,math.cos(a+.22)*.66),.085,'gold',g,4) for a in [i*.4 for i in range(16)]]; bone()
    G(c,[C(0,2.0,0,0,3.4,.0,.62,.85),Mi(E(.45,3.3,.5,.52,.4,.3)),Mi(E(1.05,3.65,-.05,.5,.46,.46)),*[Mi(E(.2,2.75-.33*i,.62,.19,.15,.12)) for i in range(3)],Mi(E(.6,2.7,.2,.22,.5,.35))],'stone',.12,.07,ratio=.18,col2=d,disp=bump(.012,7))
    G('#a83226',[E(0,1.8,0,.7,.3,.58),B(0,1.1,.5,.34,.65,.07,.05,(-.08,0,0)),B(0,1.1,-.45,.45,.65,.07,.05,(.08,0,0))],'cloth',.08,.07,ratio=.2,col2='#5a1410'); lathe([(.68,1.92),(.76,1.96),(.76,2.1),(.68,2.14)],'gold',g,seg=28); lathe([(0,.1),(.2,.08),(.26,0)],'glow','#ffd24a',R=(1.57,0,0),at=(0,2.03,.66),seg=8)
    for k in(-1,1):
        b='R' if k<0 else 'L'; G(c,T('arm',C(k*1.25,3.5,0,k*1.65,2.6,.05,.38,.33),E(k*1.55,2.95,.2,.3,.36,.24),C(k*1.65,2.6,.05,k*1.7,1.7,.4,.34,.22)),'stone',.09,.065,ratio=.2,col2=d); hand(k*1.7,1.5,.5,2.3,c,'stone',(0,1,.4)); bone('arm'+b); lathe([(.27,-.2),(.36,-.18),(.34,.18),(.25,.2)],'gold',g,at=(k*1.69,1.95,.32),R=(-.4,0,0),seg=20); bone(); G(c,T('leg',C(k*.42,1.8,0,k*.55,.95,.08,.48,.34),C(k*.55,.95,.08,k*.6,.25,-.02,.33,.2)),'stone',.08,.065,ratio=.2,col2=d); foot(k*.62,0,.15,2.3,c,'stone',k*.2,-k,.4); bone('leg'+b); lathe([(.26,-.12),(.34,-.1),(.34,.1),(.26,.12)],'gold',g,at=(k*.59,.62,.02),seg=20); bone()
