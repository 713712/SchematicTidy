"use strict";

// ====== 配置项 ======
const PREF_HIDE_DUP = "schematic-tidy.hide-duplicates";
const PREF_HIDE_EMPTY_TAGS = "schematic-tidy.hide-empty-tags";

Core.settings.defaults(PREF_HIDE_DUP, true);
Core.settings.defaults(PREF_HIDE_EMPTY_TAGS, false);

function tidyLog(msg){
    print("[schematic-tidy] " + msg);
}

// 服务端 headless 下没有 ui / 蓝图界面，跳过所有客户端逻辑，保证 mod 可加载
if(Vars.headless){
    tidyLog("服务端模式：跳过客户端蓝图整理");
}else{
    const seenAll = new Seq();       // 所有见过的蓝图（保序），关掉开关后可完整恢复
    const seenSet = new ObjectSet(); // 成员判断，O(1)
    const fpCache = new ObjectMap(); // 蓝图内容指纹缓存
    let allTags = null;              // 对话框原始 tags Seq（持久化）
    let filteredTags = null;         // 过滤后的 tags Seq
    let wasShown = false;
    let lastSize = -1;

    // 在类及其父类中查找字段，兼容 MindustryX 等分支的不同实现
    function findField(cls, name){
        let c = cls;
        while(c != null){
            try{ return c.getDeclaredField(name); }catch(e){}
            c = c.getSuperclass();
        }
        return null;
    }

    function getRunnableField(dialog, name){
        const f = findField(dialog.getClass(), name);
        if(f == null) return null;
        try{
            f.setAccessible(true);
            return f.get(dialog);
        }catch(e){
            return null;
        }
    }

    // 来源优先级：仓库缓存 > 模组自带 > 本地/Workshop
    function sourceRank(s){
        if(s.file == null) return 1;
        const p = String(s.file.path()).replace(/\\/g, "/");
        if(p.indexOf("schematic_repo") >= 0) return 3;
        if(p.indexOf("/mods/") >= 0 || p.indexOf("mods/") == 0) return 2;
        return 1;
    }

    // 用蓝图序列化内容的 MD5 作为指纹（尺寸、方块、配置、标签完全一致才算重复）
    function fingerprint(s){
        const cached = fpCache.get(s);
        if(cached != null) return cached;
        let fp;
        try{
            const out = new java.io.ByteArrayOutputStream();
            Schematics.write(s, out);
            const md = java.security.MessageDigest.getInstance("MD5");
            fp = "" + new java.math.BigInteger(1, md.digest(out.toByteArray())).toString(16);
        }catch(e){
            fp = "fallback:" + (s.tags != null ? s.tags.get("name") : "") + ":" +
                s.width + "x" + s.height + ":" + s.tiles.size;
        }
        fpCache.put(s, fp);
        return fp;
    }

    // 只做显示层整理，不修改任何蓝图文件
    function tidy(){
        const dialog = Vars.ui.schematics;
        if(dialog == null || Vars.schematics == null) return;
        const all = Vars.schematics.all();

        // 收集运行期间新出现的蓝图（包括其他模组刷新后的列表），保证关开关能恢复
        for(let i = 0; i < all.size; i++){
            const s = all.get(i);
            if(seenSet.add(s)) seenAll.add(s);
        }

        const hideDup = Core.settings.getBool(PREF_HIDE_DUP, true);
        const hideEmpty = Core.settings.getBool(PREF_HIDE_EMPTY_TAGS, false);
        const keep = new Seq();

        if(hideDup){
            const used = new ObjectSet();
            // 按来源优先级从高到低去重，保证 仓库 > 模组 > 本地
            for(let rank = 3; rank >= 1; rank--){
                for(let i = 0; i < seenAll.size; i++){
                    const s = seenAll.get(i);
                    if(sourceRank(s) != rank) continue;
                    if(used.add(fingerprint(s))) keep.add(s);
                }
            }
        }else{
            keep.addAll(seenAll);
        }
        keep.sort();
        all.clear();
        all.addAll(keep);

        // 同步标签栏：隐藏没有任何可见蓝图的标签，原始标签列表保存在 allTags 中
        try{
            const tagsField = findField(dialog.getClass(), "tags");
            if(tagsField != null){
                tagsField.setAccessible(true);
                if(allTags == null) allTags = tagsField.get(dialog);
                if(allTags != null){
                    const usedTags = new ObjectSet();
                    for(let i = 0; i < all.size; i++){
                        const labels = all.get(i).labels;
                        for(let j = 0; j < labels.size; j++) usedTags.add(labels.get(j));
                    }
                    if(hideEmpty){
                        if(filteredTags == null) filteredTags = new Seq();
                        filteredTags.clear();
                        const added = new ObjectSet();
                        for(let i = 0; i < allTags.size; i++){
                            const tag = allTags.get(i);
                            if(usedTags.contains(tag) && added.add(tag)) filteredTags.add(tag);
                        }
                        for(let i = 0; i < all.size; i++){
                            const labels = all.get(i).labels;
                            for(let j = 0; j < labels.size; j++){
                                if(added.add(labels.get(j))) filteredTags.add(labels.get(j));
                            }
                        }
                        tagsField.set(dialog, filteredTags);
                    }else{
                        if(filteredTags != null){
                            for(let i = 0; i < filteredTags.size; i++){
                                if(!allTags.contains(filteredTags.get(i))) allTags.add(filteredTags.get(i));
                            }
                        }
                        tagsField.set(dialog, allTags);
                    }
                    const rebuildTags = getRunnableField(dialog, "rebuildTags");
                    if(rebuildTags != null) rebuildTags.run();
                    const rebuildPane = getRunnableField(dialog, "rebuildPane");
                    if(rebuildPane != null) rebuildPane.run();
                }
            }
        }catch(e){
            tidyLog("刷新蓝图标签失败(不影响蓝图显示): " + e);
        }
        tidyLog("整理完成：显示 " + all.size + " 个蓝图（去重=" + hideDup + "，隐藏空标签=" + hideEmpty + "）");
    }

    Events.on(ClientLoadEvent, () => {
        // 与蓝图同步模组共存时让位：去重与空标签隐藏已由 schematic-sync 提供，避免重复设置与重复整理
        try{
            const sync = Vars.mods.getMod("schematic-sync");
            if(sync != null && sync.enabled()){
                tidyLog("检测到 schematic-sync，跳过自身整理逻辑");
                return;
            }
        }catch(e){
            tidyLog("检测 schematic-sync 失败，按独立模式运行: " + e);
        }

        Vars.ui.settings.getCategories().add(new SettingsMenuDialog.SettingsCategory(
            Core.bundle.get("schematic-tidy.category"), Icon.pencilSmall, cons(t => {
                t.checkPref(PREF_HIDE_DUP, true, new Boolc(){
                    get: function(enabled){ Core.app.post(function(){ tidy(); }); }
                });
                t.checkPref(PREF_HIDE_EMPTY_TAGS, false, new Boolc(){
                    get: function(enabled){ Core.app.post(function(){ tidy(); }); }
                });
            })
        ));

        // 与其他蓝图类模组共存时：在打开蓝图界面或列表被其他模组刷新后补做一次整理
        Timer.schedule(new java.lang.Runnable(){
            run: function(){
                try{
                    const dialog = Vars.ui.schematics;
                    const shown = dialog != null && dialog.isShown();
                    const size = Vars.schematics != null ? Vars.schematics.all().size : -1;
                    if(shown && (!wasShown || size != lastSize)){
                        Core.app.post(function(){ tidy(); });
                    }
                    wasShown = shown;
                    lastSize = size;
                }catch(e){}
            }
        }, 0.25);
    });
}
