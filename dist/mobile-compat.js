(function installTavernMobileTools() {
    if (window.parent[Symbol.for("tavern-coc6-toolkit/native-extension")]) return;
    const title = '手机兼容工具';
    const host = window.parent;
    const doc = host.document;
    const previous = doc.getElementById('tt-mobile-compat');
    previous?.dispose?.();
    const scope = new host.AbortController();
    const widget = doc.createElement('div');
    widget.id = 'tt-mobile-compat';
    const root = widget.attachShadow({ mode: 'open' });
    root.innerHTML = `
        <style>
            dialog {width:min(430px, calc(100vw - 28px));max-height:min(660px, calc(100dvh - 28px));box-sizing:border-box;
                color:#eee8dd;background:#252328;border:1px solid #846f59;border-radius:13px;padding:0;font:14px/1.5 "Segoe UI",sans-serif}
            dialog::backdrop{background:#14121885}
            header{background:#312c2e;border-bottom:1px solid #5d5147;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}
            h2,h3,p{margin:0} h2{font-size:17px} h3{font-size:14px}
            section{display:grid;gap:9px;padding:13px 14px;border-bottom:1px solid #51464a}
            button,input,select,textarea{font:inherit;color:inherit;box-sizing:border-box;min-height:37px}
            button,select,textarea,input[type=file]{padding:4px 8px;background:#383338;border:1px solid #766759;border-radius:6px;max-width:100%;min-width:0}
            button{cursor:pointer} button:disabled{opacity:.5} #switch-theme,#import-theme{background:#816648;color:#fff}
            .row{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
            select{flex:1;min-width:135px}
            textarea{width:100%;min-height:76px;resize:vertical}
            .hint{font-size:12px;color:#c1b4a7}
            .status{padding:10px 14px;color:#e7cca2;white-space:pre-wrap;overflow-wrap:anywhere}
            .status:empty{display:none}
            input[type=checkbox]{min-height:0}
            [hidden]{display:none !important}
        </style>
        <dialog aria-label="手机兼容工具">
            <header><h2>手机兼容工具</h2><button id="close" type="button">关闭</button></header>
            <section>
                <h3>世界书排序</h3>
                <button id="sort" type="button">切换到可拖动的自定义排序</button>
                <label class="hint"><input id="automatic" type="checkbox"> 打开世界书时自动切换</label>
            </section>
            <section>
                <h3>酒馆主题</h3>
                <div class="row">
                    <select id="theme-list" aria-label="主题名称"></select>
                    <button id="switch-theme" type="button">应用</button>
                    <button id="refresh" type="button">刷新</button>
                </div>
                <label class="hint">选择主题 JSON <input id="themes-file" type="file" accept="application/json,.json" multiple></label>
                <details><summary>粘贴主题 JSON</summary><textarea id="json" placeholder="粘贴主题 JSON" aria-label="主题 JSON"></textarea></details>
                <button id="import-theme" type="button">导入主题</button>
                <p class="hint">支持原生主题和美化管理导出包中的主题对象。同名主题会保留原文件。</p>
            </section>
            <p id="status" class="status" role="status" aria-live="polite"></p>
        </dialog>`;
    doc.body.append(widget);
    const dialog = root.querySelector('dialog');
    const status = root.getElementById('status');
    const themeList = root.getElementById('theme-list');
    const files = root.getElementById('themes-file');
    const automatic = root.getElementById('automatic');
    const key = 'tt_mobile_compat_sort';
    try { automatic.checked = host.localStorage.getItem(key) === 'on'; } catch {}
    let sortPending = false;
    let lastSort = null;

    function setStatus(message) {
        status.textContent = message;
    }

    function customWorldbookSort() {
        const select = doc.getElementById('world_info_sort_order');
        const option = select && [...select.options].find(item => item.dataset.rule === 'custom' || item.value === '13');
        if (!option) return false;
        if (select.value !== option.value) {
            select.value = option.value;
            select.dispatchEvent(new host.Event('change', { bubbles: true }));
        }
        lastSort = select;
        return true;
    }

    const observer = new host.MutationObserver(() => {
        if (!sortPending && (!automatic.checked || doc.getElementById('world_info_sort_order') === lastSort)) return;
        if (customWorldbookSort()) sortPending = false;
    });
    observer.observe(doc.body, { childList: true, subtree: true });
    doc.addEventListener('click', event => {
        if (automatic.checked && event.target.closest?.('#WIDrawerIcon, #WorldInfoheader')) {
            host.setTimeout(() => {
                if (!scope.signal.aborted && !customWorldbookSort()) sortPending = true;
            }, 140);
        }
    }, { capture: true, signal: scope.signal });
    automatic.onchange = () => {
        try { host.localStorage.setItem(key, automatic.checked ? 'on' : 'off'); } catch {}
        if (automatic.checked && !customWorldbookSort()) sortPending = true;
        if (!automatic.checked) sortPending = false;
    };
    root.getElementById('sort').onclick = () => {
        if (customWorldbookSort()) {
            setStatus('世界书已切到自定义排序。');
            return;
        }
        sortPending = true;
        setStatus('请打开世界书编辑面板。排序控件出现后会切换到自定义。');
    };

    function nativeThemeSelect() {
        return doc.getElementById('themes');
    }

    function getTavernContext() {
        return host.SillyTavern?.getContext?.() ?? {};
    }

    function nativeThemeNames() {
        return new Set([...(nativeThemeSelect()?.options ?? [])].map(option => option.value).filter(Boolean));
    }

    async function inventoryNames() {
        const native = nativeThemeNames();
        try {
            const response = await host.fetch('/api/settings/get', {
                method: 'POST',
                headers: { ...getTavernContext().getRequestHeaders?.(), 'Content-Type': 'application/json' },
                body: '{}',
                signal: scope.signal
            });
            if (!response.ok) return native;
            const settings = await response.json();
            for (const item of settings.themes ?? []) {
                if (typeof item?.name === 'string' && item.name) native.add(item.name);
            }
        } catch (error) {
            if (!scope.signal.aborted) console.warn('[手机兼容工具] 已从原生主题控件读取列表。', error);
        }
        return native;
    }

    async function refreshThemes(announce = false) {
        const before = themeList.value;
        const names = await inventoryNames();
        if (scope.signal.aborted) return;
        themeList.replaceChildren();
        const collator = new Intl.Collator('zh-CN');
        for (const name of [...names].sort(collator.compare)) {
            const option = doc.createElement('option');
            option.textContent = option.value = name;
            themeList.append(option);
        }
        const current = getTavernContext().powerUserSettings?.theme;
        if (names.has(before)) themeList.value = before;
        else if (names.has(current)) themeList.value = current;
        root.getElementById('switch-theme').disabled = names.size === 0;
        if (announce) setStatus(`读取到 ${names.size} 个主题。`);
    }

    root.getElementById('refresh').onclick = () => refreshThemes(true);
    root.getElementById('switch-theme').onclick = async () => {
        const name = themeList.value;
        if (!name) return;
        const control = nativeThemeSelect();
        try {
            if (control && nativeThemeNames().has(name)) {
                control.value = name;
                control.dispatchEvent(new host.Event('change', { bubbles: true }));
            }
            if (getTavernContext().powerUserSettings?.theme !== name) {
                const moduleUrl = new URL('/scripts/power-user.js', host.location.origin).href;
                const power = await import(moduleUrl);
                if (typeof power.applyGlobalTheme !== 'function') throw new Error('当前酒馆没有公开的原生主题切换接口。');
                power.applyGlobalTheme(name);
            }
            const applied = getTavernContext().powerUserSettings?.theme;
            if (applied && applied !== name) throw new Error(`当前显示「${applied}」。请检查当前聊天或角色的主题绑定。`);
            setStatus(`已应用「${name}」。`);
        } catch (error) {
            setStatus(`切换失败。${error.message}`);
            console.warn('[手机兼容工具] 主题切换失败。', error);
        }
    };

    function expandThemes(data) {
        const records = Array.isArray(data) ? data : Array.isArray(data?.themes) ? data.themes : [data?.theme ?? data];
        return records.map(theme => {
            if (!theme || typeof theme !== 'object' || Array.isArray(theme) || typeof theme.name !== 'string' || !theme.name.trim()) {
                throw new Error('主题 JSON 缺少有效的 name。');
            }
            const name = theme.name.trim();
            if (name.length > 120 || /[\\/:*?"<>|\u0000-\u001f]/u.test(name)) throw new Error(`主题名「${name}」包含不可用字符或太长。`);
            const hasAppearance = Object.keys(theme).some(key => /(?:_color|_strength|_scale|_width|^custom_css$|^waifuMode$|^chat_display$)/.test(key));
            if (!hasAppearance) throw new Error(`「${name}」没有可识别的主题外观字段。`);
            return { ...theme, name };
        });
    }

    function awaitNativeTheme(name, signal) {
        return new Promise(resolve => {
            let attempts = 0;
            function check() {
                if (nativeThemeNames().has(name)) return resolve(true);
                if (signal.aborted || attempts++ > 80) return resolve(false);
                host.setTimeout(check, 100);
            }
            check();
        });
    }

    async function importIntoTavern(theme) {
        const input = doc.getElementById('ui_preset_import_file');
        if (!input || typeof host.DataTransfer !== 'function') {
            throw new Error('当前 WebView 读取不到原生导入控件，请先打开酒馆的界面外观设置。');
        }
        const transfer = new host.DataTransfer();
        transfer.items.add(new host.File([JSON.stringify(theme)], theme.name + '.json', { type: 'application/json' }));
        input.files = transfer.files;
        input.dispatchEvent(new host.Event('change', { bubbles: true }));
        return awaitNativeTheme(theme.name, scope.signal);
    }

    root.getElementById('import-theme').onclick = async event => {
        const button = event.currentTarget;
        button.disabled = true;
        try {
            const json = root.getElementById('json').value.trim();
            const selected = [...(files.files ?? [])];
            if (!selected.length && !json) throw new Error('请先选择文件，或粘贴主题 JSON。');
            const parsed = await Promise.all(selected.map(async file => JSON.parse((await file.text()).replace(/^\ufeff/, ''))));
            if (json) parsed.push(JSON.parse(json));
            const themes = parsed.flatMap(expandThemes);
            if (!themes.length) throw new Error('这份文件没有主题对象。');
            const names = await inventoryNames();
            const imported = [], skipped = [], failed = [];
            for (const theme of themes) {
                if (scope.signal.aborted) return;
                if (names.has(theme.name)) {
                    skipped.push(theme.name);
                    continue;
                }
                setStatus(`正在导入「${theme.name}」…`);
                try {
                    if (!(await importIntoTavern(theme))) throw new Error('原生主题列表未返回导入结果');
                    imported.push(theme.name);
                    names.add(theme.name);
                } catch (error) {
                    failed.push(`${theme.name}（${error.message}）`);
                }
            }
            await refreshThemes();
            if (imported.length) themeList.value = imported.at(-1);
            const report = [`已导入 ${imported.length} 个主题。`];
            if (skipped.length) report.push(`同名主题 ${skipped.length} 个已保留。`);
            if (failed.length) report.push(`未确认导入的主题：${failed.join('、')}。`);
            setStatus(report.join('\n'));
        } catch (error) {
            setStatus(`导入失败。${error.message}`);
        } finally {
            button.disabled = false;
        }
    };

    function open() {
        if (dialog.open) return;
        dialog.showModal();
        refreshThemes();
    }

    root.getElementById('close').onclick = () => dialog.close();
    if (typeof appendInexistentScriptButtons === 'function') appendInexistentScriptButtons([{ name: title, visible: true }]);
    const subscription = typeof eventOn === 'function' && typeof getButtonEvent === 'function'
        ? eventOn(getButtonEvent(title), open) : null;

    widget.dispose = () => {
        scope.abort();
        observer.disconnect();
        subscription?.stop?.();
        window.removeEventListener('pagehide', widget.dispose);
        widget.remove();
    };
    window.addEventListener('pagehide', widget.dispose, { once: true });
})();
