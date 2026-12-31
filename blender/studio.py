"""Build desk hardware in metres, export local pivots for the interactive studio."""
import bpy as b
from pathlib import Path
from math import pi,sin,cos
D=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
def mat(name,hex,metal,rough):
 m=b.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=[(v/255)**2.2 for v in bytes.fromhex(hex)]+[1]
 bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 return m
al=mat('Space grey','989AA0',.78,.29)
steel=mat('Diamond cut','D3D5DA',.91,.14)
carbon=mat('Graphite','222326',.25,.38)
rubber=mat('Silicone','111116',.01,.66)
lacquer=mat('Piano black','161619',.28,.16)
glass=mat('Camera glass','12344A',.42,.09)
ceramic=mat('Bone china','F9F4EA',.04,.19)
gold=mat('Rolled rim','CBA068',.79,.21)
parts=[]
def finish(o,m):
 o.data.materials.append(m);parts.append(o)
 for p in o.data.polygons:p.use_smooth=True
 return o
def box(x,y,z,w,h,d,r,m):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 bev=o.modifiers.new('Roundover','BEVEL');bev.width=r;bev.segments=5;bev.harden_normals=True
 o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return finish(o,m)
def ball(x,y,z,w,h,d,m):
 b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=1,location=(x,-z,y))
 o=finish(b.context.object,m);o.scale=(w,d,h)
 return o
def surface(rows,m):
 verts=sum(rows,[]);n=len(rows[0]);faces=[]
 for j in range(len(rows)-1):
  for i in range(n):
   a=j*n+i;c=j*n+(i+1)%n;faces.append((a,c,c+n,a+n))
 data=b.data.meshes.new(m.name);data.from_pydata(verts,[],faces);data.update()
 obj=b.data.objects.new(m.name,data);b.context.collection.objects.link(obj)
 return finish(obj,m)
def lathe(points,m):
 surface([[(r*cos(i*pi/64),r*sin(i*pi/64),z) for i in range(128)] for r,z in points],m)
def group(name):
 b.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 b.context.view_layer.objects.active=parts[0]
 b.ops.object.convert(target='MESH');b.ops.object.join()
 o=b.context.object;o.name=name
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 parts.clear()
# Laptop lower case, milled step, speaker perforations, hinge, thumb recess
box(0,.0055,0,.36,.011,.25,.0054,al)
box(0,.0107,0,.359,.001,.249,.00049,steel)
box(0,.0114,0,.358,.0008,.248,.00037,al)
box(0,.0118,-.042,.337,.001,.138,.0004,carbon)
box(0,.0119,.076,.124,.0006,.07,.00029,rubber)
box(0,.0123,.076,.122,.0005,.068,.00024,al)
box(0,.009,.124,.067,.004,.002,.0009,carbon)
box(0,.012,-.119,.303,.008,.012,.003,rubber)
for s in [-1,1]:
 for i in range(24):box(s*.173,.01186,-.096+.0046*i,.005,.00025,.001,.0001,carbon)
 for z in [-.088,-.068]:box(s*.1799,.006,z,.0005,.003,.01,.00022,rubber)
group('Notebook')
box(0,.125,-.0006,.36,.25,.007,.0034,al)
box(0,.125,.003,.358,.248,.002,.00097,lacquer)
box(0,.244,.004,.036,.01,.001,.00049,carbon)
ball(0,.244,.0046,.002,.002,.00042,glass)
group('Display')
# C200 shell, ribbed cooling grille and polished reveal
box(0,-.008,-.097,.935,.678,.082,.039,carbon)
box(0,0,-.042,.956,.679,.035,.016,steel)
box(0,.001,-.008,.955,.676,.044,.021,lacquer)
box(0,.023,.017,.916,.519,.007,.0034,steel)
box(0,.023,.026,.901,.505,.012,.005,carbon)
for i in range(54):box(-.345+i*.013,.29,-.138,.006,.052,.002,.0009,rubber)
group('AllInOne')
box(0,.4,-.004,.4,.66,.025,.012,carbon)
box(0,.4,.008,.398,.658,.004,.0019,steel)
box(0,.4,.01,.396,.656,.004,.00195,lacquer)
ball(.165,.081,.012,.0016,.0016,.001,glass)
group('Portrait')
# Sculpted domed mouse, elastomer wheel
for upper in [False,True]:
 rows=[]
 for j in range(21):
  a=j*pi/40
  rows.append([(.034*cos(a)*cos(t)*(1+.066*sin(t)),.056*cos(a)*sin(t),(.005+.023*sin(a) if upper else .005-.005*sin(a))) for t in [i*pi/40 for i in range(80)]])
 surface(rows if upper else rows[::-1],ceramic if upper else carbon)
ball(0,.0264,-.019,.0033,.004,.01,rubber)
box(0,.026,-.018,.00065,.001,.029,.0003,carbon)
group('Mouse')
lathe([(.00001,.0004),(.039,.0004),(.04,.0001),(.045,.0001),(.047,.001),(.062,.002),(.078,.009),(.079,.011),(.0787,.012),(.076,.0124),(.063,.006),(.055,.004),(.00001,.004)],ceramic)
lathe([(.0789,.0107),(.0791,.0111),(.0789,.0116)],gold)
group('Saucer')
# Stoneware, 94 mm high. Separate glaze, foot ring and inner liner.
stone=mat('Oat glaze','AF9276',0,.23)
foot=mat('Unglazed porcelain','C8B698',0,.74)
cream=mat('Liner','CAAC8C',0,.19)
profile=[(.00001,-.044),(.024,-.044),(.029,-.045),(.031,-.0468),(.034,-.047),(.037,-.047),(.041,-.046),(.044,-.0445),(.047,-.042),(.0495,-.038),(.051,-.033),(.0517,-.027),(.0519,-.02),(.0515,-.012),(.0503,.001),(.0485,.017),(.0465,.030),(.0448,.038),(.0434,.042),(.042,.0446),(.0407,.0461),(.0395,.0468)]
lathe(profile,stone)
# Cylindrical coordinates keep the printed artwork centred across the belly.
body=parts[-1].data
uv=body.uv_layers.new(name='Artwork')
for face in body.polygons:
 for k,idx in enumerate(face.loop_indices):
  row,col=divmod(body.loops[idx].vertex_index,128)
  if col==0 and k in [1,2]:col=128
  uv.data[idx].uv=(col/128+.25,1-(profile[row][1]+.047)/.095)
group('Mug')
lathe([profile[-1],(.0387,.047),(.038,.0469),(.0374,.0464),(.037,.0456),(.0369,.0446),(.0375,.042),(.039,.039),(.041,.034),(.043,.026),(.046,.003),(.047,-.016),(.047,-.027),(.045,-.034),(.042,-.037),(.037,-.039),(.00001,-.039)],cream)
lathe([(.031,-.0468),(.034,-.0471),(.037,-.0471),(.041,-.046)],foot)
# Swept elliptical handle with widened attachment pads.
rows=[]
for j in range(81):
 t=j/80;u=pi*t
 x=-.042-.006*t-.037*sin(u);z=.008+.019*cos(u)+.002*sin(2*u)
 dx=-.006/pi-.037*cos(u);dz=-.019*sin(u)+.004*cos(2*u)
 length=(dx*dx+dz*dz)**.5
 r=.0052+.0065*abs(cos(u))**23
 rows.append([(x+dz/length*r*cos(a),r*1.27*sin(a),z-dx/length*r*cos(a)) for a in [2*pi*i/32 for i in range(32)]])
surface(rows,stone)
for side in (-1,1):
 rows=[]
 for height,r in [(.04,.0056),(.044,.005),(.047,.0048),(.05,.0048),(.054,.0041),(.058,.0028),(.0598,.0018),(.0606,.0009),(.0608,.0001)]:
  rows.append([(side*(.016+(height-.045)*.09)+r*cos(a),-.035+r*.85*sin(a),height) for a in [i*pi/20 for i in range(40)]])
 surface(rows,stone)
group('MugTrim')

# Wavy glaze conforms to the baked ring
for iced in [False,True]:
 rows=[]
 for j in range(49):
  row=[];v=j/48
  for i in range(152):
   a=i*pi/76;drip=(.5+.5*sin(13*a+1.6*sin(4*a)))**5
   b0=.23-(.69+.35*sin(5*a))*drip-.13*cos(7*a)
   t=b0+(3.04+.26*sin(8*a)-b0)*v if iced else v*2*pi
   r=.019+.00085*sin(5*a)+.00046*sin(13*a-2*t)
   r+=.0022*min(1,min(v,1-v)*16)**.45-.00038 if iced else .00032*sin(a*51+t*11)*cos(t*17)+.00022*sin(33*a+8*t)
   u=.034+.00085*cos(a*3)+r*cos(t)
   row.append((u*cos(a),u*sin(a),.94*r*sin(t)-.00045*sin(a*4)))
  rows.append(row)
 surface(rows,mat('Strawberry','F389A2',0,.245) if iced else mat('Brioche','CB742E',0,.79))
 group('Glaze' if iced else 'Bun')
b.ops.export_scene.gltf(filepath=str(D.parent/'public/models/Studio.glb'),export_format='GLB',export_yup=True)
for name,xyz in {'Mug':(-.351,-.19,.829),'MugTrim':(-.351,-.19,.829),'Display':(.78,.09,.794),'Notebook':(.78,-.035,.782),'AllInOne':(0,.22,1.188),'Portrait':(-.74,.15,.775),'Mouse':(.32,-.1,.782),'Saucer':(-.21,-.26,.782),'Bun':(-.21,-.26,.804),'Glaze':(-.21,-.26,.804)}.items():
 o=b.data.objects[name];o.location=xyz
 if name=='Display':o.rotation_euler.x=-.24
b.ops.wm.save_as_mainfile(filepath=str(D/'Studio.blend'),compress=True)
