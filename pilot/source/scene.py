"""Blender 4.3: coherent educational street, not a surveyed site reconstruction.
Run: blender -b --python pilot/source/scene.py -- 2048 16
Use 8192 64 for the deliverable. All geometry uses metres.
"""
import bpy, math, random, sys, os, json
from mathutils import Vector
from math import sin,cos,pi
random.seed(21)
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
WIDTH=int(args[0]) if args else 2048
SAMPLES=int(args[1]) if len(args)>1 else 16
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,color,rough=.75,noise=0,scale=35,metal=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if noise:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=3
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=noise;b.inputs['Distance'].default_value=.025
        m.node_tree.links.new(t.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*(v*.6 for v in color),1);ramp.color_ramp.elements[1].color=(*color,1)
        m.node_tree.links.new(t.outputs['Fac'],ramp.inputs[0]);m.node_tree.links.new(ramp.outputs[0],p.inputs['Base Color'])
    return m
concrete=mat('Aged concrete',(.51,.50,.45),noise=.5,scale=65)
wood=mat('Weathered treated timber',(.24,.16,.09),noise=.7,scale=12)
white=mat('Warm painted metal',(.76,.77,.72),noise=.12)
steel=mat('Galvanized steel',(.42,.45,.43),.44,.18,35,.65)
dark=mat('Weathered iron',(.035,.041,.036),.66,.3,40,.5)
cable=mat('Cable jacket',(.012,.015,.013),.55)
rubber=mat('Insulator',(.16,.18,.16),.4)
yellow=mat('Worn yellow marking',(.67,.43,.045),.9,.3)
grass=mat('Grass base',(.14,.20,.045),noise=.8,scale=160)
roof=mat('Roof gravel',(.31,.32,.29),noise=.85,scale=120)
glass=mat('Window glass',(.09,.15,.17),.18,metal=.25)
leaves=[mat('Leaf '+str(i),c,.82) for i,c in enumerate([(.08,.16,.028),(.14,.23,.045),(.19,.26,.055),(.055,.13,.027)])]
asphalt=mat('Asphalt',(.22,.23,.23),.96)
n=asphalt.node_tree.nodes;l=asphalt.node_tree.links;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(ROOT,'source/asphalt.png'))
tc=n.new('ShaderNodeTexCoord');sc=n.new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[3].default_value=1.2;l.new(tc.outputs['Object'],sc.inputs[0]);l.new(sc.outputs[0],t.inputs['Vector'])
p=n.get('Principled BSDF');mul=n.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.inputs[2].default_value=(.3,.3,.3,1);l.new(t.outputs['Color'],mul.inputs[1]);l.new(mul.outputs[0],p.inputs['Base Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.5;b.inputs['Distance'].default_value=.012;l.new(t.outputs['Color'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
def cube(name,loc,size,m,bevel=0):
    verts=[(loc[0]+a*size[0]/2,loc[1]+b*size[1]/2,loc[2]+c*size[2]/2) for a,b,c in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]];mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)]);o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    if bevel:
        q=o.modifiers.new('Soft manufactured edges','BEVEL');q.width=bevel;q.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o
def rod(name,a,b,r,m,r2=None,vertices=12):
    a,b=Vector(a),Vector(b);d=b-a;q=d.to_track_quat('Z','Y');r2=r if r2 is None else r2
    verts=[q@Vector((rr*cos(2*pi*i/vertices),rr*sin(2*pi*i/vertices),z))+a for z,rr in [(0,r),(d.length,r2)] for i in range(vertices)]
    faces=[(i,(i+1)%vertices,(i+1)%vertices+vertices,i+vertices) for i in range(vertices)]+[tuple(reversed(range(vertices))),tuple(range(vertices,2*vertices))]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def wire(name,points,r,m):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
    for p,v in zip(s.points,points):p.co=(*v,1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def leafmesh(name,centers,m):
    verts=[];faces=[]
    for x,y,z,sz in centers:
        a=random.random()*2*pi;u=Vector((cos(a),sin(a),random.uniform(-.35,.35)))*sz;v=Vector((-sin(a),cos(a),random.uniform(-.2,.2)))*sz*.36;c=Vector((x,y,z));k=len(verts)
        verts.extend([c-u,c+v+Vector((0,0,sz*.12)),c+u,c-v]);faces.append((k,k+1,k+2,k+3))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.materials.append(m);o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);return o
cube('Terrain',(0,0,-.16),(250,320,.2),grass)
cube('Continuous road',(0,0,-.045),(10.4,300,.09),asphalt)
for x in [-.12,.12]:cube('Centerline',(x,0,.003),(.095,300,.005),yellow)
for side in [-1,1]:
    cube('Gutter',(side*5.15,0,.025),(.55,300,.06),concrete)
    cube('Curb',(side*5.47,0,.10),(.16,300,.20),concrete,.025)
    for y in range(-140,150,2):cube('Sidewalk slab',(side*7.2,y,.09),(1.6,1.985,.16),concrete,.012)
    for y in range(-100,111,19):
        # A connected driveway from roadway to house.
        cube('Driveway',(side*10.8,y+6,.10),(10.4,3.2,.13),concrete,.02)
        housemat=mat('Stucco',random.choice([(.64,.59,.46),(.72,.69,.56),(.59,.64,.58),(.68,.55,.45)]),noise=.09,scale=75)
        cube('House',(side*16.8,y,1.65),(10,11,3.2),housemat,.035)
        cube('Roof fascia',(side*16.8,y,3.3),(10.6,11.6,.24),white,.025)
        cube('Roof',(side*16.8,y,3.44),(10.5,11.5,.05),roof)
        front=side*11.75
        for dy in [-3.5,2.8]:
            cube('Window frame',(front,y+dy,1.85),(.13,2,1.4),white,.015)
            cube('Window',(front-side*.08,y+dy,1.85),(.025,1.82,1.24),glass)
            for zz in [1.4,1.7,2.,2.3]:cube('Window louver',(front-side*.105,y+dy,zz),(.04,1.8,.025),steel)
            for yy in [-.65,0,.65]:rod('Security grille',(front-side*.18,y+dy+yy,1.18),(front-side*.18,y+dy+yy,2.52),.012,white)
        cube('Door',(front-side*.08,y-.1,1.15),(.12,1.05,2.15),white,.02)
        cube('Porch canopy',(front-side*.7,y,2.8),(1.7,2.2,.14),white,.02)
        cube('Porch step',(front-side*.7,y,.18),(1.5,2,.28),concrete,.02)
        for yy in [-1,1]:rod('Porch column',(front-side*1.3,y+yy,.22),(front-side*1.3,y+yy,2.8),.045,white)
        # Low chain-link fence, real mesh rather than a painted billboard.
        for yy in [y-5.4,y-2.7,y,y+2.7,y+5.4]:rod('Fence post',(side*8.4,yy,.1),(side*8.4,yy,1.35),.025,steel)
        rod('Fence top',(side*8.4,y-5.4,1.3),(side*8.4,y+5.4,1.3),.022,steel)
        for i in range(68):
            yy=y-5.4+i*.16
            for sign in [-1,1]:
                end=yy+sign*.6
                if y-5.4<=end<=y+5.4:rod('Fence mesh',(side*8.4,yy,.12),(side*8.4,end,1.3),.0022,steel,vertices=4)
print('BUILDINGS_READY',flush=True)
def tree(x,y,seed):
    random.seed(seed);h=random.uniform(5.5,7.2);rod('Tree trunk',(x,y,.1),(x+.18,y,h*.63),.24,wood,.12)
    centers=[[] for _ in leaves]
    for j in range(11):
        a=j*2.4;tip=Vector((x+cos(a)*random.uniform(1.5,2.8),y+sin(a)*random.uniform(1.5,2.8),h+random.uniform(-1,1)))
        rod('Branch',(x,y,h*.48),tip,.07,wood,.012)
        for k in range(1800):
            v=Vector((random.gauss(0,.73),random.gauss(0,.73),random.gauss(0,.48)))+tip
            centers[k%4].append((*v,random.uniform(.12,.24)))
    for i,c in enumerate(centers):leafmesh('Broadleaf crown',c,leaves[i])
def palm(x,y,seed):
    random.seed(seed);h=random.uniform(7,10);rod('Palm trunk',(x,y,0),(x+.25,y,h),.22,wood,.14)
    for z in range(int(h*6)):rod('Palm growth ring',(x+.25*(z/6/h),y,z/6),(x+.25*(z/6/h),y,z/6+.025),.23-(z/6/h)*.07,concrete)
    pv=[];pf=[]
    for j in range(20):
        a=2*pi*j/16;length=random.uniform(2.7,3.8);points=[]
        for k in range(22):
            t=k/21;points.append((x+.25+cos(a)*length*t,y+sin(a)*length*t,h+1.2*sin(t*pi)-1.1*t))
        wire('Frond stem',points,.012,leaves[1])
        for k in range(2,48):
            t=k/48;p=(x+.25+cos(a)*length*t,y+sin(a)*length*t,h+1.2*sin(t*pi)-1.1*t)
            for side in [-1,1]:
                end=(p[0]+side*-sin(a)*.62*sin(pi*t),p[1]+side*cos(a)*.62*sin(pi*t),p[2]-.28)
                # thin tapered frond leaflets
                start=Vector(p);tip=Vector(end)+Vector((cos(a)*.28,sin(a)*.28,-.12));mid=(start+tip)/2;w=Vector((cos(a),sin(a),0))*.035;idx=len(pv);pv.extend([start,mid+w,tip,mid-w]);pf.append((idx,idx+1,idx+2,idx+3))
    mesh=bpy.data.meshes.new('Palm fronds');mesh.from_pydata(pv,[],pf);mesh.materials.append(leaves[1]);obj=bpy.data.objects.new('Palm fronds',mesh);bpy.context.collection.objects.link(obj)
for side in [-1,1]:
    for i,y in enumerate(range(-87,108,19)):
        tree(side*10.0,y+4,100+i+(side+1)*40)
        if i%2==0:palm(side*9.3,y-5,200+i)
print('TREES_READY',flush=True)
for y in [-55,-23,9,41,73,105]:
    x=6.15;rod('OH utility pole',(x,y,0),(x,y,10.5),.19,wood,.12,20)
    cube('Power crossarm',(x,y,9.8),(2.5,.16,.18),wood,.015)
    for dx in [-1,0,1]:
        rod('Insulator pin',(x+dx,y,9.85),(x+dx,y,10.22),.025,steel)
        for z in [9.96,10.04,10.12]:rod('Insulator disc',(x+dx,y,z),(x+dx,y,z+.05),.09,rubber)
    rod('Telco support bolt',(x-.25,y,6.4),(x+.25,y,6.4),.022,steel)
    for z in [6.3,6.6,9.6]:wire('Pole band',[(x+.19*cos(a),y+.19*sin(a),z) for a in [i*2*pi/32 for i in range(33)]],.014,steel)
    if y<105:
        for dx,height,sag in [(-1,10.2,.65),(0,10.2,.65),(1,10.2,.65),(-.24,6.4,.45)]:
            wire('Continuous OH span',[(x+dx,y+32*t,height-4*sag*t*(1-t)) for t in [i/64 for i in range(65)]],.014 if height>9 else .026,cable)
    if y==9:
        rod('OH fiber splice closure',(x-.24,y-2.4,6.28),(x-.24,y-1.6,6.28),.13,dark,vertices=32)
        for yy in [-2.3,-2.2,-1.8,-1.7]:rod('Closure ribs',(x-.24,y+yy,6.28),(x-.24,y+yy+.025,6.28),.14,dark)
        wire('Fiber slack loop',[(x-.24,y-3.4+.48*cos(a),5.89+.48*sin(a)) for a in [i*2*pi/96 for i in range(97)]],.03,cable)
        rod('Riser conduit',(x-.22,y,0),(x-.22,y,6.35),.055,steel)
        for zz in [1,2,3,4,5]:cube('Riser bracket',(x-.2,y,zz),(.18,.2,.035),steel)
for y in [-45,19,83]:
    x=-6.1;rod('Streetlight pole',(x,y,0),(x,y,7.7),.10,steel,.055)
    wire('Streetlight arm',[(x+2*t,y,7.7+.45*sin(t*pi/2)) for t in [i/16 for i in range(17)]],.045,steel)
    cube('Luminaire',(x+2.15,y,8.12),(.7,.3,.16),white,.07)
# Visible UG access features. No inferred underground network.
cube('Inlet recess',(5.12,5,.064),(.52,1.05,.05),dark)
for y in [4.52+i*.10 for i in range(11)]:cube('Drain grate',(5.12,y,.098),(.48,.035,.035),dark,.004)
cube('Handhole rim',(6.15,3,.11),(.85,1.15,.16),concrete,.04)
cube('Handhole lid',(6.15,3,.20),(.72,1.02,.025),concrete,.018)
for y in [2.65,3.35]:cube('Lid recess',(6.15,y,.216),(.16,.025,.01),dark)
cube('Water meter box',(-6.3,6,.12),(.42,.65,.1),concrete,.03)
cube('Meter lid',(-6.3,6,.18),(.33,.54,.025),dark,.015)
hydrant=mat('Hydrant yellow paint',(.7,.43,.035),.48,.2)
rod('Hydrant',(-6.15,3,.13),(-6.15,3,.90),.13,hydrant,vertices=24)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=.15,location=(-6.15,3,.91));bpy.context.object.data.materials.append(hydrant)
rod('Hydrant nozzle',(-6.45,3,.69),(-5.85,3,.69),.09,hydrant)
rod('Manhole cover',(1.6,6,.004),(1.6,6,.025),.35,dark,vertices=64)
for i in range(7):
    for j in range(7):
        xx=(i-3)*.07;yy=(j-3)*.07
        if xx*xx+yy*yy<.09:cube('Lid tread',(1.6+xx,6+yy,.03),(.032,.032,.01),steel)
# Groundcover blades near camera, batched into few meshes.
random.seed(444)
for side in [-1,1]:
    centers=[]
    for i in range(12000):
        x=side*random.uniform(5.6,6.35);y=random.uniform(-18,30);centers.append((x,y,.17,random.uniform(.025,.07)))
    leafmesh('Verge groundcover',centers,leaves[1])
camloc=(3.6,0,1.75)
bpy.ops.object.camera_add(location=camloc,rotation=(pi/2,0,0));cam=bpy.context.object;cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR';bpy.context.scene.camera=cam
world=bpy.data.worlds.new('Florida daylight');world.use_nodes=True;bpy.context.scene.world=world
sky=world.node_tree.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=math.radians(43);sky.sun_rotation=math.radians(128);sky.air_density=1.1;sky.dust_density=.5;sky.sun_size=math.radians(.6)
world.node_tree.links.new(sky.outputs[0],world.node_tree.nodes['Background'].inputs[0]);world.node_tree.nodes['Background'].inputs[1].default_value=.22;sky.sun_disc=False
bpy.ops.object.light_add(type='SUN',rotation=(.5,-.6,-.6));bpy.context.object.data.energy=2.1;bpy.context.object.data.angle=.025
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=SAMPLES;scene.cycles.use_denoising=False;scene.cycles.max_bounces=5;scene.cycles.transparent_max_bounces=4
scene.render.threads_mode='FIXED';scene.render.threads=8;scene.render.resolution_x=WIDTH;scene.render.resolution_y=WIDTH//2;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.3
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=95;scene.render.filepath=os.path.join(ROOT,'panorama.jpg')
assets=[('OH-01','OH Utility Pole','Power',(6.15,9,7.2)),('OH-02','OH Fiber Splice Closure','Telco',(5.91,7,6.28)),('OH-03','OH Fiber Slack Loop','Telco',(5.91,5.6,5.89)),('UG-01','Storm Drain Inlet','Stormwater',(5.12,5,.10)),('UG-02','Access Cover','Unverified',(6.15,3,.22)),('WT-01','Fire Hydrant','Water',(-6.15,3,.8)),('WT-02','Water Meter Box','Water',(-6.3,6,.18)),('LT-01','Streetlight Pole','Power',(-6.1,19,6)),('UG-03','Manhole Cover','Unverified',(1.6,6,.03))]
data=[]
for id,name,category,pos in assets:
    dx,dy,dz=[pos[i]-camloc[i] for i in range(3)];yaw=math.atan2(dx,dy);pitch=math.atan2(dz,math.hypot(dx,dy))
    data.append(dict(id=id,name=name,category=category,x=50+yaw/2/pi*100,y=50-pitch/pi*100))
with open(os.path.join(ROOT,'assets.json'),'w') as f:json.dump(data,f,indent=2)
print('SCENE_READY',len(bpy.data.objects),flush=True)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/fielding-pilot.blend')
bpy.ops.render.render(write_still=True)
