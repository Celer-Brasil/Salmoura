"""Fonte dos tres rigs. Executar numa cena vazia (Blender / ZCode MCP)."""
import bpy
import math
from mathutils import Vector

BODY = [("quadril", None, (0, 0, 0.93)), ("ventre", "quadril", (0, 0, 0.10)), ("peito", "ventre", (0, 0, 0.20)),
        ("cabeca", "peito", (0.01, 0, 0.27)),
        ("bracoE", "peito", (0, 0.19, 0.19)), ("anteE", "bracoE", (0, 0, -0.27)), ("maoE", "anteE", (0, 0, -0.24)),
        ("bracoD", "peito", (0, -0.19, 0.19)), ("anteD", "bracoD", (0, 0, -0.27)), ("maoD", "anteD", (0, 0, -0.24)),
        ("coxaE", "quadril", (0, 0.095, -0.03)), ("canelaE", "coxaE", (0, 0, -0.42)), ("peE", "canelaE", (0, 0, -0.40)),
        ("coxaD", "quadril", (0, -0.095, -0.03)), ("canelaD", "coxaD", (0, 0, -0.42)), ("peD", "canelaD", (0, 0, -0.40))]


class Rig:
    def __init__(self, name, bones):
        arm = bpy.data.armatures.new(name)
        self.rig = bpy.data.objects.new(name, arm)
        bpy.context.collection.objects.link(self.rig)
        bpy.context.view_layer.objects.active = self.rig
        bpy.ops.object.mode_set(mode='EDIT')
        self.origin = {}
        for bone, parent, offset in bones:
            b = arm.edit_bones.new(bone)
            p = self.origin.get(parent, Vector()) + Vector(offset)
            self.origin[bone] = p
            b.head, b.tail = p, p + Vector((0, .09, 0))
            if parent:
                b.parent = arm.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        self.vertices, self.groups, self.faces, self.colors = [], [], [], []

    def part(self, bone, pts, faces):
        start = len(self.vertices)
        for p in pts:
            self.vertices.append(self.origin[bone] + Vector(p))
            self.groups.append(bone)
        for loop, color in faces:
            self.faces.append(tuple(i + start for i in loop))
            self.colors.append(color)

    def band(self, bone, rings, colors, n=5, caps=''):
        # Aneis da base ao topo. Um gomo central aponta para a frente.
        pts, faces = [], []
        for z, x, rx, ry in rings:
            for i in range(n):
                a = (2*i-1)*math.pi/n
                pts.append((x + rx*math.cos(a), ry*math.sin(a), z))
        for r, c in enumerate(colors):
            for i in range(n):
                a, b = n*r+i, n*r+(i+1)%n
                faces.append(((a,b,b+n,a+n), c[i] if isinstance(c, list) else c))
        if 'b' in caps:
            faces.append((tuple(reversed(range(n))), self.colorsafe(colors[0])))
        if 't' in caps:
            faces.append((tuple(range(len(pts)-n,len(pts))), self.colorsafe(colors[-1])))
        self.part(bone, pts, faces)

    @staticmethod
    def colorsafe(c):
        return c[0] if isinstance(c, list) else c

    def spine(self, bone, base, tip, w, color):
        p, q = Vector(base), Vector(tip)
        axis = (q-p).normalized()
        a = axis.orthogonal().normalized()*w
        b = axis.cross(a)
        tri = [p + math.cos(t)*a + math.sin(t)*b for t in (0, 2.0944, 4.1888)]
        self.part(bone, tri+[q], [((i,(i+1)%3,3),color) for i in range(3)])

    def finish(self):
        mesh = bpy.data.meshes.new(self.rig.name + '_pele')
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        obj = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = self.rig
        mod = obj.modifiers.new('Rig', 'ARMATURE')
        mod.object = self.rig
        for name in self.origin:
            group = obj.vertex_groups.new(name=name)
            group.add([i for i,g in enumerate(self.groups) if g == name], 1, 'REPLACE')
        colors = list(dict.fromkeys(self.colors))
        for c in colors:
            key = ('luz_' if c > 0xffffff else 'tinta_') + '%06x' % (c & 0xffffff)
            mat = bpy.data.materials.get(key) or bpy.data.materials.new(key)
            mat.diffuse_color = [((c >> s & 255)/255)**2 for s in (16,8,0)] + [1]
            mat.roughness = .88
            shader = mat.node_tree.nodes.get("Principled BSDF")
            shader.inputs["Base Color"].default_value = mat.diffuse_color
            if c > 0xffffff:
                shader.inputs["Emission Color"].default_value = mat.diffuse_color
                shader.inputs["Emission Strength"].default_value = 1
            mat.use_backface_culling = True
            mesh.materials.append(mat)
        for poly, c in zip(mesh.polygons, self.colors):
            poly.material_index = colors.index(c)
        print(self.rig.name, len(mesh.loop_triangles), 'tris', len(self.origin), 'ossos')


def dalva():
    m = Rig('dalva', BODY)
    gold, shade, trim = 0xffbf28, 0xd67916, 0xffeea1
    boot, coat, belt, sea = 0x203746, 0x254861, 0x613823, 0x29b9b1
    face, hair, scarf = 0xe39a68, 0x331f21, 0xe34325
    m.band('quadril',[(-.21,0,.208,.268),(-.16,0,.20,.257),(.036,0,.144,.183),(.106,0,.138,.18)],
           [shade,gold,belt],6,'b')
    m.band('ventre',[(-.025,0,.134,.177),(.23,0,.164,.224)],[[shade,gold,gold,shade,gold,gold]],6)
    m.band('peito',[(-.035,0,.162,.217),(.173,0,.174,.257),(.265,-.012,.11,.142)],
           [gold,trim],6)
    m.band('peito',[(.194,0,.157,.17),(.267,-.025,.146,.172),(.313,-.02,.112,.129)],[scarf,0xff6831],6,'t')
    # Faixa transversal e duas pontas de lenco nas costas.
    m.part('peito',[(.156,-.113,.168),(.156,.075,-.021),(.156,.112,-.021),(.156,-.067,.168)], [((0,1,2,3),belt)])
    m.part('quadril',[(.13,-.037,.049),(.13,.037,.049),(.13,.037,.097),(.13,-.037,.097)], [((0,1,2,3),trim)])
    m.band('quadril',[(-.12,-.151,.052,.126),(.018,-.16,.063,.146),(.071,-.143,.055,.144)],[belt,0xae5627],4,'bt')
    m.spine('peito',(-.12,.05,.27),(-.202,.188,-.012),.065,scarf)
    m.spine('peito',(-.12,.05,.26),(-.185,-.024,.063),.055,0xff6831)
    m.band('cabeca',[(.007,.025,.077,.067),(.106,.01,.121,.104),(.192,0,.115,.101)],
           [[face,face,hair,hair,hair,face]]*2,6,'b')
    m.band('cabeca',[(.16,0,.133,.116),(.207,0,.132,.115),(.272,-.02,.11,.09),(.298,-.036,.052,.05)],
           [sea,coat,coat],6,'t')
    m.spine('cabeca',(-.072,0,.159),(-.154,.016,-.06),.073,hair)
    m.spine('cabeca',(.11,0,.105),(.132,0,.086),.012,0xc56b49)
    for s,k in [('E',1),('D',-1)]:
        m.spine('cabeca',(.022,k*.081,.181),(.064,k*.081,.066),.039,hair)
        m.part('cabeca',[(.117,k*y,z) for y,z in ((.02,.14),(.053,.145),(.047,.125),(.025,.122))],
               [((3,2,1,0) if k>0 else (0,1,2,3), hair)])
        m.band('braco'+s,[(-.285,0,.072,.071),(-.01,0,.101,.096),(.052,0,.049,.047)],[gold,shade],5,'t')
        m.band('ante'+s,[(-.236,0,.078,.075),(-.19,0,.08,.079),(.021,0,.071,.07)],[trim,gold],5,'b')
        m.band('mao'+s,[(-.107,.016,.045,.034),(.03,0,.062,.049)],[belt],4,'b')
        m.band('coxa'+s,[(-.446,0,.083,.077),(.011,0,.097,.085)],[coat],5)
        m.band('canela'+s,[(-.42,0,.078,.073),(-.141,-.009,.098,.089),(-.099,0,.10,.091),(.027,0,.081,.08)],[boot,sea,coat],5)
        m.band('pe'+s,[(-.089,.052,.191,.094),(-.027,.056,.19,.093),(.045,0,.102,.09)],[0x131f27,boot],4,'bt')
    m.finish()


def crosta():
    m = Rig('crosta', BODY)
    bone, white, rust, tar, shell = 0x98bebe, 0xf4ecd9, 0xed5e39, 0x192337, 0x437576
    m.band('quadril',[(-.13,0,.174,.217),(.14,0,.124,.156)],[tar],5,'b')
    m.band('ventre',[(-.04,0,.116,.144),(.225,0,.151,.204)],[[rust,tar,shell,tar,shell]],5)
    m.band('peito',[(-.035,0,.158,.204),(.165,-.044,.239,.32),(.26,0,.131,.148)],
           [[tar,shell,bone,shell,bone,tar],bone],6,'t')
    m.band('cabeca',[(-.04,0,.106,.092),(.121,.037,.19,.164),(.236,-.035,.121,.132)],
           [[tar,white,bone,bone,white,white],[tar,bone,white,bone,white,bone]],6,'bt')
    m.spine('cabeca',(.174,0,.145),(.224,0,.013),.048,0x1ff9726)
    for i in range(7):
        k = i-3
        m.spine('peito',(-.121,.067*k,.12),(-.39+.024*k*k,.17*k,.55-.029*k*k),.095,[white,rust,bone][i%3])
    for s,k in [('E',1),('D',-1)]:
        m.spine('cabeca',(-.015,k*.065,.135),(.117,k*.216,.351),.086,white)
        m.spine('cabeca',(.094,k*.066,.045),(.222,k*.037,-.065),.044,bone)
        m.band('braco'+s,[(-.303,0,.085,.083),(.058,0,.127,.136)],[shell if k>0 else white],5,'t')
        m.band('ante'+s,[(-.26,0,.087,.09),(-.135,0,.14 if k<0 else .072,.102),(.02,0,.081,.09)],[rust if k<0 else shell,bone],5,'b')
        for i in range(-2,3):
            m.spine('mao'+s,(0,i*.025,0),(.132,i*(.106 if k<0 else .048),(-.39 if k<0 else -.223)+.042*abs(i)),.056,white if i%2 else bone)
        m.band('coxa'+s,[(-.44,0,.074,.074),(.025,0,.118,.11)],[tar],5)
        m.band('canela'+s,[(-.425,0,.055,.056),(-.18,-.028,.091,.085),(.026,0,.075,.073)],[bone,shell],5)
        m.band('pe'+s,[(-.083,.049,.176,.087),(.004,.017,.114,.082)],[white],4,'bt')
    m.finish()


def arraia():
    # Carapaca achatada, seis patas de sal e duas mandibulas articuladas.
    bones = [('casco',None,(0,0,.265)), ('cauda','casco',(-.31,0,0))]
    for s,k in [('E',1),('D',-1)]:
        bones.append(('pinca'+s,'casco',(.25,k*.14,0)))
        for i in range(3):
            bones.append((s+str(i),'casco',(.18-i*.18,k*.208,0)))
    m = Rig('arraia',bones)
    blue, dark, light, red = 0x309492, 0x19263b, 0xabfff0, 0xe44426
    m.band('casco',[(-.155,0,.252,.182),(-.025,0,.46,.334),(.098,-.04,.31,.225),(.184,-.073,.131,.085)],
           [dark,blue,[dark,blue,light,blue,dark,blue,light,blue]],8,'bt')
    m.spine('cauda',(0,0,0),(-.46,0,.246),.121,blue)
    m.spine('cauda',(-.31,0,.171),(-.395,0,.366),.051,red)
    for s,k in [('E',1),('D',-1)]:
        m.spine('casco',(.308,k*.13,.071),(.414,k*.022,.084),.046,0x16affef)
        m.spine('pinca'+s,(0,0,0),(.231,k*.158,.053),.093,red)
        m.spine('pinca'+s,(.17,k*.115,.034),(.378,-k*.069,.012),.064,light)
        for i in range(3):
            b = s+str(i)
            x = .14*(1-i)
            m.spine(b,(0,0,0),(x,k*.245,.127),.092,blue)
            m.spine(b,(x*.81,k*.195,.091),(x*1.55,k*.315,-.266),.066,light)
            m.spine('casco',(x,k*.188,.037),(x-.19,k*.365,.226),.066,light)
    m.finish()


dalva()
crosta()
arraia()
