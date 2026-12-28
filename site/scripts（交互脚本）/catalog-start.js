// Standalone direct links only. The public index never executes this script.
(() => {
    const query = new URLSearchParams(location.search);
    const scene = Number(query.get('previewScene'));
    if (scene === 4 && query.get('previewDougong') === '4') {
        dougongData.push({title:'宋式补间铺作'});
        App.runScene4 = function() {this.switchScene(4); this.dougongIndex=3; this.renderDougong()};
    }
    if (scene === 3 || scene === 5) {
        const list = scene === 3 ? macroData : microData;
        const i = Number(query.get('previewModel')) - 1;
        if (Number.isInteger(i) && i > 0 && i < list.length) list.push(...list.splice(0,i));
    }
    if (scene === 2 && query.get('built') === '1') {
        const observer = new MutationObserver(() => {
            const pieces = document.querySelectorAll('#huanglou-model-stage .assembly-piece');
            if (pieces.length !== 7 || !App.assemblyView) return;
            observer.disconnect();
            pieces.forEach(piece => piece.click());
        });
        observer.observe(document.getElementById('workspace-huanglou'), {childList:true,subtree:true,attributes:true});
    }
    document.addEventListener('DOMContentLoaded',()=>{ App.previewMode=false; },{once:true});
})();
