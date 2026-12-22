"""Map models: trees, rocks, towers, the two Algorithm Cores, minions, camps and bosses. Ids start with w_.
Blue side: living marble, gold and turquoise crystal. Red side: obsidian, bone and ember."""
from parts import *
def rnd(s): return np.random.default_rng(s)
def bump(a,f): return lambda P: a*np.sin(P[...,0]*f+1.7*np.sin(P[...,2]*f*.6))*np.sin(P[...,1]*f*.8+.6)*np.sin(P[...,2]*f*1.1)
def lean(seed,a=.12): r=rnd(seed); return r.uniform(-a,a),r.uniform(-a,a)
# --- trees ---
def trunk(col,col2,h,r0,r1,seed,roots=6,moss=None):
    r=rnd(seed); a,b=lean(seed,.35); L=chain([(0,0,0),(a*.3,h*.4,b*.3),(a*.9,h*.75,b*.9),(a,h,b)],[r0,r0*.72,r1*1.15,r1]); 
    for i in range(roots): t=i*6.283/roots+r.uniform(-.3,.3); q=r.uniform(.75,1.25); L+=chain([(math.sin(t)*r0*.5,.5,math.cos(t)*r0*.5),(math.sin(t)*r0*1.5*q,.12,math.cos(t)*r0*1.5*q),(math.sin(t)*r0*2.5*q,-.12,math.cos(t)*r0*2.5*q)],[r0*.42,r0*.3,.05])
    G(col,L,'bark',.22,.075,ratio=.16,col2=col2,disp=lambda P: .05*np.sin(np.arctan2(P[...,0],P[...,2])*7+P[...,1]*1.6),paint=[(E(0,.2,.3,.9,.7,.5),moss,.5)] if moss else ()); return a,b
def leafcards(blobs,cols,n,size,seed,droop=.35,fin='moss'): # clumps of real leaf shapes over the canopy, so the silhouette reads as foliage
    r=rnd(seed); by={}
    for i in range(n):
        x,y,z,q=blobs[r.integers(len(blobs))]; d=r.normal(size=3); d[1]=abs(d[1])*.9-.15; d/=np.linalg.norm(d); p=np.array([x,y,z])+d*q*np.array([1,.8,1])*r.uniform(.86,1.04); s=size*r.uniform(.7,1.25); t=np.cross(d,[r.normal(),r.normal()+.4,r.normal()]); t/=np.linalg.norm(t)+1e-9; u=d*.55-np.array([0,droop,0])+t*.5; u/=np.linalg.norm(u); w=np.cross(u,d); w/=np.linalg.norm(w)+1e-9; nn=np.cross(w,u)
        V,F=by.setdefault(cols[int(np.clip((p[1]-min(b[1] for b in blobs))/3*len(cols)+r.uniform(-.6,.6),0,len(cols)-1))],([],[])); b=len(V); V+=[p-u*s*.1,p+u*s*.45+w*s*.34+nn*s*.08,p+u*s*1.05-nn*s*.12,p+u*s*.45-w*s*.34+nn*s*.08,p+u*s*.5+nn*s*.2]; F+=[[b,b+1,b+4],[b+1,b+2,b+4],[b+2,b+3,b+4],[b+3,b,b+4],[b,b+4,b+1],[b+1,b+4,b+2],[b+2,b+4,b+3],[b+3,b+4,b]][:4]
    for c,(V,F) in by.items(): put(np.array(V),np.array(F),fin,c)
def tree(seed,cols,h=2.4,R=1.35,n=7,tr=('#6a4a30','#33200f')):
    a,b=trunk(*tr,h,.36,.2,seed,moss='#5a7a2a'); r=rnd(seed+1); bl=[(a,h+.95,b,R*.95)]
    for i in range(n): t=i*6.283/n+r.uniform(-.3,.3); d=R*r.uniform(.62,.95); bl.append((a+math.sin(t)*d,h+r.uniform(.15,.8),b+math.cos(t)*d,R*r.uniform(.5,.72)))
    bl.append((a,h+1.75,b,R*.62)); G(cols[1],[E(x,y,z,q*.93,q*.74,q*.93) for x,y,z,q in bl],'moss',.18,.13,ratio=.14,col2=cols[0],disp=bump(.1,4.5)); [G(tr[0],[C(a,h-.4,b,x,y-.1,z,.12,.06)],'bark',.02,.06,ratio=.2,col2=tr[1]) for x,y,z,q in bl[1:5]]
    leafcards(bl,cols[1:],520,.42,seed+2)
def w_tree0(): CAPT[0]=3600; tree(1,['#1f4a1a','#3a7a22','#5a9c2c','#86bc3a','#aad24c'])
def w_tree1(): CAPT[0]=3600; tree(5,['#1a4a34','#2a7a4a','#3f9a55','#66b866','#92d07a'],2.9,1.2,6)
def w_tree2(): CAPT[0]=3600; tree(9,['#7a2a4a','#c85a80','#e884a4','#f7b0c4','#ffd6df'],2.3,1.3,7,('#5a4238','#2c1c18'))
def dead(seed,glow='#ff6a22',leaf=None):
    r=rnd(seed); c,d='#4c3f42','#1f181c'; a,b=trunk(c,d,2.3,.4,.22,seed,7); 
    for i in range(7):
        t=i*.9+r.uniform(-.3,.3); y=1.5+.18*i; q=r.uniform(.7,1.15); p0=np.array([a*.8,y,b*.8]); p1=p0+np.array([math.sin(t)*.75*q,.5,math.cos(t)*.75*q]); p2=p1+np.array([math.sin(t+.5)*.7*q,.65,math.cos(t+.5)*.7*q]); p3=p2+np.array([math.sin(t-.2)*.45,.25,math.cos(t-.2)*.45]); p4=p1+np.array([math.sin(t-.9)*.6,.3,math.cos(t-.9)*.6]); G(c,[*chain([tuple(p0),tuple(p1),tuple(p2),tuple(p3)],[.17,.12,.07,.015]),*chain([tuple(p1),tuple(p4)],[.08,.015])],'bark',.06,.05,ratio=.2,col2=d)
        if leaf: leafcards([(*p2,.42),(*p3,.34)],leaf,44,.36,seed+i,.6)
    for i in range(5): t=i*1.26; G(glow,[E(math.sin(t)*.3,.55+.28*i,math.cos(t)*.3,.045,.16,.045)],'glow',.01,.03,ratio=.4)
def w_dead0(): CAPT[0]=3200; dead(3,'#ff6a22')
def w_dead1(): CAPT[0]=3200; dead(7,'#ff4a1a',['#5a1a1c','#8a2420','#b83a22','#e0602a'])
def rock(seed,cols,n=5,crystal=None,s=1):
    r=rnd(seed); P=[]
    for i in range(n): t=i*2.4; d=.0 if i==0 else r.uniform(.45,.85); q=(1 if i==0 else r.uniform(.4,.65))*s; P.append(B(math.sin(t)*d,q*.55,math.cos(t)*d,q*.62,q*.8,q*.55,.12,(r.uniform(-.35,.35),r.uniform(0,3),r.uniform(-.35,.35))))
    G(cols[0],P,'stone',.12,.075,ratio=.16,col2=cols[1],disp=bump(.05,5),paint=[(E(0,1.15*s,0,.8,.35,.8),cols[2],.5)] if cols[2] else ())
    if crystal: [cone((math.sin(i*2.2)*.6,.1,math.cos(i*2.2)*.6),(math.sin(i*2.2)*(.9+.1*(i%2)),r.uniform(.9,1.7),math.cos(i*2.2)*.9),.17,'glow',crystal,5) for i in range(5)]
def w_rock0(): CAPT[0]=900; rock(2,['#9a9484','#5e584c','#6f9a34'])
def w_rock1(): CAPT[0]=900; rock(4,['#8f8a80','#56524a','#5a8a30'],6)
def w_drock0(): CAPT[0]=900; rock(6,['#4d434a','#241d22',None],5,'#ff5a1e')
def w_drock1(): CAPT[0]=900; rock(8,['#5a4a48','#2a2022',None],6)
def bushy(seed,cols,glow=None):
    r=rnd(seed); by={}
    for i in range(190):
        a=r.uniform(0,6.283); d=math.sqrt(r.random())*.95; x,z=math.sin(a)*d,math.cos(a)*d; h=r.uniform(.95,1.65)*(1.1-.3*d); t=a+r.uniform(-.7,.7); o=.3+.45*d; w=.085; V,F=by.setdefault(cols[r.integers(len(cols))],([],[])); b=len(V); sx,sz=math.cos(t)*w,-math.sin(t)*w
        for k in range(4): q=k/3; X=x+math.sin(t)*o*q**2; Z=z+math.cos(t)*o*q**2; ww=(1-q)**.7*(1.2 if k==1 else 1); V+=[[X-sx*ww,h*q*(1-.18*q*q),Z-sz*ww],[X+sx*ww,h*q*(1-.18*q*q),Z+sz*ww]]
        for k in range(3): c=b+k*2; F+=[[c,c+1,c+3],[c,c+3,c+2]]
    for c,(V,F) in by.items(): put(np.array(V),np.array(F),'moss',c)
    if glow: [ball(math.sin(i*2.4)*.6,.8+.12*(i%4),math.cos(i*2.4)*.6,.07,'glow',glow,seg=6) for i in range(8)]
def w_bush(): CAPT[0]=2400; bushy(3,['#3f7a1c','#5a9a26','#7ab834','#9acb48','#2f6418'],'#fff0a0')
def w_dbush(): CAPT[0]=2400; bushy(5,['#5a2430','#7a2e34','#a0402e','#c25a30','#3f1a28'],'#ff7a2a')
# --- buildings ---
def face3(x,y,z,s,kind,glow): # carved brainrot faces on stone: tung = grin and stare, croc = snout
    st=('#d9d0ba','#8f8468') if glow!='#ff5a1e' else ('#574a50','#241c22')
    for k in(-1,1): G('#14181c',[E(x+k*.34*s,y+.18*s,z,.2*s,.24*s,.12*s)],'eye',.02,.045); ball(x+k*.34*s,y+.18*s,z+.075*s,.1*s,'glow',glow,sz=.5,seg=12); G(st[0],[C(x+k*.1*s,y+.42*s+(.0 if kind=='tung' else -.1*s),z+.1*s,x+k*.62*s,y+.5*s,z+.02*s,.075*s,.05*s)],'stone',.02,.045,col2=st[1])
    G(st[0],[C(x,y+.2*s,z+.05*s,x,y-.1*s,z+.2*s,.07*s,.1*s)],'stone',.03,.045,col2=st[1]); G('#14181c',[E(x,y-.36*s,z,.42*s,.15*s,.12*s)],'eye',.02,.045); [B_ for B_ in [G('#efe6cf',[B(x+(i-2)*.16*s,y-.31*s,z+.09*s,.065*s,.08*s,.05*s,.02)],'bone',.01,.04) for i in range(5)]]
def w_tower_b(): # stone Tung Tung Tung Sahur guardian in marble and gold, turquoise crystal held above
    CAPT[0]=9000; a,b,g,c='#d9d0ba','#94886c','#e0ab35','#3fe0e8'
    lathe([(0,.0),(1.75,.0),(1.75,.28),(1.6,.36),(1.6,.55),(1.35,.7),(1.28,.95),(0,.95)],'stone',a,seg=16,col2=b); lathe([(1.62,.38),(1.66,.42),(1.66,.5),(1.62,.54)],'gold',g,seg=32)
    G(a,[Y(0,.8,4.1,0,1.12,.86,.12),*[C(math.sin(i*1.047)*1.02,.9,math.cos(i*1.047)*1.02,math.sin(i*1.047)*.84,4.0,math.cos(i*1.047)*.84,.17,.13) for i in range(6)]],'stone',.08,.07,ratio=.18,col2=b,disp=bump(.018,6),paint=[(E(-.5,1.1,.8,.6,.6,.5),'#7f9a4a',.5)])
    for y,r in((1.35,1.2),(2.05,1.13),(3.75,.99)): lathe([(r-.04,y-.09),(r+.07,y-.07),(r+.07,y+.07),(r-.04,y+.09)],'gold',g,seg=32)
    face3(0,2.9,.86,1.15,'tung',c); lathe([(.86,4.0),(1.25,4.2),(1.32,4.42),(1.12,4.52),(.0,4.5)],'stone',a,seg=16,col2=b); lathe([(1.28,4.24),(1.38,4.3),(1.36,4.42),(1.3,4.44)],'gold',g,seg=32)
    for i in range(4): t=i*1.571+.785; q=lambda r,y: (math.sin(t)*r,y,math.cos(t)*r); G(g,chain([q(1.05,4.45),q(1.35,5.0),q(1.05,5.7),q(.7,5.95)],[.13,.12,.08,.02]),'gold',.04,.05,ratio=.25)
    for k in(-1,1): G(a,[C(k*1.0,3.55,.1,k*1.5,2.9,.3,.24,.2),C(k*1.5,2.9,.3,k*1.38,2.1,.7,.2,.17),E(k*1.38,1.95,.75,.25,.25,.25)],'stone',.06,.06,ratio=.2,col2=b); lathe([(.22,-.06),(.27,0),(.22,.06)],'gold',g,at=(k*1.45,2.6,.45),seg=20)
    G('#a06a3a',[C(1.4,.75,.95,1.36,3.6,.72,.13,.27)],'wood',.02,.06,col2='#5a3418',ratio=.2); [G(g,[Y(1.4-.012*i*2,1.0+.8*i,1.1+.8*i,.93-.06*i,.2+.035*i,.2+.035*i,.02)],'gold',.01,.045,ratio=.3) for i in range(3)]
    crystal(5.3,c,1.0)
def crystal(y,c,s): bone('spin0',(0,y,0)); lathe([(0,-.75*s),(.42*s,-.1*s),(.36*s,.22*s),(0,.85*s)],'glow',c,at=(0,y,0),seg=6); lathe([(.0,-.4*s),(.2*s,-.05*s),(0,.45*s)],'glow','#ffffff',at=(0,y,0),seg=6); [lathe([(0,-.22*s),(.11*s,0),(0,.26*s)],'glow',c,at=(math.sin(i*2.094)*.72*s,y+.1*s*(i-1),math.cos(i*2.094)*.72*s),seg=5) for i in range(3)]; bone()
def w_tower_r(): # obsidian crocodile bomber totem, bone spikes and ember
    CAPT[0]=9000; a,b,g,c='#51454c','#211a20','#8f3f22','#ff5a1e'
    lathe([(0,.0),(1.8,.0),(1.8,.25),(1.55,.4),(1.5,.6),(1.25,.95),(0,.95)],'stone',a,seg=8,col2=b)
    for i in range(6): t=i*1.047+.5; cone((math.sin(t)*1.45,.2,math.cos(t)*1.45),(math.sin(t)*2.15,1.35,math.cos(t)*2.15),.2,'bone','#d8c8a4',6)
    G(a,[Y(0,.8,4.0,0,1.1,.78,.1),*[B(math.sin(i*1.571+.785)*.85,2.3,math.cos(i*1.571+.785)*.85,.2,1.65,.2,.05,(0,i*1.571+.785,0)) for i in range(4)]],'stone',.06,.07,ratio=.18,col2=b,disp=bump(.03,5))
    for i in range(9): t=i*2.1; G(c,[C(math.sin(t)*(1.1-.03*i),1.05+.3*i,math.cos(t)*(1.1-.03*i),math.sin(t+.25)*(1.09-.035*i),1.35+.3*i,math.cos(t+.25)*(1.09-.035*i),.05,.02)],'glow',.01,.045,ratio=.4)
    for y,r in((1.3,1.2),(3.7,1.0)): lathe([(r-.05,y-.1),(r+.08,y-.06),(r+.08,y+.06),(r-.05,y+.1)],'steel','#7a6a62',seg=8); [ball(math.sin(t)*(r+.08),y,math.cos(t)*(r+.08),.06,'gold',g,seg=6) for t in [j*.785 for j in range(8)]]
    G(a,[E(0,3.35,.45,.72,.6,.75),C(0,3.25,.9,0,3.05,2.0,.42,.26),E(-.14,3.28,2.05,.13,.1,.12),E(.14,3.28,2.05,.13,.1,.12),Mi(E(.4,3.85,.55,.22,.2,.24))],'stone',.12,.06,ratio=.2,col2=b,cut=[(B(0,3.02,1.55,1.2,.045,.95,.01,(.12,0,0)),.02)]); G(a,[C(0,2.78,.8,0,2.72,1.8,.34,.2)],'stone',.05,.06,ratio=.2,col2=b)
    for k in(-1,1):
        ball(k*.42,3.86,.75,.13,'glow',c,sz=.6,seg=10); [cone((k*(.3-.02*i),3.02-.02*i,1.0+.17*i),(k*(.31-.02*i),2.8,1.02+.17*i),.055,'bone','#efe2c0',5) for i in range(6)]; G('#d8c8a4',chain([(k*.6,3.9,.1),(k*1.15,4.3,.0),(k*1.4,4.95,.1),(k*1.2,5.5,.25)],[.2,.17,.11,.02]),'bone',.04,.055,ratio=.25,col2='#8a744c')
        G(a,[B(k*1.5,2.9,-.15,.75,.1,.42,.05,(0,k*.35,k*-.25))],'plane',.03,.06,ratio=.25,col2=b); ball(k*1.6,2.72,.2,.17,'steel','#6a5a54',sz=1.6,seg=10); [cone((k*1.6,2.72,.48),(k*1.6+math.sin(q)*.42,2.72+math.cos(q)*.42,.46),.05,'rubber','#1c1a1c',4) for q in(.4,2.5,4.6)]
    lathe([(.75,3.95),(1.05,4.15),(.95,4.4),(.0,4.35)],'stone',a,seg=8,col2=b); crystal(5.25,c,1.0)
def core(a,b,g,c,dark): # The Algorithm Core: a giant feed screen floating over an altar, rings around it
    CAPT[0]=14000; seg=8 if dark else 24; lathe([(0,0),(3.9,0),(3.9,.3),(3.5,.4),(3.5,.7),(3.05,.85),(3.05,1.15),(2.6,1.3),(0,1.3)],'stone',a,seg=seg,col2=b)
    for r,y in((3.52,.55),(3.07,1.0)): lathe([(r-.03,y-.1),(r+.06,y-.07),(r+.06,y+.07),(r-.03,y+.1)],'gold' if not dark else 'steel',g,seg=seg*2)
    for i in range(4):
        t=i*1.571+.785; q=lambda r,y,o=0: (math.sin(t+o)*r,y,math.cos(t+o)*r)
        if dark: G('#d8c8a4',chain([q(2.9,.9),q(3.55,2.4),q(3.2,4.3),q(2.1,5.6)],[.42,.34,.2,.03]),'bone',.05,.09,ratio=.2,col2='#7a6440'); G(a,[Y(q(2.95,0)[0],.6,1.7,q(2.95,0)[2],.62,.5,.08)],'stone',.05,.09,ratio=.2,col2=b)
        else: G(a,[Y(q(3.0,0)[0],.6,3.7,q(3.0,0)[2],.42,.32,.06),Y(q(3.0,0)[0],3.6,3.95,q(3.0,0)[2],.42,.55,.05)],'stone',.04,.08,ratio=.2,col2=b); [lathe([(.36,y-.07),(.44,y),(.36,y+.07)],'gold',g,at=(q(3.0,0)[0],0,q(3.0,0)[2]),seg=20) for y in(1.5,3.3)]; G(g,chain([q(3.0,4.0),q(3.1,4.9),q(2.5,5.7),q(1.8,6.0)],[.2,.17,.1,.02]),'gold',.04,.07,ratio=.25)
        cone(q(2.35,1.25,.785),q(2.5,2.3,.785),.24,'glow',c,6)
    lathe([(1.5,1.28),(1.62,1.36),(1.5,1.44),(.0,1.44)],'glow',c,seg=32); bone('head',(0,4.1,0)); G('#2a2f3a' if not dark else '#2c1f22',[B(0,4.1,0,1.02,1.75,.24,.2)],'plastic',.05,.075,ratio=.2); G(g,[B(0,4.1,0,1.1,1.83,.13,.2)],'gold' if not dark else 'steel',.04,.075,ratio=.2)
    for s in(-1,1): G('#0d1220' if not dark else '#1a0a0c',[B(0,4.1,s*.21,.86,1.52,.06,.12)],'eye',.03,.07,ratio=.3); G(c,[B(0,4.55,s*.27,.62,.62,.02,.1)],'glow',.02,.05,ratio=.3); cone((-.0,4.55,s*.29),(.0,4.55,s*.31),.01,'glow',c,3); put(np.array([[-.22,4.9,s*.31],[-.22,4.2,s*.31],[.38,4.55,s*.31]]),np.array([[0,1,2]] if s>0 else [[0,2,1]]),'eye','#ffffff'); [G(c if i else '#ffffff',[B(-.2+.12*i,3.55-.24*i,s*.27,.42-.1*i,.065,.02,.04)],'glow',.01,.04,ratio=.4) for i in range(3)]; G('#ff3a6a',[E(-.09,3.0,s*.27,.12,.12,.03),E(.09,3.0,s*.27,.12,.12,.03),C(-.14,2.95,s*.27,0,2.78,s*.27,.06,.02),C(.14,2.95,s*.27,0,2.78,s*.27,.06,.02)],'glow',.02,.035)
    bone('spin0',(0,4.1,0)); lathe([(2.0,-.09),(2.16,-.09),(2.16,.09),(2.0,.09),(2.0,-.09)],'gold' if not dark else 'steel',g,at=(0,4.1,0),R=(.35,0,.2),seg=48); M=rotm((.35,0,.2)); [ball(*(M@np.array([math.sin(i*.785)*2.08,0,math.cos(i*.785)*2.08])+[0,4.1,0]),.17,'glow',c,seg=8) for i in range(8)]
    bone('spin1',(0,4.1,0)); M2=rotm((-.5,0,-.35)); lathe([(2.45,-.05),(2.55,-.05),(2.55,.05),(2.45,.05),(2.45,-.05)],'glow',c,at=(0,4.1,0),R=(-.5,0,-.35),seg=48); bone()
def w_core_b(): core('#dcd4c0','#968b70','#e0ab35','#42e6ee',False)
def w_core_r(): core('#4f434a','#1f181d','#8a7a72','#ff5a1e',True)
# --- small sets ---
def w_lamp_b(): CAPT[0]=900; G('#d0c6ae',[Y(0,0,.35,0,.4,.3,.05),Y(0,.3,1.9,0,.15,.12,.03),Y(0,1.85,2.05,0,.16,.3,.03)],'stone',.03,.05,ratio=.25,col2='#8a7e62'); lathe([(0,-.3),(.2,0),(0,.42)],'glow','#5cecf0',at=(0,2.42,0),seg=6); [G('#e0ab35',chain([(math.sin(i*2.094)*.24,2.0,math.cos(i*2.094)*.24),(math.sin(i*2.094)*.38,2.4,math.cos(i*2.094)*.38),(math.sin(i*2.094)*.18,2.85,math.cos(i*2.094)*.18)],[.045,.04,.01]),'gold',.01,.035,ratio=.3) for i in range(3)]
def w_lamp_r(): CAPT[0]=900; G('#4c4047',[Y(0,0,.3,0,.42,.3,.05),Y(0,.25,1.6,0,.14,.12,.03)],'stone',.03,.05,ratio=.25,col2='#1f181d'); lathe([(0,1.55),(.3,1.6),(.44,1.95),(.36,1.95),(.24,1.72),(0,1.7)],'steel','#5a4a46',seg=8); [cone((math.sin(i*1.3)*.13,1.75,math.cos(i*1.3)*.13),(math.sin(i*1.3)*.08,2.35+.12*(i%3),math.cos(i*1.3)*.08),.13,'glow',['#ff5a1a','#ffa02a','#ffe07a'][i%3],5) for i in range(5)]; [cone((math.sin(i*2.094)*.34,1.75,math.cos(i*2.094)*.34),(math.sin(i*2.094)*.58,2.3,math.cos(i*2.094)*.58),.06,'bone','#d8c8a4',5) for i in range(3)]
def w_mush(): CAPT[0]=800; r=rnd(1); [ (G('#efe2c4',[C(x,0,z,x+.05,h,z,.09*s,.07*s)],'skin',.02,.035,ratio=.3), lathe([(0,.02),(.3*s,0),(.33*s,.06),(.2*s,.22*s),(0,.28*s)],'plastic',c,at=(x+.05,h,z),seg=14), [ball(x+.05+math.sin(q)*.18*s,h+.17*s,z+math.cos(q)*.18*s,.045*s,'plastic','#fff6e0',seg=6) for q in(0,2.1,4.2)]) for x,z,h,s,c in((0,0,.5,1.1,'#d8402e'),(.4,.2,.3,.75,'#e0702a'),(-.3,.3,.24,.6,'#d8402e'))]
def w_sign(): CAPT[0]=1200; G('#8a5a32',[C(0,0,0,.04,1.7,0,.09,.08)],'wood',.02,.04,ratio=.3,col2='#4a2c14'); [G('#b07a44',[B(.1*(-1)**i,1.45-.42*i,.08,.62,.16,.05,.03,(0,.25*(-1)**i,.06*(-1)**i))],'wood',.01,.04,ratio=.3,col2='#6a4222') for i in range(2)]; mouth([(-.3,1.45,.17),(0,1.4,.17),(.3,1.47,.17)],.03,'#3a2010'); mouth([(-.4,1.03,.17),(0,1.06,.17),(.2,1.02,.17)],.03,'#3a2010')
def w_grave(): CAPT[0]=900; G('#6a5e62',[B(0,.55,0,.42,.6,.13,.1),C(0,.95,0,0,1.0,0,.4),B(0,.05,.1,.6,.1,.4,.05)],'stone',.05,.05,ratio=.25,col2='#2c2428'); mouth([(-.2,.75,.17),(0,.8,.17),(.2,.75,.17)],.025,'#1a1216'); [ball(k*.14,.98,.16,.05,'eye','#1a1216',seg=6) for k in(-1,1)]
# --- creatures ---
def w_minion_b(): bean('#e9c998','#b98a52','#3a78d8','#e0ab35')
def w_minion_r(): bean('#7d5a52','#48302e','#c8302a','#c0b0a0')
def bean(c,d,acc,met): # Tung-like wooden bean with a tiny bat, headband and round shield
    CAPT[0]=1900; G(c,[C(0,.62,0,0,1.25,0,.4,.36)],'wood',.03,.05,ratio=.3,col2=d); [ball(k*.15,1.28,.3,.115,'eye','#fbf6ea',sz=.6,seg=12) for k in(-1,1)]; [ball(k*.14,1.27,.365,.05,'eye','#120c0a',seg=8) for k in(-1,1)]; G(d,[C(k*.05,1.4,.36,k*.27,1.47,.29,.03) for k in(-1,1)],'bark',.01,.03); G('#3a1512',[E(0,1.03,.35,.15,.055,.06)],'mouth',.01,.03); lathe([(.375,1.5),(.39,1.56),(.37,1.62)],'cloth',acc,seg=18); G(acc,[C(-.3,1.55,-.2,-.55,1.4,-.45,.05,.07)],'cloth',.01,.04)
    for k in(-1,1): G(d,T('leg',C(k*.17,.4,0,k*.19,.16,0,.085)),'wood',.02,.04); bone('leg'+('R' if k<0 else 'L')); G(d,[C(k*.19,.09,-.02,k*.2,.08,.17,.1,.09)],'wood',.02,.04,ratio=.4); bone(); G(d,T('arm',C(k*.36,.95,0,k*.52,.68,.17,.075)),'wood',.02,.04)
    bone('armR'); G('#8a5a30' if acc[1]=='3' else '#2c2226',[C(-.54,.6,.18,-.6,1.42,.42,.05,.12)],'wood',.01,.04,ratio=.4,col2='#4a2c14'); bone('armL'); lathe([(0,.05),(.1,.06),(.12,.03),(.28,.02),(.3,-.02),(0,-.03)],'steel',met,R=(1.57,.5,0),at=(.58,.72,.32),seg=16); ball(.61,.72,.37,.07,'glow',acc,seg=8); bone()
def caster(c,d,acc,met): # floating latte cup that throws sparks
    CAPT[0]=1900; bone('head',(0,.8,0)); lathe([(0,0),(.27,0),(.3,.05),(.43,.6),(.45,.66),(.4,.66),(.37,.58),(0,.56)],'paper',c,at=(0,.55,0),seg=20,col2=d); lathe([(0,.03),(.39,0)],'glow',acc,at=(0,1.1,0),seg=18); lathe([(.33,.1),(.37,.13),(.4,.38),(.37,.4)],'cloth',acc,at=(0,.55,0),seg=20); [ball(k*.14,.98,.36,.085,'eye','#fbf6ea',sz=.6,seg=10) for k in(-1,1)]; [ball(k*.14,.97,.41,.042,'eye','#120c0a',seg=8) for k in(-1,1)]; G('#3a1512',[E(0,.8,.37,.09,.05,.05)],'mouth',.01,.03); G(c,chain([(.4,1.05,0),(.66,1.02,0),(.66,.75,0),(.36,.7,0)],[.055]*4),'paper',.02,.04); bone('armR',(-.45,.8,.1)); G('#8a5a30',[C(-.52,.35,.2,-.52,1.35,.26,.04)],'wood',.01,.035,ratio=.4); lathe([(0,-.16),(.12,0),(0,.2)],'glow',acc,at=(-.52,1.5,.27),seg=6); bone('spin0',(0,.45,0)); [G(met,[E(math.sin(i*2.094)*.24,.42,math.cos(i*2.094)*.24,.07,.07,.07)],'gold',.01,.035) for i in range(3)]; bone()
def w_caster_b(): caster('#f2ece0','#c8b898','#3fc8f0','#e0ab35')
def w_caster_r(): caster('#5a4a4c','#2c2226','#ff5a1e','#8a4a2a')
def siege(c,d,acc,met): # little bombardier crocodile on wheels
    CAPT[0]=2600; G(c,[C(0,.75,-.5,0,.78,.45,.38,.36),C(0,.8,.55,0,.72,1.25,.27,.14),Mi(E(.17,1.08,.6,.11,.11,.12)),C(0,.75,-.7,0,1.0,-1.25,.2,.05)],'croc',.08,.05,ratio=.25,col2=d,cut=[(B(0,.68,1.0,.6,.02,.5,.01),.01)]); [ball(k*.18,1.12,.69,.055,'glow',acc,seg=8) for k in(-1,1)]; [cone((k*(.2-.015*i),.7,.75+.12*i),(k*(.2-.015*i),.6,.76+.12*i),.03,'bone','#f3e6c4',4) for i in range(5) for k in(-1,1)]; [cone((0,1.08-.02*i,.2-.28*i),(0,1.28-.03*i,.12-.28*i),.08,'croc',d,4) for i in range(4)]
    G(met,[C(0,1.1,-.35,0,1.5,.5,.16,.19)],'steel',.02,.045,ratio=.3,cut=[(C(0,1.35,.2,0,1.6,.75,.12),.02)]); ball(0,1.47,.46,.12,'glow',acc,seg=8)
    for i,(x,z) in enumerate(((.42,.35),(-.42,.35),(.42,-.45),(-.42,-.45))): bone('whl%d'%i,(x,.32,z)); lathe([(0,-.08),(.3,-.08),(.32,-.05),(.32,.05),(.3,.08),(0,.08)],'wood','#6a4426',R=(0,0,1.57),at=(x,.32,z),seg=14,col2='#33200f'); lathe([(0,.1),(.1,.09),(.12,0)],'steel',met,R=(0,0,-1.57 if x>0 else 1.57),at=(x,.32,z),seg=10)
    bone()
def w_siege_b(): siege('#8f9a5a','#5a6434','#48d8f0','#d8a93a')
def w_siege_r(): siege('#5a4448','#2a1e22','#ff5a1e','#7a6a66')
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
