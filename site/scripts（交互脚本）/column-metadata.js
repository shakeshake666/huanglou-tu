// Exhibit copy is loaded separately from WebGL so a rendering failure cannot erase it.
const asset = name => new URL(`../assets（媒体素材）/${name}`, import.meta.url);

const chapters = [
    { file: '宋式单杪单下昂五铺作_构件_20261008.json' },
    { file: '五铺作重栱出双杪_20261024.json' },
    { file: '七铺作重栱出四杪_20261024.json' }
];

export async function loadColumnMetadata({ signal, index = 0 } = {}) {
    const chapter = chapters[index];
    if (!chapter) throw new Error('斗拱章节不存在');
    const responses = await Promise.all([
        fetch(asset(chapter.file), { signal }),
        fetch(asset('斗拱三章_科普内容_20261024.json'), { signal }),
        fetch(asset('斗拱位置_原图配准_20261025.json'), { signal })
    ]);
    if (responses.some(response => !response.ok)) throw new Error('斗拱构件资料读取失败');
    const [metadata, exhibit, placements] = await Promise.all(responses.map(response => response.json()));
    const copy = exhibit.chapters?.find(item => item.index === index);
    if (!copy) throw new Error('斗拱双语说明不完整');
    const registration = placements.chapters?.find(item => item.chapterIndex === index);
    if (!registration || registration.modelFile !== metadata.model) throw new Error('位置原图与斗拱模型对应关系错误');
    Object.assign(metadata, {
        title: copy.title, titleEn: copy.titleEn,
        construction: { zh: copy.structureZh, en: copy.structureEn },
        role: { zh: copy.functionZh, en: copy.functionEn },
        chapterIndex: index,
        location: { image: registration.imageFile, yaw: registration.yaw, pitch: registration.pitch, roll: registration.roll,
            registration, zh: copy.locationZh, en: copy.locationEn },
        // The first archived asset has the same documented brown image in its normal slot.
        materialDisplay: metadata.materialDisplay || { removeInvalidNormalMap: true, colourGain: 1.45, metalness: 0 }
    });
    if (!metadata.model || !metadata.title || !metadata.titleEn ||
        !metadata.construction?.zh || !metadata.construction?.en || !metadata.role?.zh || !metadata.role?.en ||
        !Array.isArray(metadata.groups) || !metadata.groups.length ||
        metadata.groups.some(group => !group.id || !group.name || !group.nameEn || !group.role || !group.roleEn ||
            !Array.isArray(group.nodeNames) || !group.nodeNames.length)) {
        throw new Error('斗拱构件资料不完整');
    }
    const names = metadata.groups.flatMap(group => group.nodeNames);
    if (new Set(names).size !== names.length) throw new Error('斗拱构件被重复分组');
    return metadata;
}
