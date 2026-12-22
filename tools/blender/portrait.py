"""python portrait.py <glb dir> <out dir> <ids...>: studio portraits of the finished heroes (transparent PNG, 512 px)."""
import bpy,sys,os,math,numpy as np
from mathutils import Vector
CAM={} # id: (zoom, up, yaw)
def shot(glb,out,cam=(1,0,.42),size=512):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.world=bpy.data.worlds.new('w'); ms=[o for o in s.objects if o.type=='MESH' and len(o.data.vertices)>500]
    bb=np.concatenate([np.array([o.matrix_world@v.co for v in o.data.vertices]) for o in ms]); lo,hi=np.percentile(bb,1,axis=0),np.percentile(bb,99,axis=0); h=hi[2]-lo[2]; w=max(hi[0]-lo[0],(hi[1]-lo[1])*.6); c=(lo+hi)/2; z,up,yaw=cam; at=Vector((c[0],c[1],c[2]+h*(.03+up))); d=max(h*1.2,w*1.12)/z
    aim=lambda o,t: setattr(o,'rotation_euler',(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()); cd=bpy.data.cameras.new('c'); cd.lens=70; co=bpy.data.objects.new('c',cd); s.collection.objects.link(co); f=d*70/36; pt=.14; co.location=(at[0]+math.sin(yaw)*math.cos(pt)*f,at[1]-math.cos(yaw)*math.cos(pt)*f,at[2]+math.sin(pt)*f); aim(co,at); s.camera=co; k=max(h,w)/3.2
    for p,e,cc,sz in(((3.6,-5.2,4.6),760,(1,.9,.76),2.6),((-5,-4,1.5),150,(.6,.74,1),4),((-4,5,5),1000,(.4,.75,1),1.5),((5,4,4),850,(1,.48,.2),1.5)): ld=bpy.data.lights.new('l','AREA'); ld.energy=e*k*k; ld.color=cc; ld.size=sz*k; o=bpy.data.objects.new('l',ld); s.collection.objects.link(o); o.location=[at[i]+p[i]*1.1*k for i in range(3)]; aim(o,at)
    s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.2,.23,.32,1); r=s.render; r.film_transparent=True; r.resolution_x=r.resolution_y=size; s.cycles.samples=24; s.cycles.use_denoising=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy'; s.view_settings.exposure=.35; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=out; bpy.ops.render.render(write_still=True)
for n in sys.argv[3:]: shot(f'{sys.argv[1]}/{n}.glb',f'{sys.argv[2]}/{n}.png',CAM.get(n,(1,0,.42)))
