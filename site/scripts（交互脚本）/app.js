/* Huanglou Tu interaction flow. Generated from the archived single-file build. */
/* Huanglou Tu interaction flow. Generated from the archived single-file build. */
/* Huanglou Tu interaction flow. Generated from the archived single-file build. */
// ----------------- 数据定义区 -----------------

// 宏观建筑形制数据 (幕三)
const macroData = [
    {
        title: '宋式重檐歇山顶殿堂',
        model: 'song-xieshan-hall.glb',
        desc: '【特征】<br>双层平缓出檐。|上下两层屋檐都向外大幅延伸，檐角微微上扬、弧度柔和，没有明清翘角那么尖锐陡峭；屋顶举折坡度平缓，排水舒展，和黄楼双层重檐结构同源。|<br>硕大厚重斗拱。|檐下斗拱构件尺寸大、层数多，是屋檐核心承重结构，对应可交互斗拱科普，能和黄楼悬挑技艺联动讲解。'
    },
    {
        title: '宋式方形攒尖亭',
        model: 'song-pyramidal-pavilion.glb',
        desc: '【屋顶形制】<br>宋代叫「斗尖顶」，无正脊，四条垂脊汇聚于屋顶中心，顶端安放小巧莲花宝珠宝顶；屋面坡度平缓，出檐舒展柔和，檐角内敛，无夸张翘角嫩戗。|<br>【构架极简】<br>标准四柱支撑，体量小巧；檐下斗拱尺寸偏小、铺作简洁；梁柱平直，素雅清淡。|<br>【配套构件】<br>搭配宋式几何花栏；开窗为直棂窗；台基低矮，多为素面夯土方台。'
    },
    {
        title: '宋式平直梁柱民居',
        model: 'song-level-beam-dwelling.glb',
        desc: '【模型特点】<br>本模型以平直梁柱呈现木构骨架。|梁柱交接展示承托关系，台基界定建筑范围。'
    }
];

// 斗拱详细数据，交互拼装
const dougongData = [
    {
        title: '宋式柱头铺作',
        interactionLabel: '可点击构件',
        desc: '【展陈简介】<br>层层出跳，承托屋檐，将上部荷载逐级传向柱身。',
        mechanics: '【展陈简介】层层出跳，承托屋檐，将上部荷载逐级传向柱身。',
        parts: [
            { name: '栌枓', id: 'dg1_01', copy: '承接柱头，托起整组铺作。' },
            { name: '华栱', id: 'dg1_02', copy: '向外出跳，扩大屋檐的承托范围。' },
            { name: '泥道栱', id: 'dg1_03', copy: '横向连接铺作，稳定柱头结构。' },
            { name: '瓜子栱', id: 'dg1_04', copy: '承托跳头，衔接上下层构件。' },
            { name: '慢栱', id: 'dg1_05', copy: '横向舒展，扩大上层承托范围。' },
            { name: '令栱', id: 'dg1_06', copy: '承接铺作上层，托起檐部构件。' },
            { name: '下昂', id: 'dg1_07', copy: '斜向外挑，参与承托深远屋檐。' },
            { name: '上昂', id: 'dg1_08', copy: '向内斜收，承接里跳铺作。' },
            { name: '耍头', id: 'dg1_09', copy: '连接令栱，收束铺作上层结构。' },
            { name: '交互枓', id: 'dg1_10', copy: '承接华栱出跳，衔接上下构件。' },
            { name: '齐心枓', id: 'dg1_11', copy: '位于栱心，承托中央上层构件。' },
            { name: '散枓', id: 'dg1_12', copy: '位于栱端，承托两端上层构件。' }
        ]
    },
    {
        title: '鸳鸯交手栱',
        interactionLabel: '交互拆解',
        desc: '【展陈简介】<br>两栱于转角相连，栱头交隐，使相邻铺作彼此衔接。',
        mechanics: '【展陈简介】两栱于转角相连，栱头交隐，使相邻铺作彼此衔接。',
        parts: [
            { name: '相连栱', id: 'dg2_01', copy: '两侧相接，将相邻铺作连接起来。' },
            { name: '当心枓', id: 'dg2_02', copy: '置于交接中央，承接相连栱头。' },
            { name: '交隐处', id: 'dg2_03', copy: '使两道栱头相互衔接，形成连续结构。' }
        ]
    },
    {
        title: '宋式斜昂悬挑构件',
        interactionLabel: '构件一句话说明',
        desc: '【展陈简介】<br>斜向外出，通过铺作承托屋檐，是宋式斗栱重要的出挑构件。',
        mechanics: '【展陈简介】斜向外出，通过铺作承托屋檐，是宋式斗栱重要的出挑构件。',
        parts: [
            { name: '下昂', id: 'dg3_01', copy: '斜向外出，形成外跳承托。' },
            { name: '华头子', id: 'dg3_02', copy: '承托第一下昂。' },
            { name: '枓', id: 'dg3_03', copy: '承接昂身，衔接上下铺作。' },
            { name: '昂栓', id: 'dg3_04', copy: '贯连昂与栱，加强固定。' },
            { name: '挑斡', id: 'dg3_05', copy: '配合明造结构进行内侧挑承。' },
            { name: '蜀柱', id: 'dg3_06', copy: '叉承昂尾，稳定内侧结构。' },
            { name: '草栿', id: 'dg3_07', copy: '压住昂尾，稳定悬挑结构。' },
            { name: '丁栿', id: 'dg3_08', copy: '压住昂尾，稳定悬挑结构。' },
            { name: '插昂', id: 'dg3_09', copy: '四铺作中的特殊出昂形式。' },
            { name: '角昂', id: 'dg3_10', copy: '用于转角位置斜向出跳。' },
            { name: '由昂', id: 'dg3_11', copy: '位于角昂之上，承接转角上层。' }
        ]
    }
];

// 微观构件数据 (幕五)
const microData = [
    {
        title: '宋式直棂窗',
        model: '宋式直棂窗_20261031.glb',
        view: { yaw: Math.PI / 2, elevation: .20, lighting: 'detail', projection: 'perspective' },
        materialPolicy: { minimumRoughness: .65 },
        desc: '【核心结构】通体竖向等距木条，无横向繁复花格，极简竖条栅栏样式。|<br>【两大制式】破子棂窗：棂条截面三角形，尖角朝外、平面朝内，方便糊窗纸；板棂窗：方形平直木条，成本更低。|<br>【配套框架】上下设横框，中间加腰串加固，左右立颊收边，方正简洁。|<br><br>直棂窗是宋代最通用的窗户，分破子棂、板棂两种，只用竖向木条均匀排布，制作简单、通风采光均衡。黄楼、普通民居全都使用这类窗，体现宋代简约务实审美。'
    },
    {
        title: '宋式几何花栏',
        model: '宋式几何花栏_20261031.glb',
        view: { yaw: Math.PI / 2, elevation: .20, lighting: 'detail', projection: 'perspective' },
        materialPolicy: { minimumRoughness: .65, colourGain: 1.42 },
        desc: '【特征】<br>纹样极简：仅直线万字几何镂空，无冰裂纹、繁复花鸟雕刻，克制素雅。|<br>斗子蜀柱：扶手下方用小型云拱短柱支撑，区别明清直立柱。|<br>尺度纤细：整体木构件偏细，不厚重，适配楼阁二层平座。|<br><br>这种几何花栏宋代名为“钩阑”，是楼阁的防护围栏。栏板采用简洁万字几何镂空，只用直线拼接，制作简单又通透透气；搭配云拱小立柱，黄楼二层回廊全采用同款。'
    },
    {
        title: '宋式夯土须弥基座',
        model: '宋式夯土须弥座_20261031.glb',
        view: { yaw: Math.PI / 2, elevation: .20, lighting: 'detail', projection: 'perspective', toneMapping: 'aces', exposure: .85 },
        materialPolicy: { minimumRoughness: .65 },
        desc: '【特征】<br>宋代砖作须弥座共13层叠涩层次，中段束腰加高，搭配壸门隔柱分格，仅浅浮雕。|<br>夯土基底核心：底层大面积分层夯土夯实，混杂碎砖瓦隔水，完美呼应黄楼悬挑夯土台基防洪设计。|<br>防水逻辑：多层叠涩逐层向外挑出，雨水顺着分层线脚向外滴落，避免浸泡基座夯土。|<br><br>须弥座是宋代高等级楼阁专用分层基座。我们亲手搭建的黄楼悬挑夯土台基，就是简化版的须弥筑基思路，是临水建筑防洪的基础设计。'
    }
];

/* 英文采用“规范术语 + 拼音保留”的博物馆式译法，避免把《营造法式》构件名强行意译。 */
const macroTranslations = [
    {
        titleEn: 'Song-Style Double-Eaved Xieshan Hall',
        descEn: '<p><strong>CHARACTER</strong><br>Two broad eaves project in calm, nearly level layers. Their corners rise only slightly, with a gentler curve than the steeply upturned eaves of many later Ming and Qing buildings. The restrained roof pitch and extended drip line inform this exhibition’s interpretive reconstruction of the Huanglou.</p><p><strong>LOAD-BEARING DOUGONG</strong><br>Large, multi-layered dougong sets carry the roof at the eaves. They form the principal load-bearing transition between columns and roof while allowing the eaves to project deeply.</p>'
    },
    {
        titleEn: 'Song-Style Square Pyramidal-Roof Pavilion',
        descEn: '<p><strong>ROOF FORM</strong><br>Described as a <em>doujian</em> roof in Song sources, it has no main ridge. Four descending ridges meet at the centre and terminate in a small lotus-and-pearl finial. The roof pitch is shallow, the eaves project gently, and the corners remain restrained.</p><p><strong>MINIMAL FRAME</strong><br>Four columns support a compact structure. The dougong beneath the eaves is modest, and the beam-and-column frame is direct and undecorated.</p><p><strong>ASSOCIATED DETAILS</strong><br>Geometric railings, straight-lattice windows, and a low, plain rammed-earth platform complete the pavilion.</p>'
    },
    {
        titleEn: 'Song-Style Dwelling with Level Beams and Upright Columns',
        descEn: '<p><strong>MODEL FEATURES</strong><br>This model presents a timber frame with straight beams and upright columns. Their junctions show how the frame is supported; the platform defines the building footprint.</p>'
    }
];
macroData.forEach((item, index) => Object.assign(item, macroTranslations[index]));

const microTranslations = [
    {
        titleEn: 'Song-Style Straight-Lattice Window',
        descEn: '<p><strong>CORE STRUCTURE</strong><br>Evenly spaced vertical timber bars fill the opening without elaborate horizontal tracery. Two principal types are recorded: <em>pozi ling</em>, whose triangular-section bars present an edge outward and a flat face inward for attaching window paper; and <em>banling</em>, made from simpler square-section bars.</p><p><strong>FRAME</strong><br>Upper and lower rails, a central brace, and side stiles form a plain, stable rectangle. This common Song window was economical, well ventilated, and evenly lit. Its practical simplicity makes it suitable for an interpretive Huanglou reconstruction as well as for ordinary dwellings.</p>'
    },
    {
        titleEn: 'Song-Style Geometric Goulan Balustrade',
        descEn: '<p><strong>CHARACTER</strong><br>The pattern is composed of restrained rectilinear meanders rather than dense floral carving. Beneath the handrail, short cloud-shaped brackets and posts support a fine, lightweight assembly suited to an upper-level gallery.</p><p>In Song terminology, this protective balustrade is a <em>goulan</em>. Its open geometric infill is straightforward to make and preserves airflow and sightlines, while the small supporting elements distinguish it from later, heavier balustrades.</p>'
    },
    {
        titleEn: 'Song-Style Xumizuo Base with a Rammed-Earth Core',
        descEn: '<p><strong>CHARACTER</strong><br>A formal masonry <em>xumizuo</em> base is articulated in thirteen stepped courses. Its raised waist is divided by recessed panels and posts, with shallow rather than dense relief.</p><p><strong>RAMMED-EARTH CORE</strong><br>Earth is compacted in layers over a broad footprint and mixed with fragments of brick and tile to improve moisture resistance. This informs the flood-conscious base proposed for the interpretive Huanglou reconstruction.</p><p><strong>WATER SHEDDING</strong><br>Successive projecting courses carry rainwater away from the core. The interactive base is a simplified interpretation of this stepped foundation logic for a building beside water.</p>'
    }
];
microData.forEach((item, index) => Object.assign(item, microTranslations[index]));

const dougongTranslations = [
    {
        titleEn: 'Song-Style Column-top Bracket Set',
        interactionEn: 'COMPONENT READING',
        descEn: 'Successive projecting layers carry the eaves and transfer the upper load step by step into the column.',
        mechanicsEn: 'The bracket set expands the bearing surface while directing the roof load towards the column.',
        parts: [
            ['Lu dou · column-head block', 'Sits on the column head and supports the complete <em>puzuo</em> bracket set.'],
            ['Hua gong · projecting bracket arm', 'Projects outward to extend the bearing range beneath the eaves.'],
            ['Nidao gong · transverse bracket arm', 'Links the bracket set laterally and stabilises the structure above the column.'],
            ['Guazi gong · upper transverse arm', 'Supports the projecting end and connects successive bracket layers.'],
            ['Man gong · extended upper arm', 'Extends laterally to widen the bearing surface of the upper layer.'],
            ['Ling gong · eaves-bearing arm', 'Receives the upper bracket layer and supports members beneath the eaves.'],
            ["Xia'ang · lower sloping lever", 'Projects obliquely outward to support deep eaves.'],
            ["Shang'ang · upper sloping lever", 'Inclines inward to receive the inner projection of the bracket set.'],
            ['Shua tou · terminal', 'Connects with the ling gong and closes the upper bracket layer.'],
            ['Jiaohu dou · linking block', 'Receives the projecting hua gong and links the upper and lower members.'],
            ['Qixin dou · central block', 'Sits at the centre of a bracket arm and supports the upper central members.'],
            ['San dou · end block', 'Sits at the ends of a bracket arm and supports upper members on both sides.']
        ]
    },
    {
        titleEn: 'Yuanyang Jiaoshou Gong · Interlocking Brackets',
        interactionEn: 'INTERLOCKING STUDY',
        descEn: 'Two bracket arms meet at a corner and interlock at their heads, joining adjacent bracket sets into one continuous assembly.',
        mechanicsEn: 'The paired arms and central block distribute the corner connection across neighbouring bracket sets.',
        parts: [
            ['Xianglian gong · connecting arms', 'The arms meet from two sides to join neighbouring bracket sets.'],
            ['Dangxin dou · central block', 'Occupies the centre of the joint and receives the heads of the connecting arms.'],
            ['Jiaoyin · concealed interlock', 'Interlocks the two bracket-arm heads to form a continuous structure.']
        ]
    },
    {
        titleEn: "Song-Style Ang Cantilever System",
        interactionEn: 'ONE-LINE COMPONENT GUIDE',
        descEn: 'An <em>ang</em> projects obliquely through the bracket set to help carry the eaves, forming a defining cantilever element in Song dougong.',
        mechanicsEn: 'Sloping <em>ang</em> members redirect roof loads through a controlled cantilever action within the bracket set.',
        parts: [
            ["Xia'ang · lower sloping lever", 'Projects obliquely outward to create the outer bearing arm.'],
            ['Huatouzi · first-ang support', "Supports the first lower <em>ang</em>."],
            ['Dou · bearing block', 'Receives the <em>ang</em> body and connects the upper and lower bracket layers.'],
            ['Angshuan · ang tie', 'Ties the <em>ang</em> and bracket arm together to strengthen the joint.'],
            ['Tiaogan · inner cantilever member', 'Works with exposed members to provide cantilevered support on the inner side.'],
            ['Shuzhu · forked post', 'Forks around and supports the <em>ang</em> tail, stabilising the inner structure.'],
            ['Caofu · concealed beam', 'Bears down on the <em>ang</em> tail to stabilise the cantilever.'],
            ['Dingfu · transverse beam', 'Secures the <em>ang</em> tail and stabilises the cantilever.'],
            ["Cha'ang · inserted ang", 'A special inserted-<em>ang</em> arrangement used in a four-puzuo bracket set.'],
            ["Jiao'ang · corner ang", 'Projects obliquely from a corner position.'],
            ["You'ang · upper corner ang", 'Sits above the corner <em>ang</em> and receives the upper corner layer.']
        ]
    }
];
dougongData.forEach((item, groupIndex) => {
    const en = dougongTranslations[groupIndex];
    item.titleEn = en.titleEn;
    item.interactionEn = en.interactionEn;
    item.descEn = en.descEn;
    item.mechanicsEn = en.mechanicsEn;
    item.parts.forEach((part, partIndex) => {
        part.nameEn = en.parts[partIndex][0];
        part.copyEn = en.parts[partIndex][1];
    });
});

const gestureTranslations = {
    '初始化...': 'Initializing',
    '无交互——自动播放中': 'Autoplay',
    '全自动图录演示中——无需交互': 'Autoplay',
    '拖拽拼装': 'Drag to assemble',
    '松指放置': 'Release to place',
    '滑动旋转': 'Swipe to rotate',
    '单手滑动旋转': 'One-hand swipe to rotate',
    '双手张合缩放': 'Two-hand spread to zoom',
    '轻触继续': 'Tap to continue',
    '全卷终——致敬大宋营造': 'End of scroll · an homage to Song building traditions'
};

const huanglouFuEn = [
    '<p>On the yichou day of the seventh lunar month in the tenth year of the Xining reign, the Yellow River breached its dikes at Chanyuan. It flowed east into Juye, north towards the Ji River, and south towards the Si River. On the wuxu day of the eighth lunar month, the waters reached Pengcheng. My elder brother Zizhan was then governor there. Before the flood arrived, he ordered the people to prepare earth-carrying baskets and spades, stockpile earth, stone, straw, and brushwood, and close every gap in the defences. Thus, when the waters came, the people did not panic. From that day until the wushen day of the ninth lunar month, the water stood twenty-eight chi against the city wall, blocking the eastern, western, and northern gates and extending from the city towards the hills while rain fell without pause. Zizhan put on coarse clothes and straw sandals, lodged on the wall, summoned labourers, and mobilised the garrison. He forbade the people to flee secretly and led them in person, resolved to share the city’s fate. Although the flood rose greatly, the people held firm.</p>',
    '<p>At its height, the flood spread without bound for more than a thousand li. It swept away houses and damaged tombs. The old and weak drifted downstream; the strong ran wildly, found no food, and died among the hills and trees. Zizhan sent skilled boatmen with dry provisions to rescue them, and countless lives were saved.</p>',
    '<p>When the waters subsided, the court was occupied with closing the breach at Chanyuan and had not yet attended to Xuzhou. Zizhan said: “If Chanyuan is secured, Xuzhou will be safe. Whether it is secured lies with Heaven; the people of Xuzhou must not be made to suffer this disaster again.” He therefore requested that the city wall be raised and, after studying the force of the current, defended it with a timber embankment. Even if the waters returned, they could no longer harm Xuzhou. Once the flood had gone, the people drew still closer to him. He then built a great tower at the city’s eastern gate and plastered it with yellow earth, for “earth overcomes water.” The people of Xuzhou encouraged one another and completed it together.</p>',
    '<p>I, Zhe, was then serving in Songzhou. Intending to ascend the Huanglou, survey the mountains and rivers, and mourn the traces left by the flood, I composed this <em>Ode to the Yellow Tower</em>.</p>'
].join('');

const huanglouFu = "熙宁十年秋七月乙丑，河决于澶渊，东流入钜野，北溢于济，南溢于泗。八月戊戌，水及彭城下。余兄子瞻适为彭城守。水未至，使民具畚锸，畜土石，积刍茭，完窒隙穴，以为水备，故水至而民不恐。自戊戌至九月戊申，水及城下者二丈八尺，塞东西北门，水皆自城际山，雨昼夜不止。子瞻衣制履屦，庐于城上，调急夫、发禁卒以从事，令民无得窃出避水。以身帅之，与城存亡，故水大至而民不溃。|方水之淫也，汗漫千馀里，漂庐舍，败冢墓，老弱蔽川而下，壮者狂走，无所得食，槁死于丘陵林木之上。子瞻使习水者浮舟楫，载糗饵以济之，得脱者无数。|水既涸，朝廷方塞澶渊，未暇及徐。子瞻曰：“澶渊诚塞，徐则无害。塞不塞，天也，不可使徐人重被其患”。乃请增筑徐城，相水之冲，以木堤捍之。水虽复至，不能以病徐也。故水既去，而民益亲，于是即城之东门为大楼焉，垩以黄土，曰：“土实胜水”。徐人相劝成之。|辙方从事于宋，将登黄楼，览观山川，吊水之遗迹，乃作黄楼之赋。".split('');

// 撕纸封面：只在过场绘制临时宣纸，完成帧直接显示既有图一纸面与图二原画。
// 毛边与遮罩思路参考 https://github.com/happy358/TornPaper ，此处使用独立 Canvas 实现。
const CoverTear = {
    timing: Object.freeze({ reveal: 6000, details: 900, hold: 5000, dissolve: 1000 }),
    edge: [[0,764],[100,746],[200,711],[300,700],[400,698],[500,684],[600,674],[700,670],[800,602],[900,564],[975,505],[1000,474],[1100,443],[1200,443],[1300,390],[1400,382],[1500,360],[1600,356],[1700,321],[1815,296]],
    clamp(value) { return Math.min(1, Math.max(0, value)); },
    ease(value) { const t = this.clamp(value); return t * t * (3 - 2 * t); },
    edgeY(x) {
        const index = this.edge.findIndex(point => point[0] >= x);
        if (index <= 0) return this.edge[0][1];
        const a = this.edge[index - 1], b = this.edge[index];
        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    },
    // 后台标签页不消耗完整封面的展示时间；取消时释放 rAF 与监听器。
    visibleTime(duration, draw, signal) {
        return new Promise((resolve, reject) => {
            let elapsed = 0, previous = null, frameId = 0;
            const cleanup = () => {
                cancelAnimationFrame(frameId);
                document.removeEventListener('visibilitychange', resetClock);
                signal?.removeEventListener('abort', abort);
            };
            const resetClock = () => { previous = null; };
            const abort = () => { cleanup(); reject(new DOMException('Cover cancelled', 'AbortError')); };
            if (signal?.aborted) { abort(); return; }
            const frame = now => {
                if (!document.hidden) {
                    if (previous !== null) elapsed += Math.max(0, now - previous);
                    previous = now;
                try { draw?.(duration ? Math.min(1, elapsed / duration) : 1, elapsed); }
                catch (error) { cleanup(); reject(error); return; }
                } else { previous = null; }
                if (elapsed >= duration && !document.hidden) { cleanup(); resolve(elapsed); }
                else { frameId = requestAnimationFrame(frame); }
            };
            signal?.addEventListener('abort', abort, { once: true });
            document.addEventListener('visibilitychange', resetClock);
            frameId = requestAnimationFrame(frame);
        });
    },
    createRenderer(root, titleMasks) {
        const canvas = root.querySelector('#cover-tear-canvas');
        const reference = root.querySelector('.cover-reference');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas 2D unavailable');
        const tile = document.createElement('canvas');
        tile.width = 280; tile.height = 180;
        // 从参考图无正文的纸面区域取纹理，不改写任何图片文件。
        tile.getContext('2d').drawImage(reference, 1070, 30, 280, 180, 0, 0, 280, 180);
        const texture = context.createPattern(tile, 'repeat');
        let progress = 0, currentTitleElapsed = -1, currentDetails = 0;
        const resize = () => {
            const rect = root.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
            canvas.width = Math.max(1, Math.round(rect.width * dpr));
            canvas.height = Math.max(1, Math.round(rect.height * dpr));
            context.setTransform(canvas.width / 1815, 0, 0, canvas.height / 1020, 0, 0);
        };
        const draw = (value, titleElapsed = -1, details = 0) => {
            progress = this.clamp(value);
            currentTitleElapsed = titleElapsed;
            currentDetails = this.clamp(details);
            context.clearRect(0, 0, 1815, 1020);
            root.dataset.tearProgress = progress.toFixed(3);
            root.dataset.detailsProgress = currentDetails.toFixed(3);
            context.save();
            // Paint a complete rice-paper sheet first; the moving opening below
            // then erases it to expose the untouched high-resolution artwork.
            context.fillStyle = texture || '#ede7d8';
            context.globalAlpha = 1;
            context.fillRect(0, 0, 1815, 1020);
            // Match the supplied reference clip: the image opens from the
            // left and the rolled sheet travels toward the right edge.
            const front = (1815 + 250) * this.ease(progress);
            const opening = new Path2D(), ridge = [];
            opening.moveTo(0, 901);
            for (let x = 0; x <= 1815; x += 3) {
                const released = progress >= 0.999 ? 1 : this.ease((front - x) / 250);
                const grain = (Math.sin(x * 0.83) * 2 + Math.sin(x * 2.31)) * Math.sin(Math.PI * released);
                const y = 901 - (901 - this.edgeY(x)) * released + grain;
                opening.lineTo(x, y);
                if (released > 0.01 && released < 0.99) ridge.push([x, y, released]);
            }
            opening.lineTo(1815, 901); opening.closePath();
            context.globalCompositeOperation = 'destination-out';
            context.fill(opening);
            context.globalCompositeOperation = 'source-over';
            // 活动撕口有厚度、卷起的纸背与贴近纸面的阴影。
            if (ridge.length > 2) {
                context.save();
                context.beginPath();
                ridge.forEach(([x,y], i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
                for (let i = ridge.length - 1; i >= 0; i--) {
                    const [x,y,r] = ridge[i];
                    context.lineTo(x + 3 * Math.sin(Math.PI*r), y + 28 * Math.sin(Math.PI*r));
                }
                context.closePath();
                const minY = Math.min(...ridge.map(p => p[1]));
                const shine = context.createLinearGradient(0,minY,0,901);
                shine.addColorStop(0,'#faf6e9'); shine.addColorStop(0.45,'#e7dcc7'); shine.addColorStop(1,'#fbf7ec');
                context.fillStyle = shine;
                context.shadowColor = 'rgba(73,53,25,0.30)';
                context.shadowBlur = 14; context.shadowOffsetY = 7;
                context.fill();
                context.shadowColor = 'transparent';
                context.strokeStyle = '#fffaf0'; context.lineWidth = 2.4;
                context.beginPath();
                ridge.forEach(([x,y], i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
                context.stroke(); context.restore();
            }
            // A broad, soft cylindrical curl follows the moving tear front,
            // echoing the vertical roll visible in the reference video.
            if (progress < 1) {
            const firstRidge = ridge[0];
            const lastRidge = ridge[ridge.length - 1];
            const ridgeY = ridge.map(point => point[1]);
            const ridgeTop = ridgeY.length ? Math.min(...ridgeY) : this.edgeY(Math.max(0, front - 250));
            const tipIsInside = lastRidge && lastRidge[0] < 1812;
            const tipX = tipIsInside ? lastRidge[0] : front;
            const tipY = tipIsInside ? lastRidge[1] : 901;
            // The curl is the moving end of the torn face: its length grows
            // with the revealed ridge and its angle follows the ridge tangent.
            const startX = firstRidge ? firstRidge[0] : Math.max(0, front - 40);
            const startY = firstRidge ? firstRidge[1] : this.edgeY(startX);
            const tangentX = tipX - startX;
            const tangentY = tipY - startY;
            const tangentLength = Math.max(1, Math.hypot(tangentX, tangentY));
            const tangentAngle = Math.atan2(tangentY, tangentX);
            // Match the full active torn-face span.  The small overlap keeps
            // the curl covering the white torn edge instead of ending short.
            const revealLength = Math.max(34, Math.min(760, tangentLength + 28));
            const rollWidth = 42 + 34 * (1 - this.ease(progress));
            const rollGradient = context.createLinearGradient(0, -rollWidth * 0.5, 0, rollWidth * 0.5);
            // Muted rice-paper tones keep the curl matte and continuous with
            // the textured sheet underneath instead of reading as plastic.
            rollGradient.addColorStop(0, 'rgba(174,160,139,0.52)');
            rollGradient.addColorStop(0.24, 'rgba(218,207,187,0.96)');
            rollGradient.addColorStop(0.56, 'rgba(201,188,167,0.98)');
            rollGradient.addColorStop(0.82, 'rgba(221,210,191,0.96)');
            rollGradient.addColorStop(1, 'rgba(161,145,123,0.58)');
            context.save();
            context.translate(tipX + 3, tipY);
            context.rotate(tangentAngle);
            context.beginPath();
            const radius = Math.min(rollWidth * 0.48, 18);
            context.moveTo(-revealLength + radius, -rollWidth * 0.5);
            context.lineTo(-radius, -rollWidth * 0.5);
            context.quadraticCurveTo(0, -rollWidth * 0.5, 0, -rollWidth * 0.5 + radius);
            context.lineTo(0, rollWidth * 0.5 - radius);
            context.quadraticCurveTo(0, rollWidth * 0.5, -radius, rollWidth * 0.5);
            context.lineTo(-revealLength + radius, rollWidth * 0.5);
            context.quadraticCurveTo(-revealLength, rollWidth * 0.5, -revealLength, rollWidth * 0.5 - radius);
            context.lineTo(-revealLength, -rollWidth * 0.5 + radius);
            context.quadraticCurveTo(-revealLength, -rollWidth * 0.5, -revealLength + radius, -rollWidth * 0.5);
            context.closePath();
            context.fillStyle = rollGradient;
            context.shadowColor = 'rgba(70,56,39,0.18)';
            context.shadowBlur = 12;
            context.shadowOffsetX = 6;
            context.shadowOffsetY = 7;
            context.fill();
            // A faint paper grain pass removes the synthetic glossy finish.
            context.globalAlpha = 0.22;
            context.fillStyle = texture || '#d4c8b4';
            context.fill();
            context.restore();
            }
            if (titleElapsed >= 0) this.paintTitleMasks(context, titleMasks, titleElapsed);
            // The paper stays mounted through the hold and dissolve. Only
            // the supplementary ink is exposed after the tear and titles.
            context.globalCompositeOperation = 'destination-out';
            context.globalAlpha = this.ease(currentDetails);
            titleMasks.details.forEach(layer => context.drawImage(layer.mask, layer.x, layer.y));
            context.restore();
        };
        resize(); draw(0);
        canvas.style.display = 'block';
        root.classList.add('tear-ready');
        const observer = new ResizeObserver(() => { resize(); draw(progress, currentTitleElapsed, currentDetails); });
        observer.observe(root);
        return { draw, dispose: () => observer.disconnect() };
    },
    createTitleMasks(reference) {
        const source = document.createElement('canvas');
        source.width = 1815; source.height = 1020;
        const sourceContext = source.getContext('2d', { willReadFrequently: true });
        sourceContext.drawImage(reference, 0, 0, 1815, 1020);
        const extractInk = ({ x, y, width, height, order, clip = false, fullInk = false }) => {
            const pixels = sourceContext.getImageData(x, y, width, height);
            const mask = document.createElement('canvas');
            mask.width = width; mask.height = height;
            const maskContext = mask.getContext('2d');
            const output = maskContext.createImageData(width, height);
            for (let offset = 0; offset < pixels.data.length; offset += 4) {
                const r = pixels.data[offset], g = pixels.data[offset + 1], b = pixels.data[offset + 2];
                const luma = r * 0.299 + g * 0.587 + b * 0.114;
                // The reference paper is pale while its calligraphy and Roman
                // title are dark.  This produces a transparent ink-only mask,
                // so no rectangular paper patch is ever placed over the cover.
                const alpha = fullInk ? this.clamp((188 - luma) / 12) : this.clamp((188 - luma) / 112);
                output.data[offset + 3] = Math.round(alpha * 255);
            }
            maskContext.putImageData(output, 0, 0);
            return { mask, x, y, width, height, order, clip };
        };
        const chinese = [
            { x: 40, y: 78, width: 325, height: 350, order: 0 },
            { x: 370, y: 78, width: 330, height: 350, order: 1 },
            { x: 700, y: 78, width: 255, height: 350, order: 2 },
        ].map(extractInk);
        // Find ink-free columns in the source instead of estimating equal
        // letter widths. Even the narrow U/A gap is only two source pixels.
        const line = { x: 165, y: 431, width: 750, height: 107 };
        const englishVectors = [...reference.closest('.cover-stage').querySelectorAll('.cover-title-vector-glyph')]
            .map(node => ({ node, order: Number(node.dataset.order), scale: node.transform.baseVal.consolidate()?.matrix.a || 1 }));
        const pixels = sourceContext.getImageData(line.x, line.y, line.width, line.height).data;
        const runs = [];
        let start = -1;
        for (let x = 0; x <= line.width; x++) {
            let hasInk = false;
            for (let y = 0; x < line.width && y < line.height; y++) {
                const i = (y * line.width + x) * 4;
                if (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114 < 188) {
                    hasInk = true; break;
                }
            }
            if (hasInk && start < 0) start = x;
            if (!hasInk && start >= 0) { runs.push([line.x + start, line.x + x]); start = -1; }
        }
        // Keep the existing letter order and timing while reading their new positions.
        let cuts = [165, 244, 314, 389, 457, 538, 595, 674, 757, 838, 915];
        if (runs.length === 10) {
            cuts = [line.x, ...runs.slice(0, -1).map((run, i) => Math.floor((run[1] + runs[i + 1][0]) / 2)), line.x + line.width];
        } else if (!englishVectors.length) {
            console.warn(`Cover lettering: expected 10 ink runs, found ${runs.length}; using verified source boundaries.`);
        }
        const revealOrder = [2, 3, 0, 1, 4, 6, 7, 5, 8, 9];
        const english = englishVectors.length ? [] : revealOrder.map((order, index) => extractInk({
            x: cuts[index], y: line.y, width: cuts[index + 1] - cuts[index], height: line.height, order, clip: true,
        }));
        const details = [
            { x: 1370, y: 22, width: 425, height: 110 },
            { x: 164, y: 531, width: 660, height: 50 },
            { x: 43, y: 918, width: 650, height: 84 },
            { x: 1410, y: 917, width: 385, height: 84 },
            { x: 950, y: 247, width: 112, height: 102 },
        ].map(region => extractInk({ ...region, fullInk: true }));
        return { chinese, english, englishVectors, details };
    },
    paintTitleMasks(context, masks, elapsedMs) {
        const reveal = (elapsed, delay, duration) => this.ease((elapsed - delay) / duration);
        const eraseMask = (layer, local, blurPx) => {
            if (local <= 0) return;
            context.save();
            // Blur must stay inside this letter's ownership cell as well;
            // otherwise its halo can expose ink belonging to the next letter.
            if (layer.clip) {
                context.beginPath();
                context.rect(layer.x, layer.y, layer.width, layer.height);
                context.clip();
            }
            context.globalCompositeOperation = 'destination-out';
            // A soft first pass gives the title the requested matte ink-mist
            // arrival; the sharp pass lands on the original source pixels.
            if (blurPx > 0.15) {
                context.globalAlpha = Math.min(0.32, local * 0.42);
                context.filter = `blur(${blurPx.toFixed(2)}px)`;
                context.drawImage(layer.mask, layer.x, layer.y);
            }
            context.filter = 'none';
            context.globalAlpha = local;
            context.drawImage(layer.mask, layer.x, layer.y);
            context.restore();
        };
        masks.chinese.forEach(layer => {
            const local = reveal(elapsedMs, layer.order * 430, 880);
            eraseMask(layer, local, (1 - local) * 10);
        });
        masks.english.forEach(layer => {
            const local = reveal(elapsedMs, layer.order * 120, 520);
            eraseMask(layer, local, (1 - local) * 5);
        });
        masks.englishVectors.forEach(layer => {
            const local = reveal(elapsedMs, layer.order * 120, 520);
            layer.node.style.opacity = String(local);
            layer.node.style.filter = local >= 1 ? 'none' : `blur(${((1 - local) * 5 / layer.scale).toFixed(4)}px)`;
        });
    },
    async play(root, { preview = false, signal, onDissolve, onReady } = {}) {
        root.style.opacity = '1';
        root.classList.remove('intro-title-formed', 'intro-title-dismiss', 'tear-ready');
        root.dataset.coverPhase = 'loading';
        root.querySelectorAll('.cover-title-vector-glyph').forEach(node => {
            node.style.opacity = '0'; node.style.filter = 'none';
        });
        const metrics = { requested: this.timing, reveal: 0, details: 0, hold: 0, dissolve: 0 };
        let renderer;
        try {
            await Promise.all([...root.querySelectorAll('img')].map(image => image.decode()));
            if (signal?.aborted) throw new DOMException('Cover cancelled', 'AbortError');
            const titleMasks = this.createTitleMasks(root.querySelector('.cover-reference'));
            renderer = this.createRenderer(root, titleMasks);
            onReady?.();
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const query = new URLSearchParams(location.search);
            const frame = Number(query.get('coverFrame'));
            const inspectionTime = Number(query.get('coverTime'));
            const titleLead = Math.max(0, this.timing.reveal - 1800);
            if (preview && query.has('coverTime') && Number.isFinite(inspectionTime)) {
                const time = Math.max(0, inspectionTime);
                renderer.draw(time / this.timing.reveal, Math.max(0, time - titleLead), (time - this.timing.reveal) / this.timing.details);
                root.dataset.coverPhase = 'inspection'; return false;
            }
            if (preview && query.has('coverFrame') && Number.isFinite(frame)) {
                const progress = this.clamp(frame);
                renderer.draw(progress, Math.max(0, progress * this.timing.reveal - titleLead));
                root.dataset.coverPhase = 'inspection'; return false;
            }
            root.dataset.coverPhase = 'tearing';
            metrics.reveal = await this.visibleTime(reduced ? 0 : this.timing.reveal, (p, elapsed) => {
                renderer.draw(p, reduced ? this.timing.reveal : Math.max(0, elapsed - titleLead));
            }, signal);
            renderer.draw(1, this.timing.reveal - titleLead, 0);
            root.classList.add('intro-title-formed');
            root.dataset.coverPhase = 'details';
            metrics.details = await this.visibleTime(reduced ? 0 : this.timing.details, p => {
                renderer.draw(1, this.timing.reveal - titleLead, p);
            }, signal);
            root.dataset.coverPhase = 'holding';
            root.dataset.coverMeasured = JSON.stringify(metrics);
            if (preview) return false;
            metrics.hold = await this.visibleTime(this.timing.hold, null, signal);
            root.dataset.coverPhase = 'dissolving';
            onDissolve?.();
            metrics.dissolve = await this.visibleTime(reduced ? 0 : this.timing.dissolve, p => { root.style.opacity = String(1 - this.ease(p)); }, signal);
            root.dataset.coverMeasured = JSON.stringify(metrics);
            root.dataset.coverPhase = 'done';
            return true;
        } finally { renderer?.dispose(); }
    }
};

const App = {
    currentScene: 1,
    dougongIndex: 0,
    previewMode: false,
    sceneRun: null,
    dougongRun: null,

    init() {
        this.sceneRun = new AbortController();
        this.coverPreview = new URLSearchParams(window.location.search).get('coverPreview') === '1';
        const requestedScene = Number(new URLSearchParams(window.location.search).get('previewScene'));
        if (requestedScene >= 1 && requestedScene <= 6) {
            this.previewMode = true;
            this.openPreviewScene(requestedScene);
            return;
        }
        this.runStartScreen();
    },

    runStartScreen({ retainOutro = false } = {}) {
        this.switchScene(0, { retainOutro });
        this.dougongIndex = 0;
        document.getElementById('app').classList.add('is-start-screen');
        this.updateGestureHints(['轻触开始']);
        StartGate.show(() => {
            if (this.currentScene !== 0) return;
            void this.runScene1({ onCoverReady: () => StartGate.depart({ duration: 720 }) });
        });
    },

    openPreviewScene(sceneNumber) {
        StartGate.cancel();
        if (sceneNumber === 1) this.runScene1();
        if (sceneNumber === 2) this.runScene2();
        if (sceneNumber === 3) {
            this.switchScene(3);
            this.updateGestureHints(["全自动图录演示中——无需交互"]);
            this.renderAlbumPages('album-macro', macroData, '一·整体建筑形制', () => {});
        }
        if (sceneNumber === 4) this.runScene4();
        if (sceneNumber === 5) {
            this.switchScene(5);
            this.updateGestureHints(["全自动图录演示中——无需交互"]);
            this.renderAlbumPages('album-micro', microData, '三·细部标志构件', () => {});
        }
        if (sceneNumber === 6) this.runScene6();
    },

    updateGestureHints(hints) {
        const bar = document.getElementById('gesture-content');
        bar.innerHTML = hints.map((hint) => {
            const probe = document.createElement('span');
            probe.innerHTML = hint;
            const chinese = probe.textContent.trim();
            const english = gestureTranslations[chinese] || '';
            return `<span class="gesture-item">${hint}${english ? `<span class="gesture-en">${english}</span>` : ''}</span>`;
        }).join('<span aria-hidden="true">·</span>');
    },

    switchScene(num, { retainOutro = false } = {}) {
        if (num !== 0 && !(num === 1 && document.getElementById('scene-0').dataset.phase === 'preparing')) StartGate.cancel();
        if (!retainOutro) { this.assemblyTransitionRun?.abort(); this.outroRun?.abort(); IntroOutro.stop(); }
        this.sceneRun?.abort();
        this.sceneRun = new AbortController();
        this.dougongRun?.abort();
        this.dougongRun = null;
        this.filmRun?.abort();
        IntroFilm.stop('scene-exit');
        document.getElementById('app').classList.remove('is-film-sequence');
        if (num !== 1) {
            this.coverRun?.abort();
            document.getElementById('app').classList.remove('is-film-sequence', 'is-reference-cover');
        }
        this.assemblyView?.dispose();
        this.assemblyView = null;
        document.querySelectorAll('.scene').forEach(el => el.classList.remove('active'));
        document.getElementById(`scene-${num}`).classList.add('active');
        this.currentScene = num;
        ExhibitScore.enter(num);
    },

    // 幕一：筑卷封面以纸色淡雾衔接历史影片。
    async runScene1({ retainOutro = false, onCoverReady } = {}) {
        let coverReadyNotified = false;
        const notifyCoverReady = () => {
            if (coverReadyNotified) return;
            coverReadyNotified = true;
            return onCoverReady?.();
        };
        this.switchScene(1, { retainOutro });
        this.dougongIndex = 0;
        this.filmRun?.abort();
        IntroFilm.prepareForCover().catch(error => console.warn('Original video preparation unavailable.', error));
        document.getElementById('intro-film').style.opacity = '0';
        document.getElementById('intro-film-stage').dataset.phase = 'idle';
        document.getElementById('film-mist').hidden = true;
        document.getElementById('intro-film-canvas').hidden = true;
        this.updateGestureHints(["无交互——自动播放中"]);
        const introTitle = document.getElementById('intro-title');
        this.coverRun?.abort();
        this.coverRun = new AbortController();
        const coverSignal = this.coverRun.signal;
        introTitle.style.display = '';
        document.getElementById('app').classList.add('is-film-sequence');
        const clock = CoverTear.visibleTime.bind(CoverTear);
        let handoff;
        try {
            const advance = await ScrollCover.play(introTitle, {
                preview: this.coverPreview, signal: coverSignal, onReady: notifyCoverReady, clock
            });
            if (!advance) return;
            ExhibitScore.fade(.38);
            handoff = await ScrollCover.beginHandoff(introTitle, { signal: coverSignal, clock });
            await this.startIntroFilm({ onOpening: handoff.reveal });
        } catch (error) {
            if (error.name === 'AbortError') return;
            console.warn('Cover animation unavailable.', error);
            await notifyCoverReady();
            if (!coverSignal.aborted && !this.coverPreview) {
                introTitle.style.display = 'none';
                await this.startIntroFilm();
            }
        } finally {
            handoff?.dispose();
        }
    },

    async startIntroFilm({ onOpening } = {}) {
        this.filmRun?.abort();
        this.filmRun = new AbortController();
        const signal = this.filmRun.signal;
        // Fetch one file at a time only while the opening film has a healthy buffer.
        const film = document.getElementById('intro-film');
        const network = navigator.connection;
        const assemblyPreparation = this.assemblyModule ||= import('./huanglou-assembly.js?v=20261228-perf');
        assemblyPreparation.catch(() => { if (this.assemblyModule === assemblyPreparation) this.assemblyModule = null; });
        if (film && !network?.saveData && !/2g|3g/.test(network?.effectiveType || '')) {
            const warm = async () => {
                if (film.paused || film.currentTime < 5 || !film.buffered.length) return;
                const ahead = film.buffered.end(film.buffered.length - 1) - film.currentTime;
                if (ahead < 8 && film.duration - film.currentTime > ahead + .2) return;
                try {
                    const module = await assemblyPreparation;
                    if (signal.aborted || await module.warmNext(signal)) film.removeEventListener('timeupdate', warm);
                } catch { film.removeEventListener('timeupdate', warm); }
            };
            film.addEventListener('timeupdate', warm, { signal });
        }
        let outro;
        try {
            const completed = await IntroFilm.play({ signal, clock: CoverTear.visibleTime.bind(CoverTear), onOpening,
                onEnded: video => {
                    outro = IntroOutro.prepare(video);
                }
            });
            if (completed && !signal.aborted && this.currentScene === 1) await this.transitionFilmToAssembly(outro);
        } catch (error) {
            if (error.name !== 'AbortError') console.warn('Intro film interrupted.', error);
        } finally {
            outro?.dispose();
        }
    },

    async transitionFilmToAssembly(outro) {
        this.outroRun?.abort();
        const run = this.outroRun = new AbortController();
        const signal = run.signal;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        try {
            // 不透明高清末幅遮住底下的切场与装载；原声已经在真正片尾停止。
            const from = outro.closingProgress;
            await CoverTear.visibleTime(reduced ? 0 : 1600 * (1 - from), p => outro.close(from + (1 - from) * p), signal);
            outro.cover();
            const assemblyReady = this.runScene2({ retainOutro: true });
            await assemblyReady;
            if (signal.aborted) return;
            outro.ready();
            await IntroOutro.reveal(outro, reduced ? 0 : 1900, signal);
            outro.complete();
        } catch (error) {
            if (error.name !== 'AbortError') console.warn('Film-to-assembly transition unavailable.', error);
        } finally {
            outro.dispose();
            if (this.outroRun === run) this.outroRun = null;
        }
    },

    // 幕二：黄楼营造（真实 Blender 分层模型，按顺序手动拖拽拼装）
    runScene2({ retainOutro = false } = {}) {
        this.switchScene(2, { retainOutro });
        const signal = this.sceneRun.signal;
        this.updateGestureHints([
            '拖拽拼装', '单手滑动旋转', '双手张合缩放'
        ]);

        const workspace = document.getElementById('workspace-huanglou');
        const target = document.getElementById('target-huanglou');
        const guide = document.getElementById('guide-huanglou');
        workspace.querySelectorAll('.wood-part, #huanglou-model-stage, .assembly-title, .assembly-title-en, .model-load-note, .touch-continue').forEach((node) => node.remove());
        guide.classList.remove('active');
        guide.style.display = 'none';
        target.classList.remove('assembled', 'frame-complete', 'model-target');
        target.classList.add('model-target');
        target.replaceChildren();
        return this.runScene2Model(signal).catch((error) => {
            if (signal.aborted || error.name === 'AbortError') return;
            console.warn('Huanglou model could not be loaded.', error);
            const loadNote = document.createElement('div');
            loadNote.className = 'model-load-note';
            loadNote.innerHTML = '构件暂未载入，请轻触重试。<br><small>Components unavailable. Tap to retry.</small><button type="button" class="model-retry">重新载入 · Retry</button>';
            loadNote.querySelector('button').addEventListener('click', () => this.runScene2(), { once: true, signal });
            workspace.appendChild(loadNote);
        });
    },

    async runScene2Model(signal = this.sceneRun.signal) {
        const pending = this.assemblyModule ||= import('./huanglou-assembly.js?v=20261228-perf');
        const { mountAssembly } = await pending.catch(error => {
            if (this.assemblyModule === pending) this.assemblyModule = null;
            throw error;
        });
        if (signal.aborted) return;
        const view = await mountAssembly({
            workspace: document.getElementById('workspace-huanglou'),
            target: document.getElementById('target-huanglou'),
            onNext: () => { if (!signal.aborted) void this.playAssemblyTransition(signal); },
            onComplete: () => {
                if (!signal.aborted) this.updateGestureHints(['单手滑动旋转', '双手张合缩放', '轻触继续']);
            },
            signal,
        });
        if (signal.aborted) { view?.dispose(); return; }
        this.assemblyView = view;
        // Decode the two transparent art layers while the visitor assembles.
        void (this.scrollModule ||= import('./黄楼展卷_连续转场_20261117.js?v=20261128-natural-walk'))
            .then(module => module.preloadScroll())
            .catch(error => { if (!signal.aborted) console.warn('Scroll layers will retry on continue.', error); });
    },

    async playAssemblyTransition(signal) {
        if (this.assemblyTransitionRun || signal.aborted || this.currentScene !== 2 || !this.assemblyView) return;
        const scene = document.getElementById('scene-2');
        const button = scene.querySelector('.assembly-next');
        const view = this.assemblyView;
        const clock = CoverTear.visibleTime.bind(CoverTear);
        const run = this.assemblyTransitionRun = new AbortController();
        const abort = () => run.abort();
        signal.addEventListener('abort', abort, { once: true });
        scene.inert = true;
        button.disabled = true;
        let transition, handedOff = false;
        try {
            const { createScrollTransition } = await (this.scrollModule ||= import('./黄楼展卷_连续转场_20261117.js?v=20261128-natural-walk'));
            if (run.signal.aborted) return;
            transition = await createScrollTransition({ view, scene, signal: run.signal, clock });
            await transition.animate();
            if (signal.aborted || this.currentScene !== 2 || run.signal.aborted) return;
            // Scene 2 can now release its GLB. The painted tower and open scroll
            // remain live DOM layers while the original album loads underneath.
            signal.removeEventListener('abort', abort);
            handedOff = true;
            this.outroRun = run;
            await this.runScene3({ retainOutro: true });
            if (run.signal.aborted || this.currentScene !== 3) return;
            await transition.reveal();
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.warn('Live assembly-to-scroll transition unavailable.', error);
                if (!handedOff && !signal.aborted) button.textContent = '画卷暂未载入，轻触重试';
            }
        } finally {
            signal.removeEventListener('abort', abort);
            transition?.dispose();
            scene.inert = false;
            if (this.outroRun === run) this.outroRun = null;
            if (this.assemblyTransitionRun === run) this.assemblyTransitionRun = null;
            if (!handedOff && !signal.aborted && this.currentScene === 2) {
                view.restoreScrollPose();
                button.disabled = false;
                button.focus();
            }
        }
    },

    async runScene2ModelLegacy() {
        const workspace = document.getElementById('workspace-huanglou');
        const target = document.getElementById('target-huanglou');
        const sceneElement = document.getElementById('scene-2');
        const [{ Scene, PerspectiveCamera, WebGLRenderer, AmbientLight, DirectionalLight, Group, Vector3, Box3, Raycaster, Vector2 }, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
            import('three'),
            import('./vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js'),
            import('./vendor/three-0.161.0/examples/jsm/loaders/DRACOLoader.js')
        ]);

        const stage = document.createElement('div');
        stage.id = 'huanglou-model-stage';
        stage.innerHTML = '<canvas aria-label="黄楼分层三维模型交互画布"></canvas><div class="model-stage-caption"><span>黄楼营造 · 分层构件</span><small>HUANGLOU ASSEMBLY · SECTIONAL PARTS</small></div><div class="model-stage-status">正在载入黄楼构件…<br><small>Loading Huanglou components…</small></div>';
        target.replaceChildren();
        workspace.appendChild(stage);

        const canvas = stage.querySelector('canvas');
        const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.outputColorSpace = 'srgb';
        const modelScene = new Scene();
        const camera = new PerspectiveCamera(30, 1, 0.1, 400);
        modelScene.add(new AmbientLight(0xf1eadc, 2.3));
        const keyLight = new DirectionalLight(0xfff6df, 3.1);
        keyLight.position.set(24, -28, 54);
        modelScene.add(keyLight);
        const fillLight = new DirectionalLight(0x9eb6aa, 1.1);
        fillLight.position.set(-28, 18, 16);
        modelScene.add(fillLight);

        const loader = new GLTFLoader();
        const draco = new DRACOLoader();
        draco.setDecoderPath(new URL('scripts（交互脚本）/vendor/three-0.161.0/examples/jsm/libs/draco/', location.href).href);
        loader.setDRACOLoader(draco);
        const modelNames = [
            ['foundation', 'assets（媒体素材）/huanglou-foundation.glb', '基址 · Foundation'],
            ['lower', 'assets（媒体素材）/huanglou-lower.glb', '下层回廊 · Lower gallery'],
            ['middle', 'assets（媒体素材）/huanglou-middle.glb', '中层楼体 · Middle storey'],
            ['upper', 'assets（媒体素材）/huanglou-upper.glb', '上层重檐 · Upper eaves']
        ];
        const loadModel = (url) => new Promise((resolve, reject) => loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject));
        const roots = await Promise.all(modelNames.map(([, url]) => loadModel(url)));
        const allBounds = new Box3();
        roots.forEach((root) => { root.updateMatrixWorld(true); allBounds.expandByObject(root); });
        const allSize = allBounds.getSize(new Vector3());
        const allCenter = allBounds.getCenter(new Vector3());
        const scale = 22 / Math.max(allSize.x, allSize.y, allSize.z);
        const translation = allCenter.clone().multiplyScalar(-scale);
        const pieces = roots.map((root, index) => {
            root.scale.setScalar(scale);
            root.position.copy(translation);
            root.userData.label = modelNames[index][2];
            root.userData.placed = index === 0;
            root.traverse((node) => {
                node.userData.partRoot = root;
                if (!node.isMesh) return;
                node.castShadow = false;
                node.receiveShadow = false;
                const materials = Array.isArray(node.material) ? node.material : [node.material];
                materials.filter(Boolean).forEach((material) => {
                    material.transparent = true;
                    material.opacity = index === 0 ? 1 : (index === 1 ? 1 : 0.38);
                    material.depthWrite = true;
                });
            });
            modelScene.add(root);
            return root;
        });

        const assemblyAnchor = new Vector3(8, 0, 0);
        // Keep the unplaced layers outside the central build zone in an orderly,
        // intentionally incorrect sequence so the visitor must reconstruct them.
        const shelfOffsets = [
            new Vector3(0, 0, 0),
            new Vector3(-25, 6, 0),
            new Vector3(-22, -5, 0),
            new Vector3(-14, 8, 0)
        ];
        pieces.forEach((root, index) => root.position.add(index === 0 ? assemblyAnchor : shelfOffsets[index]));
        const targetPosition = translation.clone().add(assemblyAnchor);
        const raycaster = new Raycaster();
        const pointer = new Vector2();
        const state = { currentIndex: 1, dragRoot: null, dragStart: null, startPosition: null, orbit: null, pinch: null, yaw: 0.32, pitch: 0.16, zoom: 1 };
        const setOpacity = () => pieces.forEach((root, index) => root.traverse((node) => {
            if (!node.isMesh) return;
            const materials = Array.isArray(node.material) ? node.material : [node.material];
            materials.filter(Boolean).forEach((material) => { material.opacity = index === 0 || root.userData.placed ? 1 : (index === state.currentIndex ? 1 : 0.34); });
        }));
        const updateCamera = () => {
            const distance = 76 / state.zoom;
            camera.position.set(Math.sin(state.yaw) * distance, -Math.cos(state.yaw) * distance, 16 + Math.sin(state.pitch) * distance * 0.65);
            camera.lookAt(0, 0, 7);
        };
        const resize = () => {
            const width = Math.max(1, stage.clientWidth);
            const height = Math.max(1, stage.clientHeight);
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };
        const render = () => { resize(); updateCamera(); renderer.render(modelScene, camera); stage._raf = requestAnimationFrame(render); };
        const pointFromEvent = (event) => {
            const rect = canvas.getBoundingClientRect();
            pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        };
        const completePart = (root) => {
            root.position.copy(targetPosition);
            root.userData.placed = true;
            state.currentIndex += 1;
            setOpacity();
            stage.querySelector('.model-stage-status').innerHTML = state.currentIndex >= pieces.length ? '黄楼构件已合拢<br><small>Assembly complete · drag to inspect</small>' : `请放置：${modelNames[state.currentIndex][2]}<br><small>Place the highlighted component</small>`;
            if (state.currentIndex >= pieces.length) this.finishHuanglouModel(stage, target, sceneElement);
        };
        const onPointerDown = (event) => {
            pointFromEvent(event);
            raycaster.setFromCamera(pointer, camera);
            const hit = raycaster.intersectObjects(modelScene.children, true).find((item) => item.object.userData.partRoot);
            const root = hit && hit.object.userData.partRoot;
            if (root && root === pieces[state.currentIndex] && !root.userData.placed) {
                state.dragRoot = root;
                state.dragStart = { x: event.clientX, y: event.clientY };
                state.startPosition = root.position.clone();
                target.classList.add('highlight');
            } else {
                state.orbit = { x: event.clientX, y: event.clientY, yaw: state.yaw, pitch: state.pitch };
            }
            canvas.setPointerCapture?.(event.pointerId);
        };
        const onPointerMove = (event) => {
            if (state.dragRoot) {
                event.preventDefault();
                const dx = event.clientX - state.dragStart.x;
                const dy = event.clientY - state.dragStart.y;
                state.dragRoot.position.set(state.startPosition.x + dx * 0.045, state.startPosition.y, state.startPosition.z - dy * 0.045);
            } else if (state.orbit) {
                state.yaw = state.orbit.yaw - (event.clientX - state.orbit.x) * 0.008;
                state.pitch = Math.max(-0.2, Math.min(0.65, state.orbit.pitch + (event.clientY - state.orbit.y) * 0.006));
            }
        };
        const onPointerUp = (event) => {
            if (state.dragRoot) {
                const rect = target.getBoundingClientRect();
                const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
                if (inside) completePart(state.dragRoot); else state.dragRoot.position.copy(state.startPosition);
                state.dragRoot = null;
                target.classList.remove('highlight');
            }
            state.orbit = null;
        };
        const onWheel = (event) => { event.preventDefault(); state.zoom = Math.max(0.72, Math.min(1.65, state.zoom * (event.deltaY > 0 ? 0.92 : 1.08))); };
        const touchDistance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
        const onTouchStart = (event) => {
            if (event.touches.length !== 2) return;
            event.preventDefault();
            state.pinch = { distance: touchDistance(event.touches), zoom: state.zoom };
            state.orbit = null;
            state.dragRoot = null;
        };
        const onTouchMove = (event) => {
            if (event.touches.length !== 2 || !state.pinch) return;
            event.preventDefault();
            const ratio = touchDistance(event.touches) / Math.max(1, state.pinch.distance);
            state.zoom = Math.max(0.72, Math.min(1.65, state.pinch.zoom * ratio));
        };
        const onTouchEnd = () => { state.pinch = null; };
        canvas.addEventListener('pointerdown', onPointerDown);
        canvas.addEventListener('pointermove', onPointerMove, { passive: false });
        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointercancel', onPointerUp);
        canvas.addEventListener('wheel', onWheel, { passive: false });
        canvas.addEventListener('touchstart', onTouchStart, { passive: false });
        canvas.addEventListener('touchmove', onTouchMove, { passive: false });
        canvas.addEventListener('touchend', onTouchEnd);
        stage.querySelector('.model-stage-status').innerHTML = `请放置：${modelNames[1][2]}<br><small>Place the highlighted component</small>`;
        window.__huanglouModelState = { loaded: true, pieces: pieces.length, placed: () => pieces.filter((piece) => piece.userData.placed).length };
        setOpacity();
        render();
    },

    finishHuanglouModel(stage, target, sceneElement) {
        target.classList.add('frame-complete');
        const title = document.createElement('div');
        title.className = 'assembly-title yuwei-tag';
        title.innerText = '黄楼重光';
        document.getElementById('workspace-huanglou').appendChild(title);
        const titleEn = document.createElement('div');
        titleEn.className = 'assembly-title-en en-copy';
        titleEn.innerHTML = '<strong>HUANGLOU RECONSTRUCTED</strong><br><span class="body-en" lang="en">Interpretive reconstruction complete</span>';
        document.getElementById('workspace-huanglou').appendChild(titleEn);
        this.updateGestureHints([
            '单手滑动旋转', '双手张合缩放', '轻触继续'
        ]);
        this.addTouchContinue(sceneElement, () => this.runScene3(), this.sceneRun.signal);
    },

    // 模型加载失败时保留原有可交互流程，避免任何环境下出现空白幕二。
    runScene2TextFallback() {
        const workspace = document.getElementById('workspace-huanglou');
        const target = document.getElementById('target-huanglou');
        target.classList.remove('model-target');
        const parts = ['台基', '平台栏杆', '下层楼身', '下层屋盖', '上层楼身', '上层檐部', '上层屋盖'];
        let placed = 0;
        parts.forEach((name, idx) => {
            const el = document.createElement('div');
            el.className = 'wood-part';
            el.style.left = (8 + idx * 4) + 'cqw';
            el.style.top = (6 + idx * 7) + 'cqw';
            const inner = document.createElement('div');
            inner.className = 'wood-part-inner vertical-text-box !text-[1.2vw]';
            inner.innerText = name;
            el.appendChild(inner);
            workspace.appendChild(el);
            this.makeDraggable(el, target, () => {
                placed += 1;
                el.classList.add('placed');
                if (placed === parts.length) this.finishHuanglouModel(workspace, target, document.getElementById('scene-2'));
            });
        });
    },

    // 幕三：宏观建筑形制册页展示 (全自动原地渐隐)
    runScene3({ retainOutro = false } = {}) {
        this.switchScene(3, { retainOutro });
        this.updateGestureHints(["全自动图录演示中——无需交互"]);
        return this.renderAlbumPages('album-macro', macroData, '一·整体建筑形制', () => this.runScene4());
    },

    // 幕四：斗拱硬核拆解拼装
    runScene4() {
        this.switchScene(4);
        const requestedChapter = this.previewMode ? Number(new URLSearchParams(window.location.search).get('previewDougong')) : 0;
        this.dougongIndex = requestedChapter >= 1 && requestedChapter <= 3 ? requestedChapter - 1 : 0;
        this.renderDougong();
    },

    // 幕五：微观建筑形制册页展示 (全自动)
    runScene5() {
        this.switchScene(5);
        IntroFilm.preloadEnding().catch(error => console.warn('Ending video preparation unavailable.', error));
        this.updateGestureHints(["全自动图录演示中——无需交互"]);
        this.renderAlbumPages('album-micro', microData, '三·细部标志构件', () => this.runScene6());
    },


    // 建筑形制册页：预备下一页，在本页第二周结束时叠化交接。
    async playModelAlbum(contentArea, container, dataArray, signal, onComplete) {
        const CROSSFADE_MS = 900;
        const readableText = value => this.textFromMarkup(value.replace(/<br\s*\/?\s*>|\|/gi, '\n').replace(/<\/p>/gi, '\n\n'));
        // 全部建筑模型共用同一周时长，文字同步调整显现速度。
        const models = dataArray.filter(item => item.model);
        const modelDuration = Math.max(...(models.length ? models : dataArray).map(item => Math.max(readableText(item.desc).length, readableText(item.descEn).length))) * 34;
        const pages = new Set();
        const playbackLog = [];
        const transitions = [];
        const cleanup = page => { page.removeSkip?.(); page.viewer?.dispose(); page.el.remove(); pages.delete(page); };
        const abort = () => { [...pages].forEach(cleanup); };
        signal.addEventListener('abort', abort, { once: true });
        const prepare = async index => {
            if (index >= dataArray.length || signal.aborted) return null;
            const data = dataArray[index];
            const el = document.createElement('div');
            el.className = 'album-page bilingual-page absolute inset-0 w-full h-full';
            el.dataset.albumPage = String(index + 1);
            el.style.transition = `opacity ${CROSSFADE_MS}ms ease`;
            el.innerHTML = `
                <div class="album-visual-column">
                    <div class="album-title-pair">
                        <div class="album-title yuwei-tag !h-auto">${data.title}</div>
                        <div class="album-model-subtitle" lang="en">${data.titleEn}</div>
                    </div>
                    <div class="album-model-space" role="img" aria-label="${data.title}${data.pendingModel ? '模型待提供' : '模型展示区'}" data-model-status="${data.pendingModel ? 'awaiting-source' : 'loading'}">${data.pendingModel ? `<div class="album-model-pending"><span>${data.title}</span><small>模型待接入</small></div>` : ''}</div>
                </div>
                <div class="album-copy-pair">
                    <div class="album-description vertical-text-box text-left"></div>
                    <div class="album-description-en">
                        <div class="album-title-en-inline">${data.titleEn}</div>
                        <div class="album-description-en-copy"></div>
                    </div>
                </div>`;
            contentArea.appendChild(el);
            const zh = el.querySelector('.album-description');
            const en = el.querySelector('.album-description-en-copy');
            const markup = value => value.replace(/<br\s*\/?\s*>|\|/gi, '\n').replace(/<\/p>/gi, '\n\n');
            const page = { index, data, el, zh, en, viewer: null,
                zhText: this.textFromMarkup(markup(data.desc)), enText: this.textFromMarkup(markup(data.descEn)) };
            pages.add(page);
            if (data.model) {
                try {
                    const { createHallViewer } = await import('./hall-viewer.js?v=20261229-spatial1');
                    if (signal.aborted) return null;
                    page.viewer = await createHallViewer(el.querySelector('.album-model-space'), {
                        signal, file: data.model, label: data.title,
                        view: data.view, materialPolicy: data.materialPolicy
                    });
                } catch (error) {
                    if (signal.aborted) return null;
                    console.error(`${data.title}模型加载失败`, error);
                }
            }
            if (signal.aborted) { cleanup(page); return null; }
            // 隐藏页按全文适配字号，再清空以等待逐字显现。
            zh.textContent = page.zhText;
            en.textContent = page.enText;
            this.fitTextToBox(zh, 1, 'important');
            this.fitTextToBox(en, 1);
            const width = document.getElementById('app').clientWidth;
            for (const text of [zh, en]) {
                if (text.style.fontSize.endsWith('px')) {
                    text.style.setProperty('font-size', `${parseFloat(text.style.fontSize) * 100 / width}cqw`, 'important');
                }
                text.textContent = '';
            }
            return page;
        };
        const play = async (page, overlapping = false) => {
            if (!page || signal.aborted) return;
            try {
                const upcoming = prepare(page.index + 1);
                void page.el.offsetWidth;
                page.el.classList.add('show');
                if (!overlapping) await this.delay(this.previewMode ? 220 : 1000);
                if (signal.aborted) return;
                const duration = page.viewer ? modelDuration : (this.previewMode ? 1 : Math.max(page.zhText.length, page.enText.length) * 34);
                page.viewer?.start(duration);
                await new Promise(resolve => {
                    const done = () => { signal.removeEventListener('abort', done); resolve(); };
                    signal.addEventListener('abort', done, { once: true });
                    this.typeBilingualSynchronized(page.zh, page.en, page.zhText, page.enText, duration, done);
                });
                if (signal.aborted) return;
                // 预加载未完成时也接受点击，等下一页就绪再从本页发起叠化。
                let skipRequested = false;
                let skipTurn;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'album-skip';
                button.textContent = '跳过';
                button.setAttribute('aria-label', '跳过' + page.data.title + '的第二圈');
                button.hidden = true;
                // The last two glyphs still have their own opacity transitions.
                // Wait for both without delaying the original second orbit.
                const lastGlyphs = [page.zh.lastElementChild, page.en.lastElementChild].filter(Boolean);
                let revealId = 0;
                const revealSkip = () => {
                    if (signal.aborted || !button.isConnected) return;
                    if (lastGlyphs.every(el => Number(getComputedStyle(el).opacity) >= .999)) button.hidden = false;
                    else revealId = requestAnimationFrame(revealSkip);
                };
                revealId = requestAnimationFrame(revealSkip);
                const requestSkip = event => {
                    event.stopPropagation();
                    if (signal.aborted || skipRequested) return;
                    skipRequested = true;
                    button.disabled = true;
                    skipTurn?.();
                };
                page.removeSkip = () => {
                    cancelAnimationFrame(revealId);
                    button.removeEventListener('click', requestSkip);
                    button.remove();
                    page.removeSkip = null;
                };
                button.addEventListener('click', requestSkip, { once: true });
                container.querySelector('.wojiao-inner').appendChild(button);

                const next = await upcoming;
                if (signal.aborted) return;
                const finishScore = !next && this.currentScene === 5 && !this.previewMode;
                let fading = false;
                const crossfade = () => {
                    if (signal.aborted || fading) return;
                    fading = true;
                    page.removeSkip();
                    // 跳过末页时撤销待触发的尾奏，并淡出已在播放的配乐。
                    if (skipRequested && finishScore) ExhibitScore.fade(CROSSFADE_MS / 1000);
                    page.el.classList.remove('show');
                    const transition = { from: page.data.title, to: next?.data.title || null, durationMs: CROSSFADE_MS, time: performance.now(), overlap: Boolean(next) };
                    transitions.push(transition);
                    container.dataset.crossfades = JSON.stringify(transitions);
                    if (next) {
                        void play(next, true);
                        setTimeout(() => {
                            if (signal.aborted || !page.el.isConnected || !next.el.isConnected) return;
                            transition.midpoint = { outgoing: Number(getComputedStyle(page.el).opacity), incoming: Number(getComputedStyle(next.el).opacity) };
                            container.dataset.crossfades = JSON.stringify(transitions);
                        }, CROSSFADE_MS / 2);
                    }
                };
                if (page.viewer) {
                    if (finishScore && !skipRequested) ExhibitScore.finish(duration - Math.min(800, duration / 4));
                    const finished = page.viewer.finish({ onFade: crossfade });
                    skipTurn = () => page.viewer.skipTurn();
                    if (skipRequested) skipTurn();
                    await finished;
                    if (signal.aborted) return;
                    playbackLog.push({ title: page.data.title,
                        timing: JSON.parse(page.el.querySelector('.album-model-space').dataset.playback),
                        turnMs: Number(page.el.querySelector('.album-model-space').dataset.rotationDurationMs),
                        englishCharacters: page.en.textContent.length });
                    container.dataset.modelPlaybacks = JSON.stringify(playbackLog);
                } else {
                    if (!skipRequested) {
                        await new Promise(resolve => {
                            const timer = setTimeout(done, this.previewMode ? 2200 : 7200);
                            function done() {
                                clearTimeout(timer);
                                signal.removeEventListener('abort', done);
                                resolve();
                            }
                            skipTurn = done;
                            signal.addEventListener('abort', done, { once: true });
                        });
                    }
                    if (signal.aborted) return;
                    crossfade();
                    await this.delay(CROSSFADE_MS);
                }
                if (signal.aborted) return;
                cleanup(page);
                if (!next) {
                    signal.removeEventListener('abort', abort);
                    await this.delay(1000);
                    if (!signal.aborted) onComplete();
                }
            } catch (error) {
                page.removeSkip?.();
                if (!signal.aborted) console.error('建筑形制自动展示失败', error);
            }
        };
        const first = await prepare(0);
        if (!signal.aborted) void play(first);
    },

    // 纯古典册页翻页引擎：严格对齐，原地渐隐渐显
    renderAlbumPages(containerId, dataArray, chapterTitle, onComplete) {
        const signal = this.sceneRun.signal;
        const container = document.getElementById(containerId);
        container.classList.add('album-reference-layout');
        container.dataset.entryCount = String(dataArray.length);
        container.dataset.entries = JSON.stringify(dataArray.map(item => ({ title: item.title, titleEn: item.titleEn, model: item.model || null })));
        const macro = containerId === 'album-macro';
        const chapterEn = macro ? 'I. OVERALL ARCHITECTURAL FORMS' : 'III. SIGNATURE ARCHITECTURAL DETAILS';
        const chapterHeading = `<div class="chapter-heading" aria-label="${macro ? '第一章：整体建筑形制' : '第三章：细部标志构件'}"><span class="chapter-stamp" aria-hidden="true">${macro ? '壹' : '叁'}</span><span class="chapter-title-vertical seal-mark">${macro ? '整体建筑形制' : '细部标志构件'}</span></div>`;

        container.innerHTML = `
            <div class="wojiao-inner">
                <div class="wojiao-line"></div>
                <div class="corner-ornament co-tl"></div><div class="corner-ornament co-tr"></div>
                <div class="corner-ornament co-bl"></div><div class="corner-ornament co-br"></div>
                ${chapterHeading}
                <div class="album-chapter-en">${chapterEn}${macro ? '' : ' · 中文 / ENGLISH'}</div>
                <div id="${containerId}-content" class="absolute inset-[3vw]"></div>
            </div>
        `;

        const contentArea = document.getElementById(`${containerId}-content`);
        return this.playModelAlbum(contentArea, container, dataArray, signal, onComplete);
    },

    async renderDougong() {
        this.dougongRun?.abort();
        this.dougongRun = new AbortController();
        const signal = this.dougongRun.signal;
        if (this.dougongIndex >= dougongData.length) {
            this.runScene5();
            return;
        }

        this.updateGestureHints([
            '拖拽拼装', '滑动旋转', '松指放置'
        ]);

        const data = dougongData[this.dougongIndex];
        const infoPanel = document.getElementById('dougong-info');
        const workspace = document.getElementById('dougong-workspace');
        const guide = document.getElementById('guide-dougong');
        guide.classList.remove('active');
        guide.style.display = 'none';

        infoPanel.innerHTML = '';
        workspace.innerHTML = '';
        infoPanel.style.opacity = 0;

        // All three sets use the same real-model assembly, explosion and placement flow.
        await this.renderColumnDougong(workspace, infoPanel, signal);
        return;

        infoPanel.innerHTML = `
            <div class="dougong-title yuwei-tag">${data.title}</div>
            <div class="dougong-title-en">${data.titleEn}</div>
            <div class="dougong-description vertical-text-box" id="dg-desc-${this.dougongIndex}"></div>
            <div class="dougong-description-en" id="dg-desc-en-${this.dougongIndex}"></div>
            <div class="dougong-part-note" id="dg-part-note-${this.dougongIndex}"></div>
        `;

        await this.delay(600);
        if (signal.aborted || this.currentScene !== 4) return;
        infoPanel.style.opacity = 1;

        const descEl = document.getElementById(`dg-desc-${this.dougongIndex}`);
        const descEnEl = document.getElementById(`dg-desc-en-${this.dougongIndex}`);
        const descZh = this.textFromMarkup(data.desc);
        const descEn = this.textFromMarkup(data.descEn);
        const duration = this.previewMode ? 1 : Math.max(descZh.length, descEn.length) * 32;
        this.typeBilingualSynchronized(descEl, descEnEl, descZh, descEn, duration, () => {
            if (signal.aborted || this.currentScene !== 4) return;
            this.fitTextToBox(descEl, 9);
            this.fitTextToBox(descEnEl, 8);
            this.startDougongInteraction(data, workspace, guide, infoPanel);
        });
    },

    async renderColumnDougong(workspace, infoPanel, signal) {
        const chapterIndex = this.dougongIndex;
        infoPanel.innerHTML = `
            <div class="dougong-title yuwei-tag"></div>
            <div class="dougong-title-en"></div>
            <section class="column-info-section">
                <h3>构造 <span>· STRUCTURE</span></h3>
                <p></p><p class="en"></p>
            </section>
            <section class="column-info-section">
                <h3>作用 <span>· FUNCTION</span></h3>
                <p></p><p class="en"></p>
            </section>
            <section class="column-info-current" aria-live="polite" hidden>
            </section>
            <div class="column-info-footer"></div>`;
        infoPanel.style.opacity = 1;
        workspace.innerHTML = '<div class="column-loading" role="status">正在载入斗拱构件…<small>Loading the bracket set…</small></div>';
        const current = infoPanel.querySelector('.column-info-current');
        const showPart = part => {
            const name = document.createElement('h3'); name.textContent = part.name;
            const nameEn = document.createElement('div'); nameEn.className = 'column-current-name-en'; nameEn.textContent = part.nameEn;
            const description = document.createElement('p'); description.textContent = part.role;
            const english = document.createElement('p'); english.className = 'en'; english.textContent = part.roleEn;
            current.replaceChildren(name, nameEn, description, english);
            current.hidden = false;
        };
        try {
            const { loadColumnMetadata } = await import('./column-metadata.js?v=20261024-three-chapters');
            const metadata = await loadColumnMetadata({ signal, index: chapterIndex });
            if (signal.aborted) return;
            infoPanel.querySelector('.dougong-title').textContent = metadata.title;
            infoPanel.querySelector('.dougong-title-en').textContent = metadata.titleEn;
            const sections = infoPanel.querySelectorAll('.column-info-section');
            for (const [section, copy] of [[sections[0], metadata.construction], [sections[1], metadata.role]]) {
                section.querySelector('p:not(.en)').textContent = copy.zh;
                section.querySelector('.en').textContent = copy.en;
            }
            // Keep the description visible even when WebGL or a model request fails.
            const { createColumnAssembly } = await import('./column-assembly.js?v=20261229-spatial1');
            if (signal.aborted) return;
            await createColumnAssembly(workspace, {
                signal, metadata, continueHost: infoPanel.querySelector('.column-info-footer'),
                onPart: part => {
                    if (signal.aborted) return;
                    showPart(part);
                },
                onPhase: phase => {
                    if (signal.aborted) return;
                    if (phase === 'assembling') this.updateGestureHints(['拖拽拼装', '滑动旋转', '松指放置']);
                    if (phase === 'exploding' || phase === 'rotating') {
                        this.updateGestureHints(['无交互——自动播放中']);
                    }
                    if (phase === 'complete') {
                        current.hidden = true;
                        current.replaceChildren();
                        this.updateGestureHints(['轻触继续']);
                    }
                },
                onComplete: () => {
                    if (signal.aborted || this.currentScene !== 4) return;
                    this.dougongIndex = chapterIndex + 1;
                    this.renderDougong();
                }
            });
        } catch (error) {
            if (signal.aborted || error?.name === 'AbortError') return;
            console.error('斗拱模型载入失败', error);
            workspace.innerHTML = '<div class="column-loading" role="alert">斗拱模型暂未载入<small>The model could not be loaded.</small><button type="button" class="column-retry">重新载入 · Retry</button></div>';
            workspace.querySelector('.column-retry').addEventListener('click', () => this.renderDougong(), { signal, once: true });
        }
    },

    startDougongInteraction(data, workspace, guide, infoPanel) {
        const signal = this.dougongRun.signal;
        const baseId = `dg-base-${this.dougongIndex}`;
        const base = document.createElement('div');
        base.id = baseId;
        base.className = 'target-base w-[14vw] h-[34vw] absolute bottom-[4vw] right-[6vw] flex-col';
        base.innerHTML = `<span class="vertical-text-box text-[1.4vw] text-[var(--c-ink-light)]">铺作基址</span><span class="target-base-en">PUZUO ASSEMBLY BASE</span>`;
        workspace.appendChild(base);

        // 仅在斗拱拼装的第一步指引，后续构件及轮次不重复出现。
        guide.classList.toggle('active', this.dougongIndex === 0);
        guide.style.display = this.dougongIndex === 0 ? 'flex' : 'none';
        document.getElementById('dg-guide-text').innerText = "依次建造";

        let step = 0;
        const partEls = [];
        const partCount = data.parts.length;
        const columnCount = partCount >= 10 ? 3 : (partCount >= 6 ? 2 : 1);
        const rowCount = Math.ceil(partCount / columnCount);
        const placedColumnCount = partCount >= 10 ? 2 : 1;
        const placedRowCount = Math.ceil(partCount / placedColumnCount);
        const placedHeight = partCount >= 10 ? 4.6 : (partCount >= 6 ? 7 : 10);
        const placedRowStep = placedRowCount > 1 ? (31 - placedHeight) / (placedRowCount - 1) : 0;
        const startRowStep = rowCount > 1 ? Math.min(9, (34 - placedHeight) / (rowCount - 1)) : 0;
        const partNote = document.getElementById(`dg-part-note-${this.dougongIndex}`);
        const updatePartNote = (part, idx) => {
            partNote.innerHTML = `<strong>【${data.interactionLabel}】${part.name}（${idx + 1}/${partCount}）</strong>　${part.copy}<span class="part-en"><strong>${data.interactionEn} · ${part.nameEn} (${idx + 1}/${partCount})</strong>　${part.copyEn}</span>`;
            this.fitTextToBox(partNote, 10);
        };
        updatePartNote(data.parts[0], 0);

        data.parts.forEach((part, idx) => {
            const pEl = document.createElement('div');
            pEl.className = 'wood-part';
            const column = idx % columnCount;
            const row = Math.floor(idx / columnCount);
            pEl.style.left = (4.5 + column * 7) + 'cqw';
            pEl.style.top = (4 + row * startRowStep) + 'cqw';
            pEl.style.height = placedHeight + 'cqw';
            pEl.setAttribute('role', 'button');
            pEl.setAttribute('aria-label', `${part.name}：${part.copy} / ${part.nameEn}. ${part.copyEn.replace(/<[^>]+>/g, '')}`);

            const inner = document.createElement('div');
            inner.className = 'wood-part-inner vertical-text-box !text-[1.1vw]';
            inner.innerText = part.name;
            inner.style.fontSize = (partCount >= 10 ? 0.78 : 0.95) + 'cqw';
            inner.style.lineHeight = '1.2';
            pEl.appendChild(inner);
            pEl.addEventListener('pointerdown', () => updatePartNote(part, idx), { signal });

            if (idx !== 0) {
                pEl.style.opacity = '0.4';
                pEl.style.pointerEvents = 'none';
            }
            workspace.appendChild(pEl);
            partEls.push(pEl);

            let placedOnce = false;
            const placePart = async () => {
                if (placedOnce || signal.aborted || idx !== step) return;
                placedOnce = true;
                if (step === 0) base.replaceChildren();
                pEl.classList.add('placed');
                pEl.style.position = 'absolute';
                const placedColumn = step % placedColumnCount;
                const placedRow = Math.floor(step / placedColumnCount);
                pEl.style.left = ((placedColumn + 1) * 100 / (placedColumnCount + 1)) + '%';
                pEl.style.right = 'auto';
                pEl.style.transform = 'translateX(-50%)';
                pEl.style.top = (1 + placedRow * placedRowStep) + 'cqw';
                pEl.style.bottom = 'auto';
                pEl.style.zIndex = 20 - step;
                base.appendChild(pEl);

                inner.style.color = 'var(--c-seal-red)';
                inner.style.fontWeight = '900';

                step++;
                guide.classList.remove('active');
                guide.style.display = 'none';

                if (step < data.parts.length) {
                    const nextEl = partEls[step];
                    nextEl.style.opacity = '1';
                    nextEl.style.pointerEvents = 'auto';
                    updatePartNote(data.parts[step], step);
                } else {
                    base.classList.add('frame-complete');
                    await this.delay(800);
                    if (signal.aborted || this.currentScene !== 4) return;
                    this.showMechanicsAndObserve(data.mechanics, data.mechanicsEn, infoPanel, baseId);
                }
            };

            this.makeDraggable(pEl, base, placePart, { signal });
        });
    },

    async showMechanicsAndObserve(mechanicsText, mechanicsEn, infoPanel, baseId) {
        // 浮现力学科普
        const mechDiv = document.createElement('div');
        mechDiv.className = 'dougong-mechanics opacity-0 transition-opacity duration-1000 border-l-[2px] border-[var(--c-seal-red)]';
        mechDiv.innerHTML = `<div class="mechanics-cn">${mechanicsText}</div><div class="mechanics-en">${mechanicsEn}</div>`;
        document.getElementById(baseId).parentElement.appendChild(mechDiv);
        this.fitTextToBox(mechDiv, 9);

        void mechDiv.offsetWidth;
        mechDiv.style.opacity = 1;

        this.updateGestureHints([
            '单手滑动旋转', '双手张合缩放', '轻触继续'
        ]);

        // 开启3D把玩，完成后进入下一个斗拱
        this.enable3DObservation(baseId, () => {
            this.dougongIndex++;
            this.renderDougong();
        }, { signal: this.dougongRun.signal });
    },

    // 幕六：最终版结尾原片；播完经同一烟雾回到手动启幕页，等待下一位用户。
    async runScene6() {
        this.switchScene(6);
        document.getElementById('app').classList.add('is-film-sequence');
        this.updateGestureHints(["无交互——自动播放中"]);
        IntroMist.prewarm();
        this.filmRun = new AbortController();
        const signal = this.filmRun.signal;
        let outro;
        try {
            const completed = await IntroFilm.play({ segment: 'ending', signal,
                clock: CoverTear.visibleTime.bind(CoverTear),
                onClosing: (video, progress) => {
                    outro ||= IntroOutro.prepare(video, { live: true });
                    outro.close(progress);
                },
                onEnded: video => {
                    outro ||= IntroOutro.prepare(video);
                    outro.close(1);
                }
            });
            if (!completed || signal.aborted || this.currentScene !== 6) return;
            this.outroRun?.abort();
            const run = this.outroRun = new AbortController();
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const from = outro.closingProgress;
            await CoverTear.visibleTime(reduced ? 0 : 1600 * (1 - from), p => outro.close(from + (1 - from) * p), run.signal);
            outro.cover();
            // 先准备启幕页再揭雾；此处不启动封面动画或原声视频。
            await StartGate.prepare();
            if (run.signal.aborted) return;
            this.runStartScreen({ retainOutro: true });
            outro.ready();
            await IntroOutro.reveal(outro, reduced ? 0 : 1900, run.signal);
            outro.complete();
            if (this.outroRun === run) this.outroRun = null;
        } catch (error) {
            if (error.name !== 'AbortError') console.warn('Ending film interrupted.', error);
        } finally { outro?.dispose(); }
    },

    async createIntroParticleEffect(root) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
        await document.fonts.ready;
        const canvas = document.getElementById('intro-particle-canvas');
        const rootRect = root.getBoundingClientRect();
        const width = Math.max(1, Math.round(rootRect.width));
        const height = Math.max(1, Math.round(rootRect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const context = canvas.getContext('2d');
        context.setTransform(dpr, 0, 0, dpr, 0, 0);

        const sampler = document.createElement('canvas');
        sampler.width = width;
        sampler.height = height;
        const sampleContext = sampler.getContext('2d', { willReadFrequently: true });
        const particles = [];
        const sampleLayer = (drawLayer, color, step, acceptPixel = null) => {
            sampleContext.clearRect(0, 0, width, height);
            drawLayer(sampleContext);
            const pixels = sampleContext.getImageData(0, 0, width, height).data;
            for (let y = 0; y < height; y += step) {
                for (let x = 0; x < width; x += step) {
                    const offset = (y * width + x) * 4;
                    const alpha = pixels[offset + 3];
                    if (acceptPixel && !acceptPixel(pixels[offset], pixels[offset + 1], pixels[offset + 2], x, y)) continue;
                    if (alpha < 68 || Math.random() > 0.86) continue;
                    const angle = Math.random() * Math.PI * 2;
                    const distance = width * (0.075 + Math.random() * 0.22);
                    const targetX = x + (Math.random() - 0.5) * step * 0.7;
                    const targetY = y + (Math.random() - 0.5) * step * 0.7;
                    particles.push({
                        targetX,
                        targetY,
                        startX: targetX + Math.cos(angle) * distance + (Math.random() - 0.5) * width * 0.08,
                        startY: targetY + Math.sin(angle) * distance + (Math.random() - 0.5) * height * 0.12,
                        x: targetX,
                        y: targetY,
                        color,
                        radius: 0.55 + Math.random() * 1.15,
                        opacity: 0.42 + Math.random() * 0.52,
                        phase: Math.random() * Math.PI * 2,
                        releaseAngle: angle + (Math.random() - 0.5) * 1.4,
                        releaseDistance: width * (0.08 + Math.random() * 0.26)
                    });
                }
            }
        };

        if (root.classList.contains('reference-cover')) {
            const reference = root.querySelector('.cover-reference');
            await reference.decode();
            sampleLayer(ctx => ctx.drawImage(reference, 0, 0, width, height), '#3f4d40', this.previewMode ? 7 : 6,
                (r, g, b, x, y) => x > width * 0.023 && x < width * 0.56 &&
                    y > height * 0.115 && y < height * 0.645 &&
                    r < 140 && g < 150 && b < 135 && Math.abs(r - g) < 35);
            return { canvas, context, width, height, particles };
        }

        const maskImage = new Image();
        maskImage.src = new URL('assets（媒体素材）/黄楼图_横题字.png', document.baseURI).href;
        await maskImage.decode();
        const calligraphy = document.querySelector('.intro-calligraphy').getBoundingClientRect();
        sampleLayer((ctx) => {
            const boxX = calligraphy.left - rootRect.left;
            const boxY = calligraphy.top - rootRect.top;
            const scale = Math.min(calligraphy.width / maskImage.naturalWidth, calligraphy.height / maskImage.naturalHeight);
            const drawWidth = maskImage.naturalWidth * scale;
            const drawHeight = maskImage.naturalHeight * scale;
            ctx.drawImage(maskImage, boxX + (calligraphy.width - drawWidth) / 2, boxY + (calligraphy.height - drawHeight) / 2, drawWidth, drawHeight);
        }, '#183e32', this.previewMode ? 7 : 6);

        const sampleTextElement = (selector, color, step) => {
            const element = document.querySelector(selector);
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            sampleLayer((ctx) => {
                ctx.fillStyle = '#000';
                ctx.textBaseline = 'top';
                ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                ctx.fillText(element.textContent, rect.left - rootRect.left, rect.top - rootRect.top);
            }, color, step);
        };
        sampleTextElement('.cover-title-en-main', '#294f41', this.previewMode ? 7 : 6);
        sampleTextElement('.cover-title-en-accent', '#173e32', this.previewMode ? 7 : 6);

        if (particles.length > 6200) {
            particles.sort(() => Math.random() - 0.5);
            particles.length = 6200;
        }
        return { canvas, context, width, height, particles };
    },

    animateIntroParticleEffect(effect, mode, duration) {
        if (!effect || !effect.particles.length) return this.delay(duration);
        const { context, width, height, particles } = effect;
        if (mode === 'scatter') {
            particles.forEach((particle) => {
                particle.startX = particle.targetX;
                particle.startY = particle.targetY;
                particle.endX = particle.targetX + Math.cos(particle.releaseAngle) * particle.releaseDistance;
                particle.endY = particle.targetY + Math.sin(particle.releaseAngle) * particle.releaseDistance - height * (0.025 + Math.random() * 0.1);
            });
        }
        const render = (progress) => {
            context.clearRect(0, 0, width, height);
            const eased = mode === 'gather'
                ? 1 - Math.pow(1 - progress, 3)
                : progress * progress * (3 - 2 * progress);
            const colors = [...new Set(particles.map(particle => particle.color))];
            colors.forEach((color) => {
                context.beginPath();
                context.fillStyle = color;
                particles.forEach((particle) => {
                    if (particle.color !== color) return;
                    const turbulence = Math.sin(progress * 12 + particle.phase) * (mode === 'gather' ? 11 * (1 - eased) : 7 * (1 - progress));
                    if (mode === 'gather') {
                        particle.x = particle.startX + (particle.targetX - particle.startX) * eased + turbulence;
                        particle.y = particle.startY + (particle.targetY - particle.startY) * eased + Math.cos(progress * 10 + particle.phase) * 8 * (1 - eased);
                    } else {
                        particle.x = particle.startX + (particle.endX - particle.startX) * eased + turbulence;
                        particle.y = particle.startY + (particle.endY - particle.startY) * eased + Math.cos(progress * 9 + particle.phase) * 5 * (1 - progress);
                    }
                    const alpha = mode === 'gather'
                        ? Math.min(1, progress * 2.5) * particle.opacity
                        : (1 - eased) * particle.opacity;
                    if (alpha <= 0.015) return;
                    context.moveTo(particle.x + particle.radius, particle.y);
                    context.arc(particle.x, particle.y, particle.radius * (0.8 + alpha * 0.55), 0, Math.PI * 2);
                });
                context.fill();
            });
        };
        return new Promise((resolve) => {
            const start = performance.now();
            const frame = (now) => {
                const progress = Math.min(1, (now - start) / duration);
                render(progress);
                if (progress < 1) {
                    requestAnimationFrame(frame);
                } else {
                    if (mode === 'scatter') context.clearRect(0, 0, width, height);
                    resolve();
                }
            };
            requestAnimationFrame(frame);
        });
    },

    textFromMarkup(value) {
        const probe = document.createElement('div');
        probe.innerHTML = String(value).replace(/\|/g, '<br>');
        return (probe.innerText || probe.textContent || '')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    },

    // 工具：按同一时间进度同步显现中英文。
    typeBilingualSynchronized(zhElement, enElement, zhText, enText, duration, onComplete) {
        const signal = this.currentScene === 4 ? this.dougongRun?.signal : this.sceneRun?.signal;
        if (signal?.aborted) return;
        zhElement.innerHTML = '';
        enElement.innerHTML = '';
        const appendUntil = (element, text, start, end) => {
            for (let index = start; index < end; index++) {
                if (text[index] === '\n' || text[index] === '|') {
                    element.appendChild(document.createElement('br'));
                    continue;
                }
                const span = document.createElement('span');
                span.textContent = text[index];
                span.style.opacity = '0';
                span.style.transition = 'opacity 0.24s ease';
                element.appendChild(span);
                requestAnimationFrame(() => { span.style.opacity = '1'; });
            }
        };
        const startTime = performance.now();
        let zhIndex = 0;
        let enIndex = 0;
        let frameId = 0;
        const cancel = () => cancelAnimationFrame(frameId);
        signal?.addEventListener('abort', cancel, { once: true });
        const tick = (now) => {
            if (signal?.aborted) return;
            const progress = Math.min(1, (now - startTime) / duration);
            const nextZh = Math.floor(progress * zhText.length);
            const nextEn = Math.floor(progress * enText.length);
            appendUntil(zhElement, zhText, zhIndex, nextZh);
            appendUntil(enElement, enText, enIndex, nextEn);
            zhIndex = nextZh;
            enIndex = nextEn;
            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            } else {
                signal?.removeEventListener('abort', cancel);
                appendUntil(zhElement, zhText, zhIndex, zhText.length);
                appendUntil(enElement, enText, enIndex, enText.length);
                if (onComplete) onComplete();
            }
        };
        frameId = requestAnimationFrame(tick);
    },

    typeTextVertical(element, text, speed, onComplete) {
        element.innerHTML = '';
        let i = 0;

        let currentP = document.createElement('p');
        currentP.style.margin = '0';
        currentP.style.padding = '0';
        currentP.style.marginRight = '1.5vw'; // 消除浏览器默认边距，保证绝对对齐
        element.appendChild(currentP);

        const timer = setInterval(() => {
            if (i >= text.length) {
                clearInterval(timer);
                this.fitTextToBox(element, 9);
                if (onComplete) onComplete();
                return;
            }

            if (text.substring(i, i+4) === '<br>') {
                currentP.appendChild(document.createElement('br'));
                i += 3;
            } else if (text[i] === '|') {
                currentP = document.createElement('p');
                currentP.style.margin = '0';
                currentP.style.padding = '0';
                currentP.style.marginRight = '2.5vw';
                element.appendChild(currentP);
            } else {
                const span = document.createElement('span');
                span.innerText = text[i];
                span.style.opacity = 0;
                span.style.transition = 'opacity 0.2s';
                currentP.appendChild(span);
                setTimeout(() => span.style.opacity = 1, 10);
            }
            i++;
        }, speed);
    },

    fitTextToBox(element, minFontSize = 9, priority = '') {
        if (!element || !element.clientWidth || !element.clientHeight) return;
        let fontSize = parseFloat(getComputedStyle(element).fontSize);
        let attempts = 0;
        while (
            (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1) &&
            fontSize > minFontSize &&
            attempts < 32
        ) {
            fontSize = Math.max(minFontSize, fontSize * 0.94);
            element.style.setProperty('font-size', `${fontSize}px`, priority);
            attempts++;
        }
    },

    // 工具：一次触屏拖放；取消与切幕均复位并释放监听器。
    makeDraggable(el, targetEl, onSuccess, { signal = this.sceneRun?.signal } = {}) {
        const events = new AbortController();
        const options = { signal: events.signal, passive: false };
        let pointerId = null, origin = null, completed = false;
        const originalTouchAction = el.style.touchAction;
        el.style.touchAction = 'none';
        const releaseCapture = (id) => {
            if (id !== null && el.hasPointerCapture?.(id)) el.releasePointerCapture(id);
        };
        const reset = () => {
            const id = pointerId;
            pointerId = null;
            if (origin) {
                el.style.left = origin.left;
                el.style.top = origin.top;
                el.style.zIndex = origin.zIndex;
            }
            targetEl.classList.remove('highlight');
            releaseCapture(id);
        };
        const dispose = () => {
            if (pointerId !== null) reset();
            events.abort();
            signal?.removeEventListener('abort', dispose);
            el.style.touchAction = originalTouchAction;
        };
        const down = (event) => {
            if (completed || pointerId !== null || event.button > 0 || signal?.aborted) return;
            const parent = el.offsetParent;
            if (!parent) return;
            event.preventDefault();
            pointerId = event.pointerId;
            const rect = parent.getBoundingClientRect();
            origin = {
                x: event.clientX, y: event.clientY, l: el.offsetLeft, t: el.offsetTop,
                left: el.style.left, top: el.style.top, zIndex: el.style.zIndex, parent,
                scaleX: rect.width / Math.max(1, parent.clientWidth),
                scaleY: rect.height / Math.max(1, parent.clientHeight),
            };
            el.style.zIndex = '50';
            targetEl.classList.add('highlight');
            el.setPointerCapture?.(pointerId);
        };
        const move = (event) => {
            if (event.pointerId !== pointerId) return;
            event.preventDefault();
            const maxLeft = Math.max(0, origin.parent.clientWidth - el.offsetWidth);
            const maxTop = Math.max(0, origin.parent.clientHeight - el.offsetHeight);
            el.style.left = Math.min(maxLeft, Math.max(0, origin.l + (event.clientX - origin.x) / origin.scaleX)) + 'px';
            el.style.top = Math.min(maxTop, Math.max(0, origin.t + (event.clientY - origin.y) / origin.scaleY)) + 'px';
        };
        const up = (event) => {
            if (event.pointerId !== pointerId) return;
            const target = targetEl.getBoundingClientRect();
            const inside = event.clientX >= target.left && event.clientX <= target.right &&
                event.clientY >= target.top && event.clientY <= target.bottom;
            if (!inside) { reset(); return; }
            const id = pointerId;
            pointerId = null;
            completed = true;
            targetEl.classList.remove('highlight');
            el.style.zIndex = origin.zIndex;
            releaseCapture(id);
            dispose();
            onSuccess();
        };
        const cancel = (event) => { if (event.pointerId === pointerId) reset(); };
        el.addEventListener('pointerdown', down, options);
        el.addEventListener('pointermove', move, options);
        el.addEventListener('pointerup', up, options);
        el.addEventListener('pointercancel', cancel, options);
        el.addEventListener('lostpointercapture', cancel, options);
        signal?.addEventListener('abort', dispose, { once: true });
        if (signal?.aborted) dispose();
        return dispose;
    },

    addTouchContinue(container, onContinue, signal = this.sceneRun?.signal) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'touch-continue';
        button.textContent = '轻触继续 · Tap to continue';
        const remove = () => button.remove();
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            if (signal?.aborted) return;
            button.disabled = true;
            signal?.removeEventListener('abort', remove);
            remove();
            onContinue();
        }, { once: true, signal });
        signal?.addEventListener('abort', remove, { once: true });
        if (!signal?.aborted) container.appendChild(button);
        return button;
    },

    // 工具：单指旋转、双手张合缩放；只有明确轻触继续才切换章节。
    enable3DObservation(elementId, onNextChapter, { signal = this.sceneRun?.signal } = {}) {
        const el = document.getElementById(elementId);
        if (!el || signal?.aborted) return () => {};
        const events = new AbortController();
        const options = { signal: events.signal, passive: false };
        const pointers = new Map();
        let rotX = 0, rotY = 0, scale = 1, pinch = null;
        const original = { transition: el.style.transition, transform: el.style.transform, touchAction: el.style.touchAction };
        el.style.transition = 'none';
        el.style.touchAction = 'none';
        const distance = () => {
            const [a, b] = [...pointers.values()];
            return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
        };
        const render = () => { el.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`; };
        const down = (event) => {
            if (event.button > 0 || pointers.size >= 2) return;
            event.preventDefault();
            pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            el.setPointerCapture?.(event.pointerId);
            if (pointers.size === 2) pinch = { distance: Math.max(1, distance()), scale };
        };
        const move = (event) => {
            const previous = pointers.get(event.pointerId);
            if (!previous) return;
            event.preventDefault();
            pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (pointers.size === 2 && pinch) {
                scale = Math.min(1.15, Math.max(0.75, pinch.scale * distance() / pinch.distance));
            } else {
                rotY = Math.min(55, Math.max(-55, rotY + (event.clientX - previous.x) * 0.45));
                rotX = Math.min(24, Math.max(-24, rotX - (event.clientY - previous.y) * 0.45));
            }
            render();
        };
        const up = (event) => {
            if (!pointers.has(event.pointerId)) return;
            pointers.delete(event.pointerId);
            pinch = null;
            if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
        };
        let button;
        const dispose = () => {
            events.abort();
            signal?.removeEventListener('abort', dispose);
            for (const id of pointers.keys()) if (el.hasPointerCapture?.(id)) el.releasePointerCapture(id);
            pointers.clear();
            el.style.transition = original.transition;
            el.style.transform = original.transform;
            el.style.touchAction = original.touchAction;
            button?.remove();
        };
        el.addEventListener('pointerdown', down, options);
        el.addEventListener('pointermove', move, options);
        el.addEventListener('pointerup', up, options);
        el.addEventListener('pointercancel', up, options);
        el.addEventListener('lostpointercapture', up, options);
        signal?.addEventListener('abort', dispose, { once: true });
        button = this.addTouchContinue(el.parentElement, () => { dispose(); onNextChapter(); }, signal);
        return dispose;
    },

    delay(ms) { return new Promise(res => setTimeout(res, ms)); }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init(), { once: true });
} else {
    App.init();
}
