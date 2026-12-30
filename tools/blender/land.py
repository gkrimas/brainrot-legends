"""Brainrotland: the places the characters come from. Ids start with w_. Everything faces +Z, feet on y=0.
Blue side: the Tralalala coast, a sunny seaside town. Red side: Sahur village, a forest of living logs, drums and lanterns."""
from parts import *
from world import rnd,bump,star,leafcards,smile,spin3,TAU
AZ,TERRA='#2f6fd0','#d8703c'
class Blades: # long leaves, collected by colour
    def __init__(s): s.by={}
    def leaf(s,p,az,el,L,W,droop,col,n=6,fold=.25,comb=0):
        V,F=s.by.setdefault(col,([],[])); h=np.array([math.sin(az),0,math.cos(az)]); sd=np.array([math.cos(az),0,-math.sin(az)]); q=np.array(p,float); b=len(V)
        for i in range(n+1):
            t=i/n; w=W*math.sin(math.pi*min(1,.1+.9*t))**.65 if t<1 else .004; w*=1-(comb*(i%2)); V+=[q-sd*w-[0,fold*w,0],q.copy(),q+sd*w-[0,fold*w,0]]; a=el-droop*t; q=q+(h*math.cos(a)+np.array([0,math.sin(a),0]))*L/n
        for i in range(n): c=b+i*3; F+=[[c,c+1,c+4],[c,c+4,c+3],[c+1,c+2,c+5],[c+1,c+5,c+4]]
        return q
    def done(s,fin='leaf'):
        for c,(V,F) in s.by.items(): put(np.array(V),np.array(F),fin,c)
def eyeball(x,y,z,r,yaw,iris,skin,fin,open,roll,col2): # light eye with its lid, for things that stand around by the hundred
    R=rotm((0,yaw,0)); at=lambda u,v,d: np.array([x,y,z])+R@np.array([u*r,v*r,d*r]); ball(x,y,z,r,'eye','#f2ede2',seg=10)
    for q,d,c,fn,n in((.6,.8,iris,'iris',10),(.32,.93,'#070506','eye',8)): X=at(0,-.08,d); tilt(ball(*X,r*q,fn,c,sz=.3,seg=n),X,R)
    X=at(.24,.2,.99); ball(*X,r*.13,'eye','#ffffff',seg=4); L=R@rotm((0,0,roll))@rotm((.62,0,0)); n,m=12,4; a1=math.pi*(.5-.38*open); v=[];f=[]
    for i in range(m+1): t=a1*i/m; v+=[[math.sin(t)*math.sin(p),math.cos(t),math.sin(t)*math.cos(p)] for p in [k*TAU/n for k in range(n)]]
    for i in range(m):
        for k in range(n): a=i*n+k; b=i*n+(k+1)%n; f+=[[a,a+n,b+n],[a,b+n,b]]
    put(np.array(v)*r*1.13@L.T+[x,y,z],f,fin,skin,col2)
def mug(x,y,z,s,skin,fin='wood',iris='#4a2a12',open=.7,tilt=0,col2=None,teeth=0,gap=.42,mw=.42,my=-.62,yaw=0,md=.17): # the face every brainrot has: calm eyes that have seen too much
    R=rotm((0,yaw,0)); at=lambda u,v,d=0: tuple(np.array([x,y,z])+R@np.array([u*s,v*s,d*s]))
    for k in(-1,1): eyeball(*at(k*gap,0,0),s*.3,yaw+k*.1,iris,skin,fin,open,k*tilt,col2)
    q=[(-mw,.16),(-mw*.6,-.02),(0,-.09),(mw*.6,-.02),(mw,.16)]
    if teeth:
        G('#3a1210',[E(*at(0,my,.02),mw*s,.2*s,.1*s,(0,yaw,0))],'mouth',.02,.03*max(.6,s),ratio=.4); [ball(*at(mw*.8*((i+.5)/teeth*2-1),my+.1,.12),mw*s/teeth*.85,'bone','#fbf3dc',sy=1.3,sz=.6,seg=6) for i in range(teeth)]
    else: G('#3a1408',chain([at(a,my+b,md-abs(a)*.18) for a,b in q],[w*s for w in(.03,.05,.055,.05,.03)]),'mouth',.01,.022*max(.7,s*1.6),ratio=.5)
def banana(x,y,z,s,az=0,tip=1,col='#ffd22e'):
    a=[(-.42,.3),(-.25,.04),(0,-.06),(.25,.04),(.42,.3)]; P=[(x+math.cos(az)*u*s,y+v*s*tip,z-math.sin(az)*u*s) for u,v in a]; return chain(P,[.05*s,.115*s,.13*s,.115*s,.045*s])
def log(x,y0,y1,z,r,col='#a9662f',d='#5a2c10',top=True,seg=14,lean=0,face=None,back=None): # a trunk, maybe with somebody in it
    h=y1-y0; w=lambda a,t: r*(1+.05*math.sin(a*3+t*2)+.03*math.sin(a*7+y0)); v=[];f=[]; m=5
    for i in range(m+1):
        for j in range(seg): a=j*TAU/seg; v.append([x+math.sin(a)*w(a,i/m*2)*(1.08 if i==0 else 1)+lean*i/m*h,y0+h*i/m,z+math.cos(a)*w(a,i/m*2)*(1.08 if i==0 else 1)])
    for i in range(m):
        for j in range(seg): a=i*seg+j;b=i*seg+(j+1)%seg; f+=[[a,b,b+seg],[a,b+seg,a+seg]]
    put(np.array(v),np.array(f),'wood',col,d)
    if top: lathe([(0,.02),(r*.4,.015),(r*.7,.03),(r*.98,.0),(r*1.02,-.05)],'wood','#e0b070',at=(x+lean*h,y1,z),seg=seg,col2='#a06a34')
    for q,k in((face,1),(back,-1)):
        if q: yy,s,o,ti,te=q; fx=x+lean*(yy-y0); G(col,[E(fx,yy-.28*s,z+k*r*.98,.1*s,.17*s,.13*s),C(fx-.45*s,yy+.36*s,z+k*r*.86,fx+.45*s,yy+.36*s,z+k*r*.86,.07*s)],'wood',.03,.04,ratio=.4,col2=d); mug(fx,yy,z+k*r*.84,s,col,'wood','#6a3a12',o,ti,d,te,yaw=0 if k>0 else math.pi)
def lantern(x,y,z,s=1,col='#ff5a2a',face=True,yaw=0): # paper lantern with a face
    lathe([(0,-.42*s),(.16*s,-.42*s),(.34*s,-.26*s),(.4*s,0),(.34*s,.26*s),(.16*s,.42*s),(0,.42*s)],'glow',col,at=(x,y,z),seg=14); [lathe([(0,k*.4*s),(.19*s,k*.4*s),(.19*s,k*.5*s),(0,k*.5*s)],'wood','#3a2014',at=(x,y,z),seg=10) for k in(-1,1)]
    if face:
        for t in((yaw,) if face!=2 else (yaw,yaw+math.pi)):
            R=rotm((0,t,0)); at=lambda u,v,d: tuple(np.array([x,y,z])+R@np.array([u*s,v*s,d*s])); [ball(*at(k*.14,.08,.365),.055*s,'eye','#2a0a06',sy=1.4,seg=6) for k in(-1,1)]; mouth([at(-.15,-.08,.37),at(0,-.15,.385),at(.15,-.08,.37)],.03*s,'#2a0a06','eye')
def shroom(x,z,h,r,cap,glow,y=0,face=False,lean=0):
    G('#e8dcc4',[C(x,y,z,x+lean,y+h,z,r*.26,r*.2)],'bone',.02,.05,ratio=.3,col2='#a89a8a'); lathe([(0,.0),(r*.7,-.03),(r,.02),(r*.96,r*.22),(r*.7,r*.5),(r*.35,r*.64),(0,r*.68)],'skin',cap,at=(x+lean,y+h,z),seg=16,col2='#3a2060'); [ball(x+lean+math.sin(i*2.4)*r*(.35+.4*(i%2)),y+h+r*(.56-.24*(i%2)),z+math.cos(i*2.4)*r*(.35+.4*(i%2)),r*.12,'glow',glow,sy=.6,seg=6) for i in range(7)]
    if face: mug(x+lean*.6,y+h*.62,z+r*.24,r*.36,'#e8dcc4','bone','#2a5a4a',.6)
def drum(x,y,z,r,h,R=None,skin='#ecd9ae',col='#b03a2a',pegs=10): # barrel drum with rope lacing
    M=rotm(R) if R else np.eye(3); at=lambda p: tuple(np.array([x,y,z])+M@np.array(p,float))
    lathe([(r*.86,-h),(r*1.08,-h*.4),(r*1.12,0),(r*1.08,h*.4),(r*.86,h)],'wood',col,at=(x,y,z),R=R,seg=18,col2='#5a1c14'); [lathe([(0,k*h*1.0),(r*.84,k*h*1.02),(r*.93,k*h*.97),(r*.95,k*h*.84),(r*.86,k*h*.8)],'bone',skin,at=(x,y,z),R=R,seg=18) for k in(-1,1)]
    [ball(*at((math.sin(i*TAU/pegs)*r*.99,k*h*.78,math.cos(i*TAU/pegs)*r*.99)),r*.075,'gold','#ffc23a',seg=6) for i in range(pegs) for k in(-1,1)]; [G('#f0e2c0',[C(*at((math.sin(a)*r*1.12,.8*h*k,math.cos(a)*r*1.12)),*at((math.sin(a+TAU/pegs/2)*r*1.16,0,math.cos(a+TAU/pegs/2)*r*1.16)),r*.028) for i in range(pegs) for a in[i*TAU/pegs] for k in(-1,1)],'cloth',.005,.045,ratio=.4)]
def bat(a,b,s=1): # baseball bat from the handle a to the end b
    a,b=np.array(a,float),np.array(b,float); P=lambda t: tuple(a+(b-a)*t); G('#c9853f',[C(*P(0),*P(.45),.05*s,.07*s),C(*P(.45),*P(.95),.07*s,.16*s),E(*P(.95),.16*s),E(*P(0),.09*s)],'wood',.03,.045,ratio=.35,col2='#7a4218'); G('#2a2a30',[C(*P(.02),*P(.26),.062*s,.068*s)],'rubber',.01,.04,ratio=.4)
def tiles(x0,x1,y,z,h,n,both=True): # painted tiles along a white band
    w=(x1-x0)/n
    for i in range(n):
        cx=x0+(i+.5)*w
        for k in((1,-1) if both else (1,)):
            G(AZ,[B(cx,y,k*z,h*.62,h*.62,.015,.01,(0,0,.785))],'plastic',.005,.05,ratio=.4); G('#ffc52e',[B(cx,y,k*(z+.012),h*.26,h*.26,.015,.01,(0,0,.785))],'plastic',.005,.04,ratio=.4)
# --- blue side ---
def w_wall_b(): # hedge in a tiled planter, full of lemons
    CAPT[0]=3400; G('#fbf6ea',[B(0,.36,0,3.22,.34,.5,.05)],'paper',.01,.09,ratio=.2); tiles(-3.15,3.15,.36,.5,.34,8); G(TERRA,[B(0,.74,0,3.3,.09,.58,.06),B(0,.06,0,3.3,.08,.58,.05)],'stone',.01,.08,ratio=.2,col2='#a84a22')
    G('#2f7a26',[B(0,1.4,0,3.1,.66,.4,.24)],'moss',.03,.09,ratio=.2,col2='#1c5420',disp=bump(.05,9)); leafcards([(x,1.62+.1*math.sin(x*3),0,.52) for x in np.linspace(-2.8,2.8,9)],['#2f7a26','#4f9e2e','#86c43a'],300,.34,3,fin='leaf'); r=rnd(4)
    for i in range(13): x=-2.9+i*.48; k=1 if i%2 else -1; ball(x,1.35+r.uniform(-.2,.55),k*r.uniform(.42,.52),.15,'peel','#ffd92a',sy=1.18,seg=8)
def w_wall_b1(): # market crates: bananas, oranges, and one banana that looks back
    CAPT[0]=3600; r=rnd(6)
    def crate(x,y,w,col):
        for k in(-1,1): G(col,[B(x,y+.18+.27*i,k*.46,w,.11,.04,.02) for i in range(3)],'wood',.005,.06,ratio=.25,col2='#8a5424'); G(col,[B(x+k*w,y+.18+.27*i,0,.04,.11,.46,.02) for i in range(3)],'wood',.005,.06,ratio=.25,col2='#8a5424')
        G('#8a5a2c',[B(x+a*(w-.05),y+.44,b*.41,.06,.44,.06,.02) for a in(-1,1) for b in(-1,1)],'wood',.005,.06,ratio=.3,col2='#5a3414'); G('#5a3a1c',[B(x,y+.5,0,w-.05,.1,.42,.02)],'wood',.005,.09,ratio=.2)
    for i in range(3): crate(-2.15+2.15*i,0,1.03,['#e0a45a','#d8924a','#e8b46a'][i])
    crate(-1.35,.88,1.0,'#e8b46a'); crate(1.1,.88,1.2,'#d8924a')
    G('#ffd22e',[banana(-1.35+r.uniform(-.7,.7),1.82+.1*(i%3),r.uniform(-.28,.28),.95,r.uniform(-.5,.5)) for i in range(10)],'peel',.01,.055,ratio=.3,col2='#e0a81a'); [ball(1.1+r.uniform(-.95,.95),1.75+.12*(i%2),r.uniform(-.3,.3),.2,'peel',['#ff8a1c','#ff9d2e','#f4701c'][i%3],seg=9) for i in range(15)]; [ball(-2.75+.42*i,.98,(-.15 if i%2 else .15),.2,'peel','#e8362e',seg=9) for i in range(1)]
    G('#ffd22e',[C(-1.35,1.5,.1,-1.35,2.5,.12,.3,.26),C(-1.35,2.5,.12,-1.2,2.85,.05,.24,.07)],'peel',.08,.05,ratio=.3,col2='#e8b020'); mug(-1.35,2.4,.34,.42,'#ffd22e','peel','#3a2a12',.55); [ball(2.7,1.02+.0*i,.0,.3,'melon','#fff',seg=12) for i in range(1)]
def w_wall_b2(): # surfboards stuck in the sand, two of them hungry
    CAPT[0]=3000; G('#f0d79a',[E(x,.02,0,.85,.24,.62) for x in np.linspace(-2.7,2.7,6)],'cloth',.2,.09,ratio=.2,col2='#d4ac66',disp=bump(.02,8)); C2=[('#ff5a4a','#fff2d8'),('#25a7d8','#ffffff'),('#ffc52e','#ff5a4a'),('#2fbf9a','#fff2d8'),('#5b7185','#e4e6e2'),('#ff8ab0','#ffffff'),('#2f6fd0','#ffd92a'),('#ff8a2a','#ffffff'),('#5b7185','#e4e6e2')]; r=rnd(5)
    for i,(a,b) in enumerate(C2):
        x=-2.85+.7125*i; h=1.18+.12*((i*7)%3); t=r.uniform(-.05,.05); sh=a=='#5b7185'; G(a,[E(x,h+.12,0,.36,h,.085,(0,0,t))],'plastic',.02,.06,ratio=.3); 
        for k in(-1,1):
            if sh: [ball(x+q*.13,h*1.42,k*.085,.075,'eye','#ffffff',sz=.4,seg=8) for q in(-1,1)]; [ball(x+q*.12,h*1.42,k*.115,.036,'eye','#120d18',sz=.4,seg=6) for q in(-1,1)]; G('#7a1c26',[E(x,h*1.02,k*.075,.23,.16,.03)],'mouth',.01,.035,ratio=.4); [cone((x+q*.07,h*1.02+.13,k*.1),(x+q*.07,h*1.02+.03,k*.11),.035,'bone','#ffffff',3) for q in(-2,-1,0,1,2)]
            else: G(b,[B(x,h+.12,k*.08,.055,h*.8,.014,.01,(0,0,t)),B(x,h*1.3,k*.078,.27,.06,.014,.01,(0,0,t+.5)),B(x,h*1.3-.2,k*.08,.29,.045,.014,.01,(0,0,t+.5))],'plastic',.005,.045,ratio=.3)
    G('#c9995a',[C(-3.15,.95,k*.13,3.15,.95,k*.13,.045) for k in(-1,1)],'cloth',.01,.05,ratio=.3); [G('#a8743a',[C(k*3.15,0,0,k*3.15,1.5,0,.11,.09)],'wood',.01,.06,ratio=.3) for k in(-1,1)]
def w_tree0(): # banana tree with company
    CAPT[0]=3400; b=Blades(); r=rnd(2); G('#9ab04a',chain([(0,0,0),(.06,.9,0),(0,1.8,.03),(0,2.3,0)],[.36,.27,.22,.17]),'bark',.05,.06,ratio=.3,col2='#6a5a2a')
    for i in range(10): a=i*TAU/10+r.uniform(-.2,.2); b.leaf((0,2.25,0),a,1.0-.35*(i%2),1.95+r.uniform(-.2,.3),.36,1.75,['#4fa82e','#6cc23a','#3a8f2a'][i%3],8,.35,.22)
    b.done(); G('#ffd22e',[banana(math.sin(i*1.1)*.3,1.75-.2*(i//5),math.cos(i*1.1)*.3+.12,.72,i*1.1+1.57) for i in range(13)],'peel',.01,.05,ratio=.3,col2='#e0a81a'); G('#8a2a4a',[E(0,1.05,.5,.13,.2,.13)],'skin',.02,.05); G('#6a5a2a',[C(0,2.1,.1,0,1.2,.48,.05)],'bark',.01,.05)
    G('#ffd22e',[C(.62,.0,.45,.66,.85,.5,.28,.26),C(.66,.85,.5,.8,1.2,.4,.24,.06)],'peel',.08,.05,ratio=.3,col2='#e8b020'); mug(.66,.72,.73,.4,'#ffd22e','peel','#3a2a12',.5,.1)
def w_tree1(): # palm with three coconuts that know each other
    CAPT[0]=3200; b=Blades(); P=[(0,0,0),(.18,.7,0),(.28,1.5,0),(.22,2.3,0),(.1,2.8,0)]; G('#b08a58',chain(P,[.3,.23,.19,.17,.16]),'bark',.04,.06,ratio=.3,col2='#7a5830'); [lathe([(.27-.035*i,-.05),(.31-.035*i,0),(.25-.035*i,.06)],'bark','#8f6a3c',at=(P[i][0]+.1,.3+.55*i,0),seg=10) for i in range(5)]
    for i in range(11): a=i*TAU/11; b.leaf((.1,2.85,0),a,.75-.3*(i%2),1.85,.34,1.7,['#3f9a34','#5db53c','#2f8230'][i%3],12,.5,.72)
    b.done()
    for i in range(3): a=i*2.09+.3; x,z=.1+math.sin(a)*.33,math.cos(a)*.33; G('#7a4a24',[E(x,2.52,z,.27,.28,.27)],'coir',.01,.05,ratio=.35,col2='#4a2810'); mug(x+math.sin(a)*.17,2.56,z+math.cos(a)*.17,.27,'#7a4a24','coir','#2a1a10',.65,yaw=a)
def w_tree2(): # orange tree; the big one is awake
    CAPT[0]=3600; G('#8a6238',chain([(0,0,0),(.05,.6,0),(0,1.2,0)],[.26,.18,.2])+[C(0,1.0,0,.45,1.5,.1,.12,.08),C(0,1.0,0,-.45,1.55,-.1,.12,.08)],'bark',.06,.06,ratio=.3,col2='#5a3c1e'); L=[(0,2.0,0,.78),(.62,1.75,.1,.55),(-.62,1.8,-.05,.55),(0,1.75,.55,.5),(.05,1.8,-.55,.55),(0,2.55,0,.5)]
    G('#2c7a30',[E(x,y,z,q*.86) for x,y,z,q in L],'moss',.15,.09,ratio=.2,col2='#1a5426',disp=bump(.05,7)); leafcards(L,['#2f8a32','#52a836','#8cc83e'],380,.36,7,fin='leaf'); r=rnd(3); [ball(math.sin(a)*q,y,math.cos(a)*q,.17,'peel',['#ff8a1c','#ff9d2e'][i%2],seg=8) for i in range(13) for a,y,q in[(i*2.4,1.55+.085*i,1.05-.045*i)]]
    ball(.12,1.5,.98,.4,'peel','#ff8f1f',seg=16,col2='#f4701c'); mug(.12,1.55,1.28,.42,'#ff8f1f','peel','#3a2a12',.6)
def w_rock0(): # a melon with a crocodile asleep in it
    CAPT[0]=2600; ball(0,.82,-.15,1.02,'melon','#ffffff',sy=.86,sz=1.0,seg=26); c,d='#6f8a3c','#3f5a24'; G(c,[C(0,.6,.55,0,.46,1.45,.42,.2),Mi(E(.25,.95,.72,.17,.17,.17))],'croc',.1,.05,ratio=.3,col2=d,cut=[(E(0,.42,1.35,.6,.022,.7),.02)]); [cone((k*(.2-.02*i),.42,1.02+.14*i),(k*(.21-.02*i),.3,1.03+.14*i),.045,'bone','#f7efd8',4) for i in range(5) for k in(-1,1)]; [ (eye(k*.26,1.0,.82,.12,k*.2,0,'#d8a020',.8,.4,1),lid(k*.26,1.0,.82,.12,c,'skin',k*.2,0,.45,k*.1,col2=d)) for k in(-1,1)]; [ball(k*.09,.62,1.55,.03,'eye','#1a2010',seg=6) for k in(-1,1)]
    G('#4a7a2a',[C(0,1.65,-.15,.1,1.95,-.2,.06,.04)],'bark',.01,.04)
def bigshoe(x,z,ry,up,s,y=0): # running shoe, big enough to sleep in
    c,sn=math.cos(ry),math.sin(ry); P=lambda a,b,d:(x+(a*c+d*sn)*s,y+b*s,z+(-a*sn+d*c)*s); cl=.05*max(.7,s*.55)
    G('#f7f7f2',[C(*P(0,.1,-.24),*P(0,.1,.1),.18*s),C(*P(0,.1,.1),*P(0,.13,.5),.185*s)],'rubber',.08*s,cl,ratio=.3,cut=[(B(x,y-.2*s,z,3*s,.2*s,3*s,.01),.01),(B(x,y+.36*s,z,3*s,.17*s,3*s,.01),.03)]); G(up,[C(*P(0,.23,-.24),*P(0,.25,.1),.16*s,.155*s),C(*P(0,.23,.1),*P(0,.2,.46),.155*s,.13*s),C(*P(0,.25,-.2),*P(0,.5,-.2),.15*s,.15*s)],'cloth',.1*s,cl,ratio=.3,cut=[(E(*P(0,.63,-.19),.115*s,.16*s,.115*s),.03)],col2='#1448a8'); G('#ffffff',[C(*P(-.09,.4-.05*i,-.03+.09*i),*P(.09,.395-.05*i,-.01+.09*i),.022*s) for i in range(4)],'cloth',.005,cl*.7,ratio=.4)
    for k in(-1,1): [cone(P(k*.165,.17,-.16+.13*i),P(k*.168,.31,-.13+.13*i),.05*s,'plastic','#ffffff',3) for i in range(3)]
def w_rock1(): # lost shoes, size 200
    CAPT[0]=2600; bigshoe(-.1,0,.35,'#1f6fe8',2.5); bigshoe(.95,-.55,-1.1,'#1f6fe8',1.25)
def w_bush(): # broad leaves and hibiscus
    CAPT[0]=1500; b=Blades(); r=rnd(8)
    for i in range(34): a=i*2.4; d=math.sqrt((i+.5)/34)*.72; b.leaf((math.sin(a)*d,0,math.cos(a)*d),a+r.uniform(-.5,.5),1.35-.5*d,r.uniform(1.15,1.7),r.uniform(.14,.24),1.15,['#3f9a34','#62b83a','#2f8238','#86cc48','#4aa850'][i%5],5,.4)
    b.done()
    for i in range(6): a=i*2.4+.4; x,y,z=math.sin(a)*.62,1.12+.1*(i%3),math.cos(a)*.62; c=['#ff4f7a','#ffb02e','#ff6a4a'][i%3]; [ball(x+math.sin(q*1.257)*.1,y,z+math.cos(q*1.257)*.1,.085,'leaf',c,sy=.4,seg=6) for q in range(5)]; ball(x,y+.05,z,.05,'peel','#ffe45a',seg=5)
def w_lamp_b(): # gelato on a lamp post
    CAPT[0]=1500; lathe([(0,0),(.36,0),(.38,.1),(.2,.2),(.14,.5),(.07,.62),(.065,1.9),(.12,1.98),(0,2.0)],'steel','#1f5a52',seg=12); lathe([(0,1.95),(.06,1.95),(.36,2.62),(.38,2.7),(.3,2.7)],'wood','#e8a850',seg=14,col2='#b87830'); [G('#b87830',[C(math.sin(a)*.07,2.0,math.cos(a)*.07,math.sin(a+.9)*.36,2.62,math.cos(a+.9)*.36,.014),C(math.sin(a)*.07,2.0,math.cos(a)*.07,math.sin(a-.9)*.36,2.62,math.cos(a-.9)*.36,.014)],'wood',.004,.03,ratio=.4) for a in [i*1.257 for i in range(5)]]
    for x,y,z,s,c in((-.17,2.82,0,.27,'#ff9ec0'),(.17,2.82,.02,.27,'#fff0b8'),(0,3.12,0,.26,'#8fe8c8')): ball(x,y,z,s,'glow',c,seg=12)
    [ball(k*.09,3.16,.235,.04,'eye','#2a1410',sy=1.3,seg=6) for k in(-1,1)]; smile(0,3.02,.25,.09,.018,'#2a1410'); ball(.02,3.42,0,.08,'peel','#e8262e',seg=8)
def w_arch_b(): # the way out of the base is through a shark
    CAPT[0]=5200; c,d='#5b7185','#38495a'; q=[(math.cos(math.pi*i/14)*4.7,.1+math.sin(math.pi*i/14)**.75*4.3,0) for i in range(15)]; G(c,chain(q,[.62]*15)+[C(0,4.6,-.3,0,5.0,1.3,.95,.5),C(0,4.8,-.2,0,4.4,-1.7,.85,.3),C(0,5.3,-.4,0,6.5,-1.1,.32,.05)],'shark',.3,.13,ratio=.25,col2=d); G('#e4e6e2',[C(p[0]*.95,p[1]*.965-.02,.28,q[i+1][0]*.95,q[i+1][1]*.965-.02,.28,.42) for i,p in enumerate(q[:-1])],'shark',.1,.11,ratio=.25); G('#d8607a',chain([(a*.885,b*.9,.2) for a,b,_ in q],[.2]*15),'mouth',.05,.1,ratio=.3)
    for i in range(1,14): a,b,_=q[i]; n=np.array([-a*.6,-(b-.6)*.9,0]); n/=np.linalg.norm(n); p=np.array([a*.88,b*.9,.24]); cone(p,p+n*(.62 if i%2 else .48),.2,'bone','#ffffff',5)
    [eye(k*.78,5.1,.62,.3,k*.7,.1,'#1d1a18',.8,.5) for k in(-1,1)]; [lid(k*.78,5.1,.62,.3,d,'shark',k*.7,.1,.7,k*.25) for k in(-1,1)]; [ball(k*.2,5.15,1.72,.06,'eye','#1b2229',seg=8) for k in(-1,1)]
    for k in(-1,1): bigshoe(k*4.75,.1,k*.25,'#1f6fe8',2.6)
def w_tower_b(): # lighthouse on three shoes, with the owner on top
    CAPT[0]=8000; c,d='#5f7a92','#38495a'; [bigshoe(math.sin(a)*.95,math.cos(a)*.95,a,'#1f6fe8',2.0) for a in(0,2.094,4.189)]
    for i in range(6): r0,r1=1.22-.075*i,1.22-.075*(i+1); lathe([(r0,.62+.42*i),(r1,.62+.42*(i+1))],'plastic',['#ffffff','#2f7fe0'][i%2],seg=26)
    lathe([(0,.55),(1.3,.55),(1.34,.66),(1.22,.76)],'stone','#f2e4c4',seg=26); lathe([(.72,3.1),(1.12,3.14),(1.18,3.24),(1.12,3.34),(0,3.34)],'gold','#ffc93a',seg=26); [G('#3a2a1c',[B(math.sin(a)*(1.13-.0*a),1.45+.5*j,math.cos(a)*1.0,.14,.2,.1,.08,(0,a,0))],'eye',.01,.05,ratio=.3) for j,a in enumerate((.5,-.9,2.6))]
    G(c,[C(0,3.2,-.1,0,4.2,.0,.86,.78),C(0,4.2,0,0,4.45,1.0,.74,.36),E(0,4.42,1.15,.36,.24,.3),C(0,4.7,-.35,0,5.4,-.95,.26,.04),C(0,4.3,-.6,0,5.2,-.95,.2,.04),*[Mi(C(.75,3.7,.1,1.75,3.25,.35,.26,.06),C(.75,3.45,-.1,1.7,3.22,.3,.2,.05))]],'shark',.2,.06,ratio=.28,col2=d,cut=[(E(0,4.02,1.15,.8,.17,.8,(-.12,0,0)),.05)]); G('#eceee8',[C(0,3.25,.22,0,4.0,.38,.68,.52),C(0,3.72,.55,0,3.78,1.0,.4,.3)],'shark',.15,.06,ratio=.28,cut=[(E(0,4.02,1.15,.8,.17,.8,(-.12,0,0)),.05)]); G('#8a2a3a',[E(0,3.98,.82,.5,.2,.4)],'mouth',.03,.05,ratio=.3)
    for i in range(-4,5): x=i*.115; z=1.4-abs(i)**1.7*.055; cone((x,4.2,z),(x,3.99,z+.02),.062,'bone','#ffffff',4); cone((x,3.84,z-.1),(x,4.02,z-.08),.055,'bone','#ffffff',4)
    [eye(k*.6,4.5,.52,.19,k*.85,.05,'#1d1a18',.82,.5) for k in(-1,1)]; [lid(k*.6,4.5,.52,.19,d,'shark',k*.85,.05,.62,k*.3) for k in(-1,1)]; [G(d,[E(k*.8,3.85-.0*i,-.1-.17*i,.05,.2,.03)],'shark',.01,.04,ratio=.4) for k in(-1,1) for i in range(3)]; spin3(5.75,'#5fe0ff',.8,'star')
def house(col,col2,h,awn,seed,w=1.9): # seaside house: shutters for eyelids, awning for a lip
    CAPT[0]=2600; G(col,[B(0,h/2,0,w,h/2,1.8,.06)],'paper',.01,.16,ratio=.12,col2=col2); r=rnd(seed); n=11
    for k in(-1,1):
        for c in range(3): G(['#d8703c','#c85e30','#e08048'][c],[C(x,h-.02,k*2.08,x,h+.85,0,.25,.23) for i in range(c,n+1,3) for x in[-w-.2+(2*w+.4)*i/n]],'stone',.01,.11,ratio=.3,col2='#9a4420')
    G('#c85e30',[C(-w-.25,h+.92,0,w+.25,h+.92,0,.17)],'stone',.01,.12,ratio=.25)
    for k in(-1,1):
        x=k*.85; y=h*.66; ball(x,y,1.78,.42,'eye','#fffdf4',sz=.25,seg=16); ball(x+.06,y-.07,1.88,.2,'eye','#2a1a14',sz=.25,seg=12); ball(x+.13,y+.02,1.93,.06,'eye','#ffffff',sz=.4,seg=6); G('#2f8f7a',[B(x,y+.26,1.92,.52,.2,.07,.04,(.25,0,k*-.08))],'wood',.01,.06,ratio=.3,col2='#1f6a5a'); G('#fff6e4',[B(x,y-.52,1.9,.55,.07,.13,.03)],'paper',.01,.06,ratio=.3); [ball(x-.4+.2*i,y-.38,1.98,.11,'leaf',['#ff4f7a','#ffd22e','#ff7a4a'][i%3],seg=6) for i in range(5)]
    G('#4a2418',[B(0,.62,1.8,.5,.62,.05,.05),E(0,1.22,1.8,.5,.4,.05)],'wood',.02,.08,ratio=.25); [G([awn,'#ffffff'][i%2],[B(-.9+.3*i,1.75,2.15,.15,.05,.45,.03,(.45,0,0))],'cloth',.005,.07,ratio=.3) for i in range(7)]
    for k in(-1,1): G('#2f8f7a',[B(k*(w+.02),h*.6,z,.05,.45,.32,.02) for z in(-.8,.7)],'wood',.005,.08,ratio=.25)
def w_house0(): house('#ffb65a','#f09a48',3.4,'#e8402e',1)
def w_house1(): house('#ff8f86','#e87068',4.6,'#2f7fe0',2,1.75)
def w_house2(): house('#fff0cc','#f0d8a0',3.9,'#2fa87a',3)
def w_umb(): # parasol, towel, somebody's shoes
    CAPT[0]=1100; G('#f4f0e4',[C(0,0,0,.15,2.2,0,.045)],'plastic',.01,.05,ratio=.3)
    for i in range(8): a=i*TAU/8; b=(i+1)*TAU/8; m=[(.15,2.45,0)]+[(.15+math.sin(t)*q,y,math.cos(t)*q) for q,y in((.75,2.3),(1.35,1.92)) for t in(a,(a+b)/2,b)]; put(np.array(m),np.array([[0,1,2],[0,2,3],[1,4,5],[1,5,2],[2,5,6],[2,6,3]]),'cloth',['#ff5a4a','#fff6e4'][i%2])
    G('#2f9fd8',[B(1.0,.05,.4,.42,.035,.95,.02)],'cloth',.005,.07,ratio=.25); G('#ffd22e',[B(1.0,.07,.4+.45*i,.425,.03,.09,.01) for i in(-1,0,1)],'cloth',.005,.06,ratio=.25); bigshoe(-.7,.6,.6,'#1f6fe8',.75)
def w_boat(): # fishing boat with eyes, the old custom
    CAPT[0]=2000; G('#2f7fe0',[C(-1.6,.55,0,1.5,.5,0,.6,.75),C(1.5,.5,0,2.6,1.05,0,.65,.1)],'wood',.3,.1,ratio=.25,col2='#1a4f9a',cut=[(E(-.1,1.15,0,2.0,.7,.55),.08),(B(0,-.6,0,4,.6,3,.05),.05)]); G('#ffffff',[C(-1.9,.86,k*.62,1.5,.95,k*.72,.07) for k in(-1,1)]+[C(1.5,.95,k*.72,2.65,1.2,0,.07) for k in(-1,1)],'wood',.02,.08,ratio=.3); G('#e8402e',[C(-1.9,.6,k*.66,1.6,.62,k*.8,.05) for k in(-1,1)],'wood',.02,.08,ratio=.3); G('#c98a4a',[B(-.6+.9*i,.72,0,.14,.04,.6,.02) for i in(0,1)],'wood',.01,.07,ratio=.3)
    [ (ball(1.75,.72,k*.62,.2,'eye','#ffffff',sz=.5,seg=12), ball(1.8,.71,k*.72,.1,'eye','#1a1210',sz=.4,seg=8)) for k in(-1,1)]; G('#8a5a2c',[C(-.3,.6,0,-.3,3.1,0,.06,.04)],'wood',.01,.06,ratio=.3); put(np.array([[-.25,2.95,.02],[-.25,1.05,.02],[1.35,1.15,.35],[.45,1.9,.3]]),np.array([[0,1,3],[1,2,3],[0,3,2]]),'cloth','#fff2d8')
def w_fruit(): # slices left on the grass
    CAPT[0]=700; a=np.linspace(0,math.pi,11); 
    def slice_(x,z,ry,s,rind,flesh,seed):
        R=rotm((-.35,ry,0)); T_=lambda p: np.array([x,.06,z])+R@(np.array(p)*s); V=[];F=[]
        for r,c,d in((1,rind,.0),(.86,flesh,.02)):
            v=[T_([0,0,d+q*(.16 if c==rind else .15)]) for q in(-.5,.5)]+[T_([math.cos(t)*r,math.sin(t)*r,d+q*(.16 if c==rind else .19)]) for t in a for q in(-.5,.5)]; f=[]
            for i in range(10): b=2+2*i; f+=[[0,b+2,b],[1,b+1,b+3],[b,b+2,b+3],[b,b+3,b+1]]
            put(np.array(v),np.array(f),'peel',c)
        [ball(*T_([math.cos(t)*.52,math.sin(t)*.52,.13]),.045*s,'eye','#2a1410',sy=1.5,sz=.5,seg=5) for t in(.5,1.1,1.7,2.3,2.8)] if seed else None
    slice_(0,0,.2,.85,'#3f9a34','#ff4a4a',1); slice_(.7,.5,-.8,.45,'#ff8a1c','#ffc05a',0); G('#ffd22e',[banana(-.75,.12,.35,.8,.7)],'peel',.01,.05,ratio=.3,col2='#e0a81a')
def w_star(): # starfish and a shell
    CAPT[0]=420; G('#ff7a4a',[C(0,.09,0,math.sin(i*1.257)*.5,.05,math.cos(i*1.257)*.5,.15,.05) for i in range(5)],'peel',.08,.045,ratio=.3,col2='#e8502e'); [ball(k*.07,.23,.07,.045,'eye','#ffffff',seg=6) for k in(-1,1)]; [ball(k*.07,.25,.1,.022,'eye','#120d18',seg=5) for k in(-1,1)]; lathe([(0,0),(.2,.02),(.16,.12),(.1,.2),(.05,.28),(0,.34)],'bone','#ffd8c0',at=(.7,0,.3),seg=9,R=(.5,0,.4),col2='#e89a8a')
def w_tuft_b(): # grass and small flowers
    CAPT[0]=160; b=Blades(); r=rnd(4); [b.leaf((math.sin(i*2.4)*.2,0,math.cos(i*2.4)*.2),i*2.4,1.3,r.uniform(.4,.65),.045,.9,['#6cbf3a','#8ed24a','#4fa838'][i%3],3,.3) for i in range(12)]; b.done(); [ball(math.sin(i*2.1)*.24,.36+.07*i,math.cos(i*2.1)*.24,.075,'leaf',['#ffffff','#ffd22e','#ff7aa8'][i],sy=.6,seg=5) for i in range(3)]
# --- red side ---
def w_wall_r(): # palisade of logs that would rather sleep
    CAPT[0]=5200; r=rnd(12); X=np.linspace(-2.85,2.85,8)
    for i,x in enumerate(X):
        h=2.05+.2*((i*5)%4); c,d=[('#a9662f','#5a2c10'),('#8f5426','#4a240e'),('#b9763a','#6a3814')][i%3]; q={1:(1.55,.5,.72,-.1,0),4:(1.75,.5,.45,.12,5),6:(1.5,.48,.62,-.12,0)}.get(i); k={0:(1.5,.48,.6,-.1,0),3:(1.65,.5,.7,.1,4),5:(1.8,.5,.4,0,0)}.get(i); log(x,0,h,0,.4,c,d,seg=12,face=q,back=k)
    G('#d8b878',[C(-3.2,y,k*.41,3.2,y,k*.41,.05) for y in(.55,.68) for k in(-1,1)],'cloth',.01,.055,ratio=.3,col2='#a88a50'); G('#4a7a3a',[E(x+.35,.05,k*.35,.3,.16,.22) for x in X[:-1:2] for k in(-1,1)],'moss',.05,.07,ratio=.25,col2='#1f4a3a',disp=bump(.03,12))
def w_wall_r1(): # boulders under roots, with mushrooms that light the way
    CAPT[0]=4200; r=rnd(15); G('#5f6488',[E(x,.75+.25*((i*3)%3),0,.75,1.15+.2*(i%2),.52,(0,0,r.uniform(-.2,.2))) for i,x in enumerate(np.linspace(-2.65,2.65,7))],'stone',.18,.09,ratio=.18,col2='#343858',disp=bump(.06,4)); G('#4f8a5a',[E(x,1.85+.14*(i%2),0,.6,.2,.42) for i,x in enumerate(np.linspace(-2.6,2.6,7))],'moss',.12,.08,ratio=.22,col2='#1f4a48',disp=bump(.05,8))
    for i in range(5): x=-2.6+1.3*i; k=1 if i%2 else -1; G('#6a4a36',chain([(x-.7,2.15,0),(x-.2,1.75,k*.5),(x+.2,.9,k*.6),(x+.6,.05,k*.75)],[.1,.12,.12,.07]),'bark',.03,.07,ratio=.3,col2='#33221c')
    for x,z,h,q,c,g in((-1.6,.62,.5,.34,'#e8483a','#ffe08a'),(1.1,.65,.7,.42,'#8a4ae0','#8ffff0'),(1.7,.72,.35,.25,'#8a4ae0','#8ffff0'),(-.4,-.66,.6,.38,'#2f8ae0','#c8ffff'),(2.4,-.6,.4,.3,'#e8483a','#ffe08a')): shroom(x,z,h,q,c,g)
    for k in(-1,1): mug(k*-.3,1.3,k*.5,.5,'#5f6488','stone','#ffb52a',.35,.15,'#343858',yaw=0 if k>0 else math.pi)
def w_wall_r2(): # bamboo with slit drums that are looking
    CAPT[0]=4200; r=rnd(16)
    for i in range(17): x=-3.05+.381*i; h=2.1+r.uniform(-.25,.4); lathe([(.1,0),(.105,h*.3),(.13,h*.31),(.1,h*.32),(.1,h*.64),(.125,h*.65),(.095,h*.66),(.09,h),(.03,h-.04)],'skin',['#a8b84a','#c0b050','#8fa642'][i%3],at=(x,0,r.uniform(-.05,.05)),seg=8,col2='#6a7a30')
    G('#7a5a2c',[C(-3.2,y,k*.15,3.2,y,k*.15,.065) for y in(.6,1.55) for k in(-1,1)],'bark',.01,.06,ratio=.3,col2='#4a3418')
    for x,k in((-1.9,1),(.1,1),(-.9,-1),(2.1,-1)): G('#a9662f',[C(x,.85,k*.42,x,1.75,k*.42,.27)],'wood',.02,.055,ratio=.3,col2='#5a2c10'); G('#2a120a',[B(x,1.02,k*.68,.045,.16,.03,.02)],'eye',.01,.03,ratio=.4); mug(x,1.5,k*.6,.32,'#a9662f','wood','#6a3a12',.6,.1,'#5a2c10',my=-.75,yaw=0 if k>0 else math.pi)
    lantern(1.25,1.25,.45,.72,face=True); lantern(-2.75,1.25,-.45,.66,face=True,yaw=math.pi); G('#3a2014',[C(1.25,1.95,.1,1.25,1.95,.45,.03),C(-2.75,1.95,-.1,-2.75,1.95,-.45,.03)],'wood',.01,.04,ratio=.4)
def w_dead0(): # tree with feet and a very long nose
    CAPT[0]=4600; b,d='#8a6a4c','#43301f'; G(b,[C(0,.7,0,0,2.1,0,.42,.36),C(0,1.9,0,.6,2.6,0,.15,.1),C(0,1.9,0,-.6,2.65,-.1,.15,.1),Mi(C(.2,.8,0,.38,.2,.05,.24,.22))],'bark',.12,.055,ratio=.28,col2=d); [foot(k*.42,0,.2,1.7,'#a08058','bark',k*.25,-k,.25,.05,nail='#d8bc92') for k in(-1,1)]; f='#b8946a'; G(f,[E(0,1.72,.3,.34,.36,.2),*chain([(0,1.72,.45),(0,1.45,.75),(0,1.05,.85),(0,.85,.78)],[.1,.15,.2,.13])],'skin',.09,.05,ratio=.3,col2='#86643e'); mug(0,1.8,.42,.44,f,'skin','#4a2a12',.55,.1,'#86643e',my=-1.0,mw=.36)
    L=[(0,2.85,0,.85),(.75,2.65,.05,.55),(-.75,2.7,-.1,.55),(0,2.6,-.6,.55),(.1,3.35,0,.5),(.1,2.65,.5,.42)]; G('#1f5a4a',[E(x,y,z,q*.88) for x,y,z,q in L],'moss',.15,.09,ratio=.2,col2='#123a40',disp=bump(.06,7)); leafcards(L,['#1f6a58','#2f8a62','#58b078'],360,.38,9,fin='leaf'); [ball(math.sin(i*2.4)*1.02,2.45+.12*i,math.cos(i*2.4)*.95,.09,'glow','#ffd86a',seg=6) for i in range(6)]
def w_dead1(): # totem: three generations of logs
    CAPT[0]=4800; log(0,0,1.0,0,.62,'#8f5426','#4a240e',seg=16,face=(.58,.62,.4,.12,6)); log(0,1.0,1.95,0,.54,'#a9662f','#5a2c10',seg=16,face=(1.55,.58,.75,-.12,0)); log(0,1.95,2.8,0,.46,'#b9763a','#6a3814',seg=16,face=(2.5,.5,.6,.1,0)); [lathe([(r,y-.05),(r+.05,y),(r,y+.05)],'plastic',c,seg=20) for r,y,c in((.62,1.0,'#e8402e'),(.54,1.95,'#ffc23a'))]; bat((-.95,.1,.25),(-.55,2.0,-.15),1.15)
    for k in(-1,1): G('#a9662f',[C(k*.5,2.2,0,k*1.05,2.65,.05,.09,.06)],'wood',.01,.05,ratio=.3,col2='#5a2c10'); G(['#e8402e','#ffc23a'][k>0],[E(k*1.1,2.72,.05,.09,.2,.05)],'leaf',.01,.04,ratio=.3)
def w_dead2(): # crooked tree somebody hung lanterns on
    CAPT[0]=3000; G('#5a4438',[*chain([(0,0,0),(.15,.8,0),(-.1,1.6,.05),(.25,2.4,0),(.9,2.8,.1),(1.3,2.65,.15)],[.36,.26,.22,.17,.11,.05]),*chain([(-.1,1.6,.05),(-.7,2.2,0),(-1.15,2.3,.1)],[.16,.11,.05]),*chain([(.25,2.4,0),(.1,3.0,-.15),(-.3,3.35,-.2)],[.13,.08,.03])]+[C(0,.15,0,math.sin(i*1.57+.4)*.7,.02,math.cos(i*1.57+.4)*.7,.16,.05) for i in range(4)],'bark',.07,.055,ratio=.3,col2='#2a1e22')
    lantern(1.12,2.0,.12,.8,'#ff6a2a'); lantern(-1.0,1.75,.06,.66,'#ffb02e'); G('#2a1a14',[C(1.12,2.35,.12,1.12,2.75,.13,.018),C(-1.0,2.05,.06,-1.0,2.3,.06,.018)],'cloth',.005,.03); mug(.03,1.15,.24,.4,'#5a4438','bark','#ffb52a',.4,.18,'#2a1e22')
def w_drock0(): # drums, waiting
    CAPT[0]=3000; drum(-.05,.62,0,.78,.6); drum(.98,.42,.45,.4,.42,(0,.6,1.35),col='#8a4a24'); bat((-.7,1.32,.45),(.62,1.36,-.35),1.1); mug(-.05,.72,.78,.5,'#b03a2a','wood','#6a3a12',.5,.1,'#5a1c14')
def w_drock1(): # mushrooms, one of them awake
    CAPT[0]=2400; shroom(0,0,1.25,.95,'#c8382e','#ffe9a0',face=True); shroom(.85,.35,.65,.5,'#8a4ae0','#8ffff0',lean=.1); shroom(-.75,.4,.5,.42,'#2f8ae0','#c8ffff',lean=-.08); G('#3a7a58',[E(0,.02,.1,1.0,.16,.75)],'moss',.05,.07,ratio=.25,col2='#1f4a48',disp=bump(.03,10))
def w_dbush(): # ferns with fireflies
    CAPT[0]=1500; b=Blades(); r=rnd(18)
    for i in range(36): a=i*2.4; d=math.sqrt((i+.5)/36)*.72; b.leaf((math.sin(a)*d,0,math.cos(a)*d),a+r.uniform(-.5,.5),1.4-.45*d,r.uniform(1.1,1.75),r.uniform(.11,.19),1.35,['#3a8a78','#4a72b8','#62a878','#6a5ab8','#3f9890'][i%5],7,.3,.5)
    b.done(); [ball(math.sin(i*2.4)*.7,1.05+.13*(i%4),math.cos(i*2.4)*.7,.055,'glow',['#ffe98a','#8ffff0'][i%2],seg=5) for i in range(3)]
def w_lamp_r(): # lantern on a bamboo rod
    CAPT[0]=1300; G('#a8a04a',chain([(0,0,0),(0,1.4,0),(.08,2.3,.02),(.4,2.85,.06),(.75,2.8,.1)],[.085,.075,.06,.045,.03]),'skin',.02,.045,ratio=.3,col2='#6a6a30'); G('#4a7a5a',[E(0,.03,0,.36,.14,.36)],'moss',.03,.06,ratio=.3,col2='#1f4a48'); lantern(.75,2.15,.1,.92,'#ff6a26'); G('#2a1a14',[C(.75,2.55,.1,.75,2.82,.1,.02),C(.75,1.72,.1,.75,1.4,.1,.035,.02)],'cloth',.005,.03); G('#ffc23a',[E(.75,1.38,.1,.06,.12,.06)],'cloth',.01,.03)
def w_arch_r(): # two bats and a log that counts who goes out
    CAPT[0]=5200
    for k in(-1,1): log(k*4.6,0,4.2,0,.5,'#8f5426','#4a240e',seg=16,face=(2.5,.6,.55,k*.1,0)); bat((k*3.0,6.6,.1*k),(k*-1.9,4.0,.35*k),2.6); lantern(k*2.7,3.35,.1,.95,'#ff6a26',2); G('#2a1a14',[C(k*2.7,3.75,.1,k*2.7,4.3,.1,.03)],'cloth',.005,.04); drum(k*5.3,.55,.9,.6,.5)
    G('#a9662f',[C(-5.3,4.55,0,5.3,4.55,0,.52)],'wood',.05,.11,ratio=.25,col2='#5a2c10'); [lathe([(0,-.02),(.5,0),(.52,-.06)],'wood','#e0b070',R=(0,0,-k*1.571),at=(k*5.32,4.55,0),seg=16) for k in(-1,1)]; [G('#d8b878',[lat for lat in chain([(k*4.6,4.55+math.cos(a)*.56,math.sin(a)*.56) for a in np.linspace(0,TAU,9)],[.07]*9)],'cloth',.01,.06,ratio=.3) for k in(-1,1)]
    G('#a9662f',[E(0,4.35,.52,.14,.24,.18),C(-.6,5.0,.42,.6,5.0,.42,.1)],'wood',.03,.06,ratio=.3,col2='#5a2c10'); mug(0,4.68,.42,.85,'#a9662f','wood','#6a3a12',.5,-.12,'#5a2c10',7)
def w_tower_r(): # the drummer, taller than anybody asked for
    CAPT[0]=8200; c,d='#a9662f','#5a2c10'; drum(0,.62,0,1.42,.62,pegs=14); G('#4a3428',[C(math.sin(a)*1.3,.0,math.cos(a)*1.3,math.sin(a)*1.45,.3,math.cos(a)*1.45,.16) for a in [i*1.257 for i in range(5)]],'wood',.02,.08,ratio=.3)
    s=1.72; Y0=1.25-1.45*s; q=lambda x,y,z: (x*s,Y0+y*s,z*s); f=[C(*q(0,3.02,.42),*q(0,2.66,.6),.07*s,.11*s),Mi(E(*q(.3,2.58,.36),.15*s,.13*s,.12*s),C(*q(.12,3.16,.46),*q(.38,3.2,.32),.06*s,.04*s)),C(*q(-.2,2.2,.47),*q(.2,2.2,.47),.05*s)]; G(c,[Y(0,1.2,Y0+3.6*s,0,.62*s,.52*s,.06),*f],'wood',.1,.055,cut=[(E(*q(k*.22,2.9,.53),.165*s,.165*s,.12*s),.05) for k in(-1,1)],col2=d,ratio=.3)
    y1=Y0+3.6*s; lathe([(.52*s,0),(.44*s,.02),(.34*s,.0),(.22*s,.025),(.1*s,.0),(0,.02)],'wood','#e0b070',at=(0,y1,0),seg=22,col2='#8a5426'); [ (eye(*q(k*.215,2.9,.41),.175*s,k*.12,0,'#ffb52a',.55,.24), lid(*q(k*.215,2.9,.41),.175*s,c,'wood',k*.12,0,.62,k*-.22,col2=d)) for k in(-1,1)]; G('#3a1210',[E(*q(0,2.38,.46),.24*s,.1*s,.12*s)],'mouth',.02,.05); [ball(*q((i-2.5)*.075,2.42-.012*abs(i-2.5),.565),.04*s,'bone','#fbf3dc',sy=1.4,sz=.5,seg=6) for i in range(6)]
    [lathe([(r*s,y-.07),(r*s+.05,y),(r*s,y+.07)],'plastic',cc,seg=26) for r,y,cc in((.615,1.5,'#e8402e'),(.612,1.72,'#ffc23a'),(.525,y1-.14,'#e8402e'))]; G(c,[C(-.95,2.6,0,-1.6,2.2,.35,.2,.17),C(-1.6,2.2,.35,-1.25,2.55,1.0,.17,.15),E(-1.22,2.6,1.08,.24),C(.95,2.6,0,1.65,2.15,.1,.2,.17),C(1.65,2.15,.1,1.45,2.7,.7,.17,.15),E(1.42,2.78,.78,.24)],'wood',.05,.06,ratio=.3,col2=d); bat((-1.12,2.2,1.18),(-1.75,4.6,.55),1.7)
    lantern(1.42,2.05,.95,.8,'#ff6a26'); G('#2a1a14',[C(1.42,2.4,.9,1.42,2.7,.8,.03)],'cloth',.005,.04); spin3(5.75,'#ff8a2a',.85,'gem')
def hut(h,w,seed,col='#8a5a34'): # hut on stilts: the windows are awake
    CAPT[0]=2800; r=rnd(seed); [log(x,0,h*.42,z,.14,'#6a4428','#33200f',False,8) for x in(-w*.8,w*.8) for z in(-1.2,1.2)]; y=h*.4; G(col,[B(0,y+.08,0,w+.35,.1,1.9,.04)],'wood',.01,.12,ratio=.2,col2='#4a2a14'); [G([col,'#7a4c2a','#96643a'][i%3],[C(-w,y+.3+.3*i,k*1.35,w,y+.3+.3*i,k*1.35,.165)],'wood',.005,.09,ratio=.25,col2='#4a2a14') for i in range(5) for k in(-1,1)]; [G(col,[C(k*w,y+.3+.3*i,-1.35,k*w,y+.3+.3*i,1.35,.165)],'wood',.005,.09,ratio=.25,col2='#4a2a14') for i in range(5) for k in(-1,1)]
    t=y+1.75; b=Blades()
    for l in range(4):
        for k in(-1,1):
            for i in range(9): x=(-1+2*i/8)*(w+.4)*(1-.16*l); b.leaf((x,t+.45*l+.3,k*(1.55-.42*l)*.62),(0 if k>0 else math.pi)+r.uniform(-.15,.15),-.25,1.15,.3,.75,['#b89a4a','#9a7c3a','#c8ac5c'][(i+l)%3],3,.12)
    b.done('cloth'); G('#8a6c30',[B(0,t+.6,0,w*.72,.75,.75,.2)],'cloth',.05,.12,ratio=.2); G('#7a5a28',[C(-w*.75,t+1.72,0,w*.75,t+1.72,0,.16)],'cloth',.02,.09,ratio=.3)
    for k in(-1,1): ball(k*w*.45,y+1.0,1.5,.34,'glow','#ffc24a',sz=.2,seg=14); ball(k*w*.45+.04,y+.96,1.57,.13,'eye','#2a0f06',sz=.25,seg=8); G('#5a3418',[B(k*w*.45,y+1.28,1.6,.44,.14,.06,.03,(.2,0,k*-.15))],'wood',.01,.06,ratio=.3)
    G('#1c0c08',[B(0,y+.42,1.5,.3,.32,.05,.08)],'eye',.01,.06,ratio=.3); [ball((i-1)*.19,y+.68,1.56,.08,'bone','#f4e4c0',sy=1.3,sz=.5,seg=6) for i in range(3)]; [G('#6a4428',[C(-.35,.3*j,1.75+.22*(h*.4/.3-j),.35,.3*j,1.75+.22*(h*.4/.3-j),.07)],'wood',.005,.06,ratio=.3) for j in range(1,int(h*.4/.3)+1)]; lantern(w+.25,y+1.1,1.55,.7,'#ff6a26')
def w_hut0(): hut(2.6,1.7,3)
def w_hut1(): hut(4.0,1.45,4,'#7a4a2c')
def w_big_r(): # old tree of the deep forest
    CAPT[0]=1700; G('#5a4638',chain([(0,0,0),(.1,1.6,0),(0,3.4,0)],[.75,.5,.42])+[C(0,.3,0,math.sin(i*1.257)*1.4,-.05,math.cos(i*1.257)*1.4,.3,.08) for i in range(5)],'bark',.15,.13,ratio=.25,col2='#2a2024'); L=[(0,4.8,0,1.7),(1.35,4.2,.2,1.1),(-1.35,4.3,-.2,1.1),(.1,4.1,1.2,1.05),(0,4.2,-1.2,1.1),(0,5.9,0,1.05)]; G('#1c4f50',[E(x,y,z,q*.92) for x,y,z,q in L],'moss',.3,.2,ratio=.2,col2='#122f42',disp=bump(.14,4)); leafcards(L,['#1f5f5a','#2c7a66','#4a9a78'],330,.75,19,fin='leaf'); mug(.05,2.1,.5,.62,'#5a4638','bark','#ffc24a',.5,.15,'#2a2024',teeth=5)
def w_big_b(): # umbrella pine of the coast
    CAPT[0]=1500; G('#9a6e42',chain([(0,0,0),(.25,1.7,0),(.1,3.6,0)],[.45,.3,.26])+[C(.1,3.3,0,k*1.1,4.3,.1*k,.16,.1) for k in(-1,1)],'bark',.1,.11,ratio=.25,col2='#6a4626'); L=[(0,4.7,0,1.35),(1.25,4.5,.2,1.0),(-1.25,4.55,-.2,1.0),(.1,4.5,1.15,.95),(0,4.5,-1.15,1.0)]; G('#2f7a3a',[E(x,y,z,q,q*.62,q) for x,y,z,q in L],'moss',.3,.17,ratio=.2,col2='#1c5a34',disp=bump(.1,5)); leafcards(L,['#3a8a3a','#5aa842','#8cc850'],300,.62,21,fin='leaf')
def w_tuft_r(): # grass of the deep forest
    CAPT[0]=170; b=Blades(); r=rnd(24); [b.leaf((math.sin(i*2.4)*.2,0,math.cos(i*2.4)*.2),i*2.4,1.3,r.uniform(.35,.62),.045,1.0,['#3f8a6a','#4f86a8','#62a878'][i%3],3,.3) for i in range(12)]; b.done()
def w_shroom(): CAPT[0]=700; shroom(0,0,.5,.36,'#8a4ae0','#8ffff0'); shroom(.45,.2,.28,.22,'#2f8ae0','#c8ffff'); shroom(-.35,.28,.22,.18,'#e8483a','#ffe9a0')
# --- the river ---
def w_cup(): # where the river comes from: the cup of the ballerina, tipped over, not sorry. Opens towards +Z
    CAPT[0]=7000; R=(1.12,0,0); W='#fffaf0'; at=(0,3.1,-1.2); M=rotm(R); P=lambda x,y,z: tuple(np.array(at)+M@np.array([x,y,z],float)); lathe([(0,-3.0),(1.7,-3.0),(1.9,-2.75),(1.75,-2.5),(2.9,-1.4),(3.7,.6),(3.95,2.6),(3.8,2.75),(3.6,2.6),(3.35,.8),(2.6,-1.0),(0,-1.9)],'plastic',W,at=at,R=R,seg=44,col2='#e8dcc8'); lathe([(3.72,.75),(3.86,.78),(3.98,1.75),(3.86,1.8)],'plastic',AZ,at=at,R=R,seg=44); [lathe([(3.6+.0*k,y-.06),(3.82+.07*k,y),(3.6,y+.06)],'gold','#ffc93a',at=at,R=R,seg=44) for k,y in((-.6,.55),(2.8,2.05))]
    for i in range(22): a=i*TAU/22; G('#ffc52e',[E(*P(math.sin(a)*3.98,1.27,math.cos(a)*3.98),.22,.22,.22)],'plastic',.01,.12,ratio=.3)
    G(W,[C(*P(*p),*P(*q),.34) for p,q in zip([(3.6,1.5,0),(4.9,1.3,0),(5.4,.1,0),(4.6,-1.1,0)],[(4.9,1.3,0),(5.4,.1,0),(4.6,-1.1,0),(2.9,-1.1,0)])],'plastic',.2,.13,ratio=.3)
    for k in(-1,1): e=P(k*1.25,-.1,-3.55); eye(*e,.62,math.pi*0+k*.2,.35,'#5a3418',.6,.3); lid(*e,.62,'#ffd8d0','skin',k*.2,.35,.62,k*-.12); [cone((e[0]+k*(.1+.2*i),e[1]+.5,e[2]+.45),(e[0]+k*(.25+.28*i),e[1]+.95-.08*i,e[2]+.62),.05,'eye','#1a1012',4) for i in range(3)]
    G('#e8324a',[E(*P(k*.3,-1.45,-2.95),.42,.2,.22) for k in(-1,1)]+[E(*P(0,-1.75,-2.7),.5,.2,.22)],'skin',.06,.1,ratio=.3); G('#a86a36',[E(0,.62,.5,3.0,.3,2.5),E(0,.5,2.4,2.5,.42,1.3),E(0,.1,3.2,2.3,.62,.8)],'skin',.3,.13,ratio=.2,col2='#8a5228'); G('#f6e2c2',[E(math.sin(a)*2.2,.86+.05*(i%2),1.0+math.cos(a)*1.5,.5,.1,.36) for i,a in enumerate([k*.9 for k in range(7)])],'bone',.12,.1,ratio=.25)
def w_cookie(): # the bank of the river
    CAPT[0]=420; r=rnd(7); G('#d8964a',[E(0,.0,0,.62,.2,.62)],'peel',.05,.06,ratio=.3,col2='#a8642a',disp=bump(.03,9)); [ball(math.sin(i*2.4)*.13*math.sqrt(i+1),.17,math.cos(i*2.4)*.13*math.sqrt(i+1),.07,'skin','#4a2412',sy=.7,seg=5) for i in range(8)]
def w_croiss(): # croissant
    CAPT[0]=700; G('#dc9238',[E(math.sin(a)*.5,.16,math.cos(a)*.5-.2,.13+.13*math.cos(a*.85),.15+.12*math.cos(a*.85),.17+.05*math.cos(a),(0,a,0)) for a in np.linspace(-1.75,1.75,8)],'peel',.05,.045,ratio=.3,col2='#a85c1c'); 
def w_sugar(): # sugar cube and a marshmallow, both floating
    CAPT[0]=260; G('#ffffff',[B(0,0,0,.24,.2,.24,.05,(.1,.4,.12))],'stone',.01,.06,ratio=.3,col2='#e8e2dc')
def w_bean(): CAPT[0]=160; G('#5a2f16',[E(0,0,0,.24,.13,.16)],'skin',.02,.04,ratio=.3,col2='#33180a',cut=[(C(-.3,.14,0,.3,.14,0,.03),.03)])
def w_plinth(): # stand for the statues
    CAPT[0]=900; lathe([(0,0),(1.9,0),(1.95,.15),(1.75,.3),(1.6,.42),(1.55,1.3),(1.7,1.42),(1.78,1.6),(1.65,1.7),(0,1.72)],'stone','#e8dcc0',seg=8,col2='#b8a47c'); [star(math.sin(i*TAU/8+.39)*1.5,.88,math.cos(i*TAU/8+.39)*1.5,.28,'gold','#ffc93a',.06,(0,i*TAU/8+.39,0)) for i in range(8)]
