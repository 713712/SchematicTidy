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
    const seenAll = new Seq();       // 所有见过的有效蓝图（保序），关掉开关后可完整恢复
    const seenSet = new ObjectSet(); // 成员判断，O(1)
    const fpCache = new ObjectMap(); // 蓝图内容指纹缓存（含文件修改时间，用于失效重算）
    let allTags = null;              // 对话框原始 tags Seq，始终与持久化设置保持同一引用
    let wasShown = false;
    let lastSize = -1;
    let lastSignature = "";
    let lastTagCount = -1;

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

    // 蓝图是否仍然有效：文件存在，且其所属模组仍已加载
    function isAlive(s){
        if(s.file != null && !s.file.exists()) return false;
        if(s.mod != null){
            try{
                const mods = Vars.mods.list();
                if(!mods.contains(s.mod)) return false;
            }catch(e){}
        }
        return true;
    }

    // 清理已失效的蓝图对象：文件被删除，或其所属模组已被卸载/禁用
    function pruneSeen(){
        for(var i = seenAll.size - 1; i >= 0; i--){
            var s = seenAll.get(i);
            if(!isAlive(s)){
                seenAll.remove(i);
                seenSet.remove(s);
                fpCache.remove(s);
            }
        }
    }

    // 来源优先级：仓库缓存 > 模组自带 > 本地/Workshop
    function sourceRank(s){
        if(s.file == null) return s.mod != null ? 2 : 1;
        const p = String(s.file.path()).replace(/\\/g, "/");
        if(p.indexOf("schematic_repo") >= 0) return 3;
        if(p.indexOf("/mods/") >= 0 || p.indexOf("mods/") == 0) return 2;
        return 1;
    }

    // 用蓝图序列化内容的 MD5 作为指纹（尺寸、方块、配置、标签完全一致才算重复）
    // 缓存值附带文件修改时间，蓝图被编辑保存后会自动重算
    function fingerprint(s){
        const mod = s.file != null ? s.file.lastModified() : -1;
        const key = "" + mod;
        const cached = fpCache.get(s);
        if(cached != null){
            const idx = cached.indexOf("|");
            if(idx >= 0 && cached.substring(0, idx) == key) return cached.substring(idx + 1);
        }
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
        fpCache.put(s, key + "|" + fp);
        return fp;
    }

    // 只做显示层整理，不修改任何蓝图文件，也不替换官方 tags 字段的引用
    function tidy(){
        const dialog = Vars.ui.schematics;
        if(dialog == null || Vars.schematics == null) return;
        const all = Vars.schematics.all();

        // 先清掉已经不存在的旧对象，避免关闭去重开关时「诈尸」
        pruneSeen();

        // 收集运行期间新出现的蓝图（包括其他模组刷新后的列表），保证关开关能恢复
        // 跳过已失效对象，避免当前列表里残留的「幽灵蓝图」被重新收录
        const current = new ObjectSet();
        for(var i = 0; i < all.size; i++){
            var s = all.get(i);
            current.add(s);
            if(isAlive(s) && seenSet.add(s)) seenAll.add(s);
        }

        const hideDup = Core.settings.getBool(PREF_HIDE_DUP, true);
        const hideEmpty = Core.settings.getBool(PREF_HIDE_EMPTY_TAGS, false);
        const keep = new Seq();

        if(hideDup){
            const used = new ObjectSet();
            // 按来源优先级从高到低去重，保证 仓库 > 模组 > 本地
            // 同一优先级内优先保留当前列表中的蓝图，避免历史对象抢占新蓝图
            for(var rank = 3; rank >= 1; rank--){
                for(var pass = 0; pass < 2; pass++){
                    for(var i = 0; i < seenAll.size; i++){
                        var s = seenAll.get(i);
                        if(sourceRank(s) != rank) continue;
                        if((pass == 0) != current.contains(s)) continue;
                        if(used.add(fingerprint(s))) keep.add(s);
                    }
                }
            }
        }else{
            keep.addAll(seenAll);
        }
        keep.sort();
        all.clear();
        all.addAll(keep);

        // 同步标签栏：只在渲染标签按钮的瞬间使用过滤列表，随后立刻还原官方 tags 字段
        // 这样官方 checkTags / tagsChanged / putJson 始终读写完整标签，不会丢失空标签
        try{
            const tagsField = findField(dialog.getClass(), "tags");
            if(tagsField != null){
                tagsField.setAccessible(true);
                if(allTags == null) allTags = tagsField.get(dialog);
                if(allTags != null){
                    const rebuildTags = getRunnableField(dialog, "rebuildTags");
                    const rebuildPane = getRunnableField(dialog, "rebuildPane");
                    let visible = allTags;

                    if(hideEmpty){
                        const usedTags = new ObjectSet();
                        for(var i = 0; i < all.size; i++){
                            var labels = all.get(i).labels;
                            for(var j = 0; j < labels.size; j++) usedTags.add(labels.get(j));
                        }
                        visible = new Seq();
                        const added = new ObjectSet();
                        for(var i = 0; i < allTags.size; i++){
                            var tag = allTags.get(i);
                            if(usedTags.contains(tag) && added.add(tag)) visible.add(tag);
                        }
                        for(var i = 0; i < all.size; i++){
                            var labels = all.get(i).labels;
                            for(var j = 0; j < labels.size; j++){
                                if(added.add(labels.get(j))) visible.add(labels.get(j));
                            }
                        }
                        // 移除已经看不见的选中标签，避免出现「隐形筛选」
                        const selField = findField(dialog.getClass(), "selectedTags");
                        if(selField != null){
                            selField.setAccessible(true);
                            const selected = selField.get(dialog);
                            if(selected != null){
                                for(var i = selected.size - 1; i >= 0; i--){
                                    if(!added.contains(selected.get(i))) selected.remove(i);
                                }
                            }
                        }
                        tagsField.set(dialog, visible);
                    }

                    if(rebuildTags != null) rebuildTags.run();
                    // 关键：立刻还原原始 tags 引用，绝不把过滤后的子集交给官方持久化
                    if(hideEmpty) tagsField.set(dialog, allTags);
                    if(rebuildPane != null) rebuildPane.run();
                    lastTagCount = allTags.size;
                }
            }
        }catch(e){
            // 异常时也尽量还原 tags 字段，防止过滤态残留
            try{
                const tagsField = findField(dialog.getClass(), "tags");
                if(tagsField != null && allTags != null) tagsField.set(dialog, allTags);
            }catch(ignore){}
            tidyLog("刷新蓝图标签失败(不影响蓝图显示): " + e);
        }
        tidyLog("整理完成：显示 " + all.size + " 个蓝图（去重=" + hideDup + "，隐藏空标签=" + hideEmpty + "）");
    }

    // 数量 + 首尾蓝图名，用于检测其他模组「等量替换」了蓝图列表
    function listSignature(){
        const all = Vars.schematics != null ? Vars.schematics.all() : null;
        if(all == null) return "";
        const first = all.size > 0 ? all.get(0).name() : "";
        const last = all.size > 1 ? all.get(all.size - 1).name() : "";
        return all.size + "|" + first + "|" + last;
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
                    const sig = listSignature();
                    if(shown && (!wasShown || size != lastSize || sig != lastSignature)){
                        Core.app.post(function(){ tidy(); });
                    }else if(shown && allTags != null && allTags.size != lastTagCount){
                        // 官方在标签编辑后改了 tags（如 checkTags / addTag），补刷一次标签栏
                        Core.app.post(function(){ tidy(); });
                    }
                    wasShown = shown;
                    lastSize = size;
                    lastSignature = sig;
                }catch(e){
                    tidyLog("巡检异常: " + e);
                }
            }
        },0, 0.99);
    });
}
