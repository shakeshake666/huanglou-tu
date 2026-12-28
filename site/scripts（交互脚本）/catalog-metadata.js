import { loadColumnMetadata as original } from './column-metadata.js';
export async function loadColumnMetadata(options = {}) {
    if (options.index !== 3) return original(options);
    const r = await fetch(new URL('../assets（媒体素材）/song-bay-bracket.json',import.meta.url), {signal:options.signal});
    if (!r.ok) throw Error('补间铺作未载入');
    return r.json();
}
