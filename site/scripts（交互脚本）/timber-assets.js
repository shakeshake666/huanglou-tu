// Retry only the failed asset using a separately packaged local copy. The normal
// path never downloads redundant data, and leaving a chapter cancels both paths.
const asset = file => new URL(`../assets（媒体素材）/${file}`, import.meta.url);
async function read(file, signal, decode) {
    const request = new AbortController();
    const stop = () => request.abort();
    if (signal?.aborted) stop();
    signal?.addEventListener('abort', stop, {once:true});
    const timeout = setTimeout(stop, 14000);
    try {
        const response = await fetch(asset(file), {signal:request.signal});
        if (!response.ok) throw new Error(file);
        return await decode(response);
    } finally { clearTimeout(timeout); signal?.removeEventListener('abort', stop); }
}
export async function readRecords(files,signal){
    try { return await Promise.all(files.map(file=>read(file,signal,r=>r.json()))); }
    catch(error) {
        if (signal?.aborted) throw error;
        const records=await read('timber-backup/chapters.json',signal,r=>r.json());
        return files.map(file=>records[file]);
    }
}
export async function readDrawing(reg,signal){
    try { return await read(reg.imageFile,signal,async r=>{
        const blob=await r.blob();
        if(blob.size<100 || new DataView(await blob.slice(-8,-4).arrayBuffer()).getUint32(0)!==0x49454e44) throw Error('Truncated drawing');
        return blob;
    }); } catch(error) {
        if (signal?.aborted) throw error;
        return read(`timber-backup/set-${reg.chapterIndex}.webp`,signal,r=>r.blob());
    }
}
export async function readTimber(metadata,signal,parse){
    try {
        const bytes=await read(metadata.model,signal,r=>r.arrayBuffer());
        if(new DataView(bytes).getUint32(8,true)!==bytes.byteLength)throw Error('Truncated GLB');
        return await parse(bytes);
    } catch(error){
        if(signal?.aborted || typeof DecompressionStream==='undefined')throw error;
        const buffer=await read(`timber-backup/set-${metadata.chapterIndex}.bin`,signal,r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        return parse(buffer);
    }
}
