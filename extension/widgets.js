export function mountDice(runtime) {
    const { getChatMessages, getLastMessageId, eventOn, waitGlobalInitialized, tavern_events, SillyTavern, getScriptButtons, replaceScriptButtons } = runtime;
    const WIDGET_ID = 'st-coc6-dice-widget';

    // 默认预设角色数据
    const DEFAULT_CHARACTERS = [
        {
            id: 'char_default_1',
            name: '亚瑟·霍姆斯',
            attrs: {
                '力量': 50, '敏捷': 65, '意志': 70, '体质': 55,
                '外貌': 60, '体型': 65, '智力': 75, '教育': 80,
                '理智': 70, '幸运': 60
            },
            skills: {
                '侦查': 70, '聆听': 65, '图书馆使用': 75,
                '说服': 60, '心理学': 70, '潜行': 50,
                '闪避': 32, '手枪': 55, '格斗': 50
            }
        }
    ];

    // 主题色板配置
    const THEMES = {
        '档案': {
            '--bg-main': '#fbf8f0',
            '--bg-card': '#f4ede0',
            '--bg-hover': '#eee1cb',
            '--primary': '#9c601c',
            '--primary-light': '#e9d6b7',
            '--text-main': '#322820',
            '--text-muted': '#68594c',
            '--success': '#266041',
            '--danger': '#9a2e32',
            '--crit': '#63427d'
        },
        '白天': {
            '--bg-main': '#ffffff',
            '--bg-card': '#f8fafc',
            '--bg-hover': '#f1f5f9',
            '--primary': '#3b82f6',
            '--primary-light': 'rgba(59, 130, 246, 0.12)',
            '--text-main': '#1e293b',
            '--text-muted': '#64748b',
            '--success': '#10b981',
            '--danger': '#ef4444',
            '--crit': '#8b5cf6'
        },
        '薄荷': {
            '--bg-main': '#f0fdf4',
            '--bg-card': '#ffffff',
            '--bg-hover': '#dcfce7',
            '--primary': '#059669',
            '--primary-light': 'rgba(5, 150, 105, 0.12)',
            '--text-main': '#064e3b',
            '--text-muted': '#047857',
            '--success': '#059669',
            '--danger': '#e11d48',
            '--crit': '#7c3aed'
        },
        '芋泥': {
            '--bg-main': '#faf5ff',
            '--bg-card': '#ffffff',
            '--bg-hover': '#f3e8ff',
            '--primary': '#8b5cf6',
            '--primary-light': 'rgba(139, 92, 246, 0.12)',
            '--text-main': '#3b0764',
            '--text-muted': '#6b21a8',
            '--success': '#10b981',
            '--danger': '#f43f5e',
            '--crit': '#6366f1'
        },
        '西柚': {
            '--bg-main': '#fff1f2',
            '--bg-card': '#ffffff',
            '--bg-hover': '#ffe4e6',
            '--primary': '#f43f5e',
            '--primary-light': 'rgba(244, 63, 94, 0.12)',
            '--text-main': '#4c0519',
            '--text-muted': '#9f1239',
            '--success': '#059669',
            '--danger': '#e11d48',
            '--crit': '#8b5cf6'
        },
        '黑夜': {
            '--bg-main': '#0f172a',
            '--bg-card': '#1e293b',
            '--bg-hover': '#334155',
            '--primary': '#38bdf8',
            '--primary-light': 'rgba(56, 189, 248, 0.15)',
            '--text-main': '#f8fafc',
            '--text-muted': '#94a3b8',
            '--success': '#34d399',
            '--danger': '#f87171',
            '--crit': '#a78bfa'
        },
        '奶油': {
            '--bg-main': '#fffbeb',
            '--bg-card': '#ffffff',
            '--bg-hover': '#fef3c7',
            '--primary': '#d97706',
            '--primary-light': 'rgba(217, 119, 6, 0.12)',
            '--text-main': '#451a03',
            '--text-muted': '#78350f',
            '--success': '#059669',
            '--danger': '#dc2626',
            '--crit': '#7c3aed'
        },
        '天蓝': {
            '--bg-main': '#f0f9ff',
            '--bg-card': '#ffffff',
            '--bg-hover': '#e0f2fe',
            '--primary': '#0284c7',
            '--primary-light': 'rgba(2, 132, 199, 0.12)',
            '--text-main': '#0c4a6e',
            '--text-muted': '#0369a1',
            '--success': '#10b981',
            '--danger': '#ef4444',
            '--crit': '#8b5cf6'
        },
        '淡粉': {
            '--bg-main': '#fdf2f8',
            '--bg-card': '#ffffff',
            '--bg-hover': '#fce7f3',
            '--primary': '#db2777',
            '--primary-light': 'rgba(219, 39, 119, 0.12)',
            '--text-main': '#500724',
            '--text-muted': '#831843',
            '--success': '#10b981',
            '--danger': '#e11d48',
            '--crit': '#9333ea'
        },
        '青粉': {
            '--bg-main': '#f0fdfa',
            '--bg-card': '#ffffff',
            '--bg-hover': '#fce7f3',
            '--primary': '#0d9488',
            '--primary-light': 'rgba(13, 148, 136, 0.12)',
            '--text-main': '#134e4a',
            '--text-muted': '#831843',
            '--success': '#0d9488',
            '--danger': '#db2777',
            '--crit': '#7c3aed'
        }
    };

    // 宿主环境处理
    let targetDoc = document;
    let targetWin = window;
    try {
        if (window.parent && window.parent.document) {
            targetDoc = window.parent.document;
            targetWin = window.parent;
        }
    } catch (e) {
        console.warn('跨域限制，使用本窗口。');
    }


    const themeDesigns = {
        '绯玉园': { id: 'garden', subtitle: '粉白、冷青与朱砂签条', colors: ['#f6eee4','#e7ede3','#dce6d9','#8b3d3b','#263833','#536760','#e8d7d0','#316956','#8e382e','#6c4b84'] },
        '水墨': { id: 'ink', subtitle: '宣纸、墨线与字画留白', colors: ['#f5f2e7','#eeebdf','#e4e1d4','#35443a','#232820','#535b50','#e0e5d9','#29543e','#8a3d30','#63467c'] },
        '复古掌机': { id: 'handheld', label: '红白游戏机', subtitle: '红白机壳、卡槽、十字键与计分屏', colors: ['#fff6ea','#f8e8db','#eed2c4','#a22b2d','#3b2b29','#73524b','#f4d5c8','#32674e','#982e2a','#724d7e'] },
        '旧报馆': { id: 'gazette', subtitle: '铅字栏线与新闻纸', colors: ['#f6ebd2','#f2e2c2','#e8d9ba','#843e2d','#34271f','#5e4d3e','#ead5b4','#3b603f','#883827','#64476f'] },
        '深海声呐': { id: 'sonar', dark: true, subtitle: '声呐环、绘图栅格与仪表字', colors: ['#09212d','#102f3d','#163d48','#91dece','#d3f3f1','#a3cacf','#1d4a54','#9ee5b8','#ffb2a0','#dab9f5'] },

        '奶油邮局手账': { id: 'post-journal', subtitle: '方格手账、邮戳和纸胶带', colors: ['#fff8e9','#f8efdc','#f3e1c0','#a45931','#482e23','#77564a','#f3d7b1','#35654b','#9c3a33','#6a5486'] },
        '晴日信箱': { id: 'sun-letter', subtitle: '信封折线、亮黄和邮蓝', colors: ['#fffdf1','#fff3be','#f5e9a9','#245889','#26374a','#516273','#dfeaf5','#2b6754','#a0383d','#5e5593'] },
        '像素街机': { id: 'pixel', dark: true, subtitle: '直角像素、莓紫和荧光黄', colors: ['#251d32','#332545','#49335d','#f6d765','#fdf3fa','#d9c8e6','#50416a','#a6d97f','#ff99a6','#efb3ed'] },
        '花海': { id: 'flora', subtitle: '花瓣色块、淡紫和浆果粉', colors: ['#faf2fb','#f2e7f4','#ebdaee','#803d79','#4a2e4c','#725174','#ecd1e7','#3c6956','#9a394d','#6f5199'] },
        '银河': { id: 'orbit', dark: true, subtitle: '靛紫天幕、轨道和星点', colors: ['#181631','#232247','#2e2f60','#b3a7fa','#f0efff','#bebae6','#3a3367','#99e0ce','#ffadbc','#e0adfa'] },
        '森林标本': { id: 'herbarium', subtitle: '苔绿标本签和叶片剪影', colors: ['#edf1db','#e3ead1','#dae4c4','#426145','#293828','#52664e','#d5e0c2','#38664d','#94463b','#665785'] },
        '雨夜霓虹': { id: 'neon-rain', dark: true, subtitle: '墨青雨幕和珊瑚霓虹', colors: ['#15262b','#203438','#294448','#ff9f9a','#e7f4ef','#b6cbc8','#543c47','#9cddbb','#ffadb4','#ebb5ee'] },

        '塔罗牌': { id: 'tarot', dark: true, subtitle: '星盘、细金线和牌框', colors: ['#302633','#413144','#534058','#e5bf86','#fff1db','#dac3bf','#60475d','#acd4a6','#ffafa2','#e4b8e8'] },
        '动森 · 岛屿日常': { id: 'island', subtitle: '小岛、叶签和麦色纸', colors: ['#faf5e2','#f2ecd0','#e7e5c1','#507247','#33412a','#596749','#dae4bd','#35654b','#8e443b','#68558a'] },
        '玉桂狗 · 云朵咖啡': { id: 'cloud-cafe', subtitle: '浅蓝云朵与白色圆角', colors: ['#f6fbff','#eaf5fc','#dcecf8','#457eaa','#264966','#527083','#d4eaf8','#346953','#91465b','#685d9b'] },
        '自嘲熊 · 涂鸦信纸': { id: 'comic', subtitle: '双色网点和对白框', colors: ['#fff9ef','#f7ece0','#f2ddca','#393d42','#292d31','#5d514e','#f4d7c2','#385e50','#a04638','#665478'] },
        '布丁狗 · 焦糖布丁': { id: 'pudding', subtitle: '蜂蜜黄、焦糖色和布丁狗贴纸', colors: ['#fff7db','#fbebbe','#f5dc9d','#99592f','#4e3221','#71543b','#f5d8a1','#41674f','#9c3d32','#6d5483'] },
        '档案': { id: 'archive', group: 'classic', subtitle: '牛皮纸档案签与分类标签' },
        '白天': { id: 'daylight', group: 'classic', subtitle: '白纸、细蓝线与留白' },
        '薄荷': { id: 'mint', group: 'classic', subtitle: '薄荷绿印章和弧形卡片' },
        '芋泥': { id: 'taro', group: 'classic', subtitle: '淡紫格纹与圆角标签' },
        '西柚': { id: 'grapefruit', group: 'classic', subtitle: '柚瓣几何与珊瑚红条' },
        '黑夜': { id: 'darkroom', group: 'classic', dark: true, subtitle: '深石板与蓝色细边指示' },
        '奶油': { id: 'custard', group: 'classic', subtitle: '柠檬奶油色块与波浪签条' },
        '天蓝': { id: 'blue-sky', group: 'classic', subtitle: '淡蓝云形和竖齿索引' },
        '淡粉': { id: 'blush', group: 'classic', subtitle: '细点纸张与粉色缝线' },
        '青粉': { id: 'split-pastel', group: 'classic', subtitle: '薄荷和淡粉的双色拼版' }
    };
    const designColors = ['--bg-main','--bg-card','--bg-hover','--primary','--text-main','--text-muted','--primary-light','--success','--danger','--crit'];
    for (const [title, design] of Object.entries(themeDesigns)) {
        if (design.colors) THEMES[title] = Object.fromEntries(designColors.map((key, index) => [key, design.colors[index]]));
    }

    function themeIsDark(theme) {
        return theme === '黑夜' || Boolean(themeDesigns[theme]?.dark);
    }

    function themeDesignCards(group) {
        return Object.entries(themeDesigns).filter(([, design]) => (design.group ?? 'featured') === group).map(([title, design]) => {
            const active = title === state.currentTheme;
            const [paper, card, , accent, ink] = designColors.map(key => THEMES[title][key]);
            return `<button type="button" class="theme-card edition-card ${active ? 'active' : ''}" data-theme="${title}"
                data-style="${design.id}" aria-pressed="${active}" title="${design.subtitle}"
                style="--edition-bg:${paper};--edition-card:${card};--edition-ink:${ink};--edition-accent:${accent}">
                <span class="edition-preview" aria-hidden="true"></span><span class="edition-name">${design.label ?? title}</span>
            </button>`;
        }).join('');
    }


    const oldContainer = targetDoc.getElementById(WIDGET_ID);
    if (oldContainer?.disposeCocDice) oldContainer.disposeCocDice();
    else oldContainer?.remove();

    const state = {
        characters: loadCharacters(),
        currentTheme: localStorage.getItem('coc_dice_theme') || '档案',
        showBall: localStorage.getItem('coc_dice_show_ball') !== 'false',
        selectedCharIds: [],
        currentTab: 'roll',
        editingChar: null,
        importingCharacters: false,
        characterNotice: '',
        expression: '1d100',
        rollCount: 1,
        results: {},
        combat: loadCombat()
    };
    if (!Object.hasOwn(THEMES, state.currentTheme)) state.currentTheme = '档案';
    state.selectedCharIds = [state.characters[0].id];

    function saveCharacters() {
        storeValue('coc_dice_characters', JSON.stringify(state.characters));
    }

    function loadCharacters() {
        const saved = readStoredJson('coc_dice_characters');
        return validCharacters(saved) ? saved : JSON.parse(JSON.stringify(DEFAULT_CHARACTERS));
    }

    function loadCombat() {
        const saved = readStoredJson('coc_dice_combat');
        if (!Array.isArray(saved?.roster) || saved.roster.some(entry => !entry
            || typeof entry.id !== 'string' || typeof entry.name !== 'string' || !Number.isFinite(entry.dex))) {
            return { roster: [], round: 0, current: null };
        }
        const active = Number.isInteger(saved.round) && saved.round > 0 && saved.roster.some(entry => entry.id === saved.current);
        return { roster: saved.roster, round: active ? saved.round : 0, current: active ? saved.current : null };
    }

    const container = targetDoc.createElement('div');
    container.id = WIDGET_ID;
    container.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:5200;';
    targetDoc.body.appendChild(container);
    const shadow = container.attachShadow({ mode: 'open' });
    const styleEl = targetDoc.createElement('style');
    shadow.appendChild(styleEl);

    function updateThemeStyle() {
        container.dataset.design = themeDesigns[state.currentTheme]?.id ?? '';
        const palette = Object.entries(THEMES[state.currentTheme]).map(([key, value]) => `${key}: ${value};`).join('\n');
        styleEl.textContent = `:host {${palette}}\n:host {
    color: var(--text-main);
    font: 13px/1.5 "Instrument Sans", "Segoe UI", "Microsoft YaHei", sans-serif;
    --line: color-mix(in srgb, var(--text-main) 15%, var(--bg-main));
    --accent: color-mix(in srgb, var(--primary) 65%, var(--text-main));
    --lift: 0 18px 65px #0b080638, 0 3px 12px #0b080627;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, select { font: inherit; }
button { cursor: pointer; }
button:disabled { cursor: default; opacity: .45; }
button:focus-visible, input:focus-visible, select:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
}
.force-hide, .hidden, [hidden] { display: none !important; }

.float-ball {
    position: fixed;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 1px solid #af8557;
    border-radius: 16px;
    background: #241d19;
    color: #f0cc98;
    box-shadow: 0 6px 22px #0b08065e;
    pointer-events: auto;
    touch-action: none;
    user-select: none;
    cursor: grab;
}
.float-ball:hover { background: #382a20; }
.dice-mark { width: 24px; height: 24px; }
.panel {
    position: fixed;
    width: min(470px, calc(100vw - 16px));
    max-height: min(720px, calc(100dvh - 16px), var(--coc6-composer-limit, 720px));
    display: flex;
    flex-direction: column;
    border: 1px solid var(--line);
    border-radius: 18px;
    overflow: hidden;
    pointer-events: auto;
    background: var(--bg-main);
    box-shadow: var(--lift);
    color: var(--text-main);
    color-scheme: light;
}
.panel.dark { color-scheme: dark; }
.panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 13px 15px;
    flex-shrink: 0;
    background: linear-gradient(110deg, #241d19, #413126);
    border-bottom: 1px solid #9d754b;
    color: #fdf1df;
    cursor: grab;
    touch-action: none;
    user-select: none;
}
.dragging, .dragging .panel-header { cursor: grabbing; }
.panel-title { display: flex; align-items: center; gap: 11px; min-width: 0; }
.title-mark {
    display: grid;
    place-items: center;
    color: #f0cc98;
    border: 1px solid #b9915b91;
    border-radius: 11px;
    width: 38px;
    height: 38px;
    flex: none;
}
.title-name { font: 650 18px/1.3 "Noto Serif SC", "SimSun", serif; letter-spacing: .08em; }
.panel-title-badge { color: #e0ba88; font: 10px/1.4 "IBM Plex Mono", Consolas, monospace; letter-spacing: .13em; }
.close-btn {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border: 1px solid #f0cc9840;
    border-radius: 9px;
    color: inherit;
    font: 22px/1 "Segoe UI", sans-serif;
    background: #ffffff0d;
}
.close-btn:hover { background: #ffffff20; }
.panel-tools { display: flex; flex: none; align-items: center; gap: 7px; }
.panel-sync-btn { min-height: 34px; border: 1px solid #f0cc9840; border-radius: 9px; padding: 4px 8px; color: inherit; background: #ffffff0d; }
.panel-sync-btn:hover { background: #ffffff20; }
.panel-sync-status { margin: 0; padding: 5px 14px; color: var(--accent); background: var(--primary-light); border-bottom: 1px solid var(--line); font-size: 12px; }
.nav-tabs {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 3px;
    flex-shrink: 0;
    padding: 7px 10px;
    background: var(--bg-card);
    border-bottom: 1px solid var(--line);
}
.nav-tab {
    min-width: 0;
    min-height: 35px;
    padding: 4px 2px;
    background: transparent;
    color: var(--text-muted);
    border: 1px solid transparent;
    border-radius: 8px;
    font-weight: 650;
}
.nav-tab:hover { color: var(--text-main); background: var(--bg-hover); }
.nav-tab.active { background: var(--primary-light); color: var(--accent); border-color: var(--line); }
.panel-body {
    min-height: 0;
    padding: 13px 14px 15px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.panel-body > * { flex-shrink: 0; min-width: 0; }
.section-label { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: var(--text-main); font-weight: 700; margin: 0 0 6px; }
.char-chips, .custom-roll-box, .btn-action-row, .char-actions {
    display: flex;
    align-items: center;
    gap: 7px;
}
.char-chips, .btn-action-row { flex-wrap: wrap; }
.char-chip, .skill-btn, .btn-secondary, .theme-card, .btn-icon, .btn-primary {
    min-height: 33px;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 5px 10px;
    background: var(--bg-card);
    color: var(--text-main);
}
.char-chip { border-radius: 100px; }
.char-chip:not(:disabled):hover, .skill-btn:not(:disabled):hover, .btn-secondary:not(:disabled):hover, .theme-card:hover, .btn-icon:hover { background: var(--bg-hover); }
.char-chip.selected, .theme-card.active { background: var(--primary-light); border-color: var(--accent); color: var(--accent); }
.btn-primary { background: var(--accent); color: var(--bg-main); border-color: transparent; font-weight: 700; white-space: nowrap; }
.btn-primary:not(:disabled):hover { filter: brightness(1.14); }
.btn-icon { display: grid; place-items: center; min-width: 33px; padding: 4px; }
.btn-icon.del { color: var(--danger); }
.link-btn { border: none; background: none; color: var(--accent); padding: 2px; }
.link-btn:hover { text-decoration: underline; }
.input-field, .form-input {
    width: 100%;
    min-width: 0;
    min-height: 35px;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 5px 8px;
    background: var(--bg-main);
    color: var(--text-main);
}
.custom-roll-box .input-field { flex: 1; }
.grid-btn-container, .form-grid, .theme-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 112px), 1fr));
    gap: 7px;
}
.skill-btn { display: flex; justify-content: space-between; align-items: center; gap: 4px; text-align: left; overflow-wrap: anywhere; padding-inline: 8px; }
.val, .number { font-family: "IBM Plex Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
.val { color: var(--accent); font-weight: 700; }
.stat-control { display: grid; grid-template-columns: 33px minmax(34px, auto) 33px; align-items: center; gap: 5px; text-align: center; }
.stat-line, .split, .char-list-item, .result-row, .roster-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.char-list-item, .result-row, .roster-row { overflow-wrap: anywhere; }
.char-list-item {
    padding: 9px;
    margin-bottom: 7px;
    border: 1px solid var(--line);
    border-radius: 9px;
    background: var(--bg-card);
}
.char-item-name { font-weight: 700; }
.char-item-info, .hint, .result-empty-tip, .form-label { color: var(--text-muted); font-size: 12px; }
.hint { margin: 0; }
.form-group { min-width: 0; display: grid; gap: 4px; align-content: start; }
.field-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.field-grid .full { grid-column: 1/-1; }
.section-card, .result-card {
    background: var(--bg-card);
    border: 1px solid var(--line);
    border-radius: 11px;
    padding: 10px;
    display: grid;
    gap: 8px;
}
.section-card .section-label { margin: 0; }
.combat-toolbar { position: sticky; top: 0; z-index: 1; box-shadow: 0 3px 13px #15151520; }
.entry-form { display: grid; gap: 8px; }
.combat-status { background: var(--primary-light); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; overflow-wrap: anywhere; }
.combat-status strong { color: var(--accent); }
.roster { list-style: none; padding: 0; margin: 0; display: grid; gap: 4px; }
.roster-row { border: 1px solid transparent; border-radius: 7px; padding: 3px 4px 3px 7px; }
.roster-row.current { border-color: var(--line); background: var(--primary-light); }
.roster-row .btn-icon { min-width: 30px; min-height: 29px; }
.roster-row .roster-name { flex: 1; }
.result-card { border-left: 3px solid var(--accent); }
#roll-result-area:empty { display: none; }
.result-header { font-weight: 700; }
.result-row { padding: 3px 0; border-bottom: 1px solid var(--line); }
.result-row > div { white-space: nowrap; text-align: right; }
.result-text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.ai-prompt { margin-top: 8px; font-size: 12px; }
#ai-import-preview .char-list-item { margin-bottom: 0; }
.badge-res { display: inline-block; padding: 2px 6px; margin-inline-start: 4px; color: var(--text-main); background: var(--bg-hover); border-radius: 100px; font-size: 11px; font-weight: 700; }
.badge-crit, .badge-hard { color: var(--crit); }
.badge-success { color: var(--success); }
.badge-fail, .badge-fumble { color: var(--danger); }
.result-error { color: var(--danger); font-weight: 650; margin: 0; }
@media (max-width: 350px) {
    .panel-body { padding-inline: 10px; }
    .nav-tabs { padding-inline: 5px; }
    .nav-tab { font-size: 12px; }
}


/* Edition previews share palette information, and use different silhouettes. */
.edition-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
}
button.edition-card {
    display: grid;
    gap: 7px;
    padding: 7px;
    overflow: hidden;
    text-align: left;
    font-weight: 680;
}
.edition-name { padding-inline: 3px; }
.edition-preview {
    position: relative;
    display: block;
    overflow: hidden;
    height: 55px;
    border: 1px solid color-mix(in srgb, var(--edition-bg), var(--edition-ink) 26%);
    border-radius: 5px;
    background: linear-gradient(165deg, var(--edition-bg), var(--edition-card));
    color: var(--edition-ink);
}
.edition-preview::before {
    content: "";
    position: absolute;
    inset: 10px 20% 10px 12%;
    border-block: 1px solid currentColor;
    opacity: .62;
}
.edition-preview::after {
    content: "";
    position: absolute;
    right: 10%;
    bottom: 10px;
    width: 28%;
    height: 11px;
    background: var(--edition-accent);
}
.edition-card[data-style="garden"] .edition-preview {
    background: linear-gradient(151deg,#f5e9de 44%,#c4d5c8 44% 72%,#a8c1b5 72%);
    border-radius: 18% 0;
}
.edition-card[data-style="garden"] .edition-preview::after { width: 14px; height: 19px; border-radius: 7px 7px 0 0; }
.edition-card[data-style="ink"] .edition-preview { background: radial-gradient(ellipse at 75% 133%, #343a3d 17%, transparent 63%), #eeede2; }
.edition-card[data-style="ink"] .edition-preview::before { inset: 0 62% 22% 24%; border: 0; border-left: 2px solid #252b29; transform: rotate(10deg); }
.edition-card[data-style="handheld"] .edition-preview { border: 6px solid #e7d1bc; border-bottom-color:#b92e29; border-radius:6px 6px 9px 9px; background:repeating-linear-gradient(0deg,#2f2728 0 2px,#3d3031 2px 3px); color:#f9e2cc; }
.edition-card[data-style="handheld"] .edition-preview::after { border-radius:3px;background:#c93e3a;box-shadow:7px -5px #c93e3a; }
.edition-card[data-style="gazette"] .edition-preview { background: repeating-linear-gradient(0deg, #beae91 0 1px, #efe3c5 1px 7px); border-radius: 0; }
.edition-card[data-style="gazette"] .edition-preview::before { inset: 7px 7% 20px; border-block: 3px double #6c372b; background: #f5ebd7; }
.edition-card[data-style="sonar"] .edition-preview { background: repeating-radial-gradient(circle at 74% 60%,#0d5157 0 1px,transparent 2px 10px), #0a232e; border-radius: 0; }
.edition-card[data-style="sonar"] .edition-preview::after { height: 2px; box-shadow: 0 -7px 0 #5bafa7, 0 -14px 0 #5bafa7; }
@media (max-width: 400px) {
    .edition-grid { gap: 6px; }
}

/* Garden. Seal, paper relief, carved lattice, arched labels. */
:host([data-design="garden"]) { font-family: "Noto Serif SC", "Songti SC", SimSun, serif; --line:#79948365; --lift:0 19px 45px #223b345c; }
:host([data-design="garden"]) .panel { border: 3px double #67887c; border-radius: 15px 15px 4px 4px; }
:host([data-design="garden"]) .panel-header {
    min-height: 108px;
    align-items: flex-start;
    padding: 17px 13px;
    color: #293b36;
    background: radial-gradient(circle at 77% 31%,#d9a4a0 0 17px,transparent 18px),
                linear-gradient(153deg,#f3e8df 52%,#c5d7c9 52% 73%,#a1bcaf 73% 86%,#80a391 86%);
    border-bottom: 4px double #496b5a;
}
:host([data-design="garden"]) .panel-title { align-self: center; }
:host([data-design="garden"]) .title-name { font-family: "Noto Serif SC", SimSun, serif; font-size: 26px; font-weight: 760; letter-spacing: .13em; }
:host([data-design="garden"]) .panel-title-badge { color: #633432; letter-spacing: .13em; font-weight: 750; }
:host([data-design="garden"]) .title-mark, :host([data-design="garden"]) .float-ball {
    border: 3px double #f0bda7;
    border-radius: 5px 14px 5px 14px;
    background: #973d3e;
    color: #f9ecd8;
    box-shadow: 0 2px 6px #3e272948;
}
:host([data-design="garden"]) :is(.panel-sync-btn,.close-btn) { background: #faf2e9e6; color: #4d332d; border-color: #915e5578; border-radius: 3px; }
:host([data-design="garden"]) .nav-tabs { background: linear-gradient(90deg,#d2dfd1,#f6ece2 48%,#dac7c2); padding-block: 7px 4px; border-bottom: 3px double #799183; }
:host([data-design="garden"]) .nav-tab { border-radius: 12px 12px 2px 2px; }
:host([data-design="garden"]) .nav-tab.active { background: #973d3e; color: #fff3e8; border-color: #71332e; box-shadow: inset 0 0 0 2px #d7978b64; }
:host([data-design="garden"]) .panel-body { background: linear-gradient(140deg,#f7eee4,#e9eee4 73%,#ebded8); }
:host([data-design="garden"]) :is(.skill-btn,.section-card,.char-list-item,.result-card) { border-radius: 2px 9px; }
:host([data-design="garden"]) .section-label { border-left: 3px solid #9b4742; padding-inline-start: 6px; }
:host([data-design="garden"]) .btn-primary { background: #8b3d3b; color: #fff3e8; border-radius: 4px 13px; box-shadow: inset 0 0 0 2px #cd8e7b80; }
:host([data-design="garden"]) .result-card { border-left: 3px solid #8b3d3b; }
@media (max-width: 390px) {
    :host([data-design="garden"]) .title-name { font-size: 20px; letter-spacing: .045em; }
    :host([data-design="garden"]) .panel-title { gap: 7px; }
}

/* Ink. Brushed paper, broad title and quiet rules. */
:host([data-design="ink"]) { font-family: "Noto Serif SC", "Songti SC", SimSun, serif; --line:#292c293a; --lift:0 12px 30px #262b234e; }
:host([data-design="ink"]) .panel { border: 1px solid #4d5149; border-radius: 3px; }
:host([data-design="ink"]) .panel-header {
    min-height: 86px; color: #211f1b;
    background:
      radial-gradient(ellipse at 93% 145%,#3b443e 0 16%,transparent 45%),
      radial-gradient(ellipse at 83% 145%,#58645fab 0 24%,transparent 68%),
      radial-gradient(ellipse at 100% -70%,#757f703b 0 30%,transparent 70%),#ece9dc;
    border-bottom: 2px solid #444a42;
}
:host([data-design="ink"]) .title-name { font-family: KaiTi, "Noto Serif SC", serif; font-size: 28px; font-weight: 740; letter-spacing: .18em; }
:host([data-design="ink"]) .panel-title-badge { display: none; }
:host([data-design="ink"]) .title-mark, :host([data-design="ink"]) .float-ball { color: #f7e7d3; border: 3px double #e3b393; background: #82382c; border-radius: 2px; box-shadow: 0 3px 6px #2c231c52; }
:host([data-design="ink"]) :is(.panel-sync-btn,.close-btn) { color:#272c26; background:#f4f0e3ee; border-color: #6368576e; border-radius: 3px; }
:host([data-design="ink"]) .nav-tabs { background: #efece2; border-bottom: 1px solid #88867c; }
:host([data-design="ink"]) .nav-tab { border-radius: 0; font-weight: 500; }
:host([data-design="ink"]) .nav-tab.active { border: none; border-bottom: 2px solid #202923; background: transparent; color: #19241c; font-weight: 800; }
:host([data-design="ink"]) .panel-body { background: linear-gradient(135deg,#f6f4eb 70%,#e4e6d9); }
:host([data-design="ink"]) :is(.section-card,.result-card,.skill-btn,.form-input,.char-list-item) { border-radius: 2px; }
:host([data-design="ink"]) .skill-btn { background: transparent; border-width: 0 0 1px; min-height: 36px; }
:host([data-design="ink"]) .btn-primary { background: #28362d; border-radius: 1px 3px 2px 7px; }
:host([data-design="ink"]) .result-card { border-left: 3px double #3b4f41; }

/* Red and white game console. Cartridge ridge, d-pad and scanline score display. */
:host([data-design="handheld"]) {
    font-family:"IBM Plex Mono","Microsoft YaHei",monospace;
    --line:#83544854; --lift:0 16px 44px #2c111760, inset 0 0 0 1px #fffaf3;
}
:host([data-design="handheld"]) .panel {
    border:3px solid #efe1d1; border-bottom:6px solid #b42c2b;
    border-radius:14px 14px 20px 20px; background:#f0e3d3;
    box-shadow:var(--lift), 0 0 0 1px #70252a;
}
:host([data-design="handheld"]) .panel-header {
    position:relative; min-height:83px; padding:13px 11px 19px;
    color:#552223; border-bottom:4px solid #80171c;
    background: linear-gradient(0deg,#b42529 0 11px,#da969095 11px 13px,transparent 13px),
                linear-gradient(117deg,#fff7eb 19%,#f1e2d4 60%,#ede0d2);
}
:host([data-design="handheld"]) .panel-header::after {
    content:""; position:absolute; left:50%; transform:translateX(-50%); bottom:4px;
    width:clamp(82px,34%,154px); height:5px; border-radius:2px;
    background:repeating-linear-gradient(90deg,#b43237 0 5px,#6c161b 5px 15px);
    box-shadow:inset 0 -1px #f2aaa384,0 -1px 1px #5f181c;
    pointer-events:none;
}
:host([data-design="handheld"]) .title-name { font-family:"IBM Plex Mono","Microsoft YaHei",monospace; font-size:19px; letter-spacing:.05em; font-weight:800; }
:host([data-design="handheld"]) .panel-title-badge { color:#7d4945; font-weight:800; letter-spacing:.08em; }
:host([data-design="handheld"]) .title-mark {
    position:relative; overflow:hidden; width:43px; height:43px;
    border:2px solid #e3cbbb; border-radius:8px;
    background:#fff7eb; color:#fff6e5; box-shadow:inset 0 0 0 1px #fff,1px 2px #b1978c;
}
:host([data-design="handheld"]) .title-mark::before {
    content:""; position:absolute; inset:3px; background:linear-gradient(#c94442,#972529);
    clip-path:polygon(34% 0,66% 0,66% 34%,100% 34%,100% 66%,66% 66%,66% 100%,34% 100%,34% 66%,0 66%,0 34%,34% 34%);
}
:host([data-design="handheld"]) .title-mark .dice-mark { z-index:1; width:15px; height:15px; }
:host([data-design="handheld"]) .float-ball {
    border:3px solid #f3e3d4; color:#fff5e3; border-radius:10px;
    background:linear-gradient(#bc3333,#8b1b21); box-shadow:inset 0 -4px #6d151b,0 3px 13px #4f1b2477;
}
:host([data-design="handheld"]) :is(.close-btn,.panel-sync-btn) {
    border:1px solid #8e2527; color:#fff3e7; border-radius:7px;
    background:#b32c30; box-shadow:inset 0 1px #e1978895,0 2px #72191e;
}
:host([data-design="handheld"]) :is(.close-btn,.panel-sync-btn):hover { background:#972428; }
:host([data-design="handheld"]) .nav-tabs {
    padding:6px 6px 8px; gap:3px; background:#ac282c; border-bottom:2px solid #7e1d22;
}
:host([data-design="handheld"]) .nav-tab {
    border:1px solid #892125; border-radius:4px 4px 3px 3px; background:#f2ded2; color:#642628;
    box-shadow:0 2px #701a1d; letter-spacing:.01em;
}
:host([data-design="handheld"]) .nav-tab:not(.active):hover { background:#fff4e7; }
:host([data-design="handheld"]) .nav-tab.active {
    color:#fff2e7; background:#3b2728; border-color:#342226;
    box-shadow:inset 0 -2px #d96157,0 2px #6d171c;
}
:host([data-design="handheld"]) .panel-body {
    margin:6px 5px 7px; border:1px solid #c59e8e; border-radius:4px 4px 13px 13px;
    background:linear-gradient(135deg,#fdf6eb,#f4e6d8);
    box-shadow:inset 1px 2px 1px #fffaf3;
    padding-inline:10px;
}
:host([data-design="handheld"]) .section-label { border-bottom:1px dashed #a26357; padding-bottom:4px; color:#592d2d; }
:host([data-design="handheld"]) :is(.skill-btn,.section-card,.btn-secondary,.input-field,.form-input) { border-radius:4px; }
:host([data-design="handheld"]) .skill-btn { background:#fcf3e8; box-shadow:inset 0 -2px #e8d7ca; }
:host([data-design="handheld"]) .skill-btn:hover { background:#f1d5ca; }
:host([data-design="handheld"]) .btn-primary {
    border-radius:4px; background:#ad2b2d; color:#fff5ea;
    box-shadow:inset 0 1px #e89888,0 2px #70181d; letter-spacing:.04em;
}
:host([data-design="handheld"]) .result-card {
    border:3px solid #6d292a; border-radius:6px;
    background:repeating-linear-gradient(0deg,#252527 0 3px,#2c292a 3px 4px);
    color:#f9e5ce; box-shadow:inset 1px 1px 0 #170c10,0 2px #b7867b;
}
:host([data-design="handheld"]) .result-card .number { color:#ffbbab; letter-spacing:.09em; }
:host([data-design="handheld"]) .result-card .hint { color:#e9d2c0; }
:host([data-design="handheld"]) .result-card .btn-secondary { color:#68282a; }
@media (max-width:370px) {
    :host([data-design="handheld"]) .title-name { font-size:17px; letter-spacing:0; }
    :host([data-design="handheld"]) .title-mark { width:36px; height:36px; }
    :host([data-design="handheld"]) .panel-title { gap:7px; }
}

/* Gazette. Column rules, editorial type, headline blocks. */
:host([data-design="gazette"]) { font-family: "Libre Baskerville", "Noto Serif SC", "Songti SC", SimSun, serif; --line:#5141345b; }
:host([data-design="gazette"]) .panel { border: 1px solid #584639; border-radius: 0; }
:host([data-design="gazette"]) .panel-header { padding: 12px; background:#efe0bf; color:#312218; border-block: 5px double #594539; }
:host([data-design="gazette"]) .title-name { font-family: "Noto Serif SC", SimSun, serif; font-weight: 900; font-size: 22px; letter-spacing: .09em; }
:host([data-design="gazette"]) .panel-title-badge { color:#833626; }
:host([data-design="gazette"]) .title-mark, :host([data-design="gazette"]) .float-ball { background:#30241c; color:#f1e1c1; border:3px double #f1e1c1; border-radius: 1px; }
:host([data-design="gazette"]) :is(.close-btn,.panel-sync-btn) { border-radius:0; color:#35271f; background:#f2e7cf; border-color:#725f4e; }
:host([data-design="gazette"]) .nav-tabs { background:#e9daba; border-bottom: 3px double #594539; gap: 1px; }
:host([data-design="gazette"]) .nav-tab { border:0; border-radius:0; border-right:1px solid #bda580; }
:host([data-design="gazette"]) .nav-tab:last-child { border-right:0; }
:host([data-design="gazette"]) .nav-tab.active { color:#7d3525; background:#fff2d18f; box-shadow:inset 0 -2px #8f4836; }
:host([data-design="gazette"]) .panel-body { background:repeating-linear-gradient(0deg,#76522c08 0 1px,transparent 1px 5px),#f6ebd2; }
:host([data-design="gazette"]) .section-label { border-bottom:1px solid #846e57; padding-bottom:4px; }
:host([data-design="gazette"]) :is(.section-card,.result-card,.skill-btn,.char-list-item,.btn-primary,.btn-secondary) { border-radius:0; }
:host([data-design="gazette"]) .skill-btn { border:0; border-bottom:1px dotted #9e8064; background:#e7d3ac45; }
:host([data-design="gazette"]) .result-card { border:3px double #6a4a36; }
:host([data-design="gazette"]) .result-header { font-size:16px; letter-spacing:.08em; }
@media (min-width:445px) {
    :host([data-design="gazette"]) .grid-btn-container { grid-template-columns: repeat(2,minmax(0,1fr)); column-gap:15px; }
}

/* Sonar. Instrument grid and sharp, high-contrast toggles. */
:host([data-design="sonar"]) { font-family: "IBM Plex Mono", "Microsoft YaHei", monospace; --line:#70b6bc55; --lift:0 18px 40px #0009,0 0 17px #056b7844; }
:host([data-design="sonar"]) .panel { border:1px solid #4b8792; border-radius:2px 13px 2px 2px; }
:host([data-design="sonar"]) .panel-header {
    background:repeating-radial-gradient(circle at 77% 63%,#389f9d49 0 1px,transparent 2px 14px),
               linear-gradient(90deg,#071b25 45%,#134354); color:#a5efe5; border-bottom:1px solid #70b6bc;
}
:host([data-design="sonar"]) .title-name { font-family: "IBM Plex Mono", "Microsoft YaHei", monospace; letter-spacing:.11em; }
:host([data-design="sonar"]) .panel-title-badge { color:#80c7c7; }
:host([data-design="sonar"]) :is(.title-mark,.float-ball) { color:#aff2e5; background:#0b2a36; border:1px solid #72c8c6; box-shadow:inset 0 0 11px #2ba5a32d; border-radius: 2px 12px 2px 2px; }
:host([data-design="sonar"]) :is(.close-btn,.panel-sync-btn) { color:#b4f0e5; background:#143a46; border-color:#69a8af; border-radius:2px; }
:host([data-design="sonar"]) .nav-tabs { background:#0e2835; border-color:#486d78; }
:host([data-design="sonar"]) .nav-tab { border-radius:0; border-bottom:1px solid #466c75; }
:host([data-design="sonar"]) .nav-tab.active { color:#bff9ed; border-color:#78c2c0; background:#27626b; box-shadow:inset 0 -2px #9ee9e0; }
:host([data-design="sonar"]) .panel-body {
    background:linear-gradient(#2a647128 1px,transparent 1px),linear-gradient(90deg,#2a647128 1px,transparent 1px),#09212d;
    background-size:16px 16px;
}
:host([data-design="sonar"]) :is(.section-card,.result-card,.skill-btn,.btn-primary,.btn-secondary,.form-input,.input-field) { border-radius:2px; }
:host([data-design="sonar"]) .btn-primary { color:#062832; background:#8ddacd; box-shadow:inset 0 -3px #4ea7a8; }
:host([data-design="sonar"]) .section-label { padding-inline-start:6px; border-left:2px solid #7cc9c3; }
:host([data-design="sonar"]) .result-card { background:#103446; border-style:solid; }


.roll-repeat { display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
.roll-repeat .input-field { width:3.7em; min-height:29px; padding:2px 5px; text-align:center; }
#roll-repeat-hint { margin-top:5px; }
.roll-series { list-style:none; padding:0; margin:0; counter-reset:roll; }
.roll-series li {
    counter-increment:roll; display:grid; grid-template-columns:2em minmax(0,1fr) minmax(2em,max-content);
    gap:7px; align-items:center; border-bottom:1px solid var(--line); padding:5px 2px;
}
.roll-series li::before { content:counter(roll,decimal-leading-zero); opacity:.7; font-variant-numeric:tabular-nums; }
.roll-series strong { text-align:right; }
.roll-formula { overflow-wrap:anywhere; font-family:"IBM Plex Mono",Consolas,monospace; }
.roll-group + .roll-group { margin-top:3px; }
.roll-group-title { color:var(--accent); font-size:12px; font-weight:700; margin:0; }
.classic-editions { grid-template-columns:repeat(3,minmax(0,1fr)); }
.classic-editions .edition-preview { height:34px; }
@media(max-width:365px) { .classic-editions { grid-template-columns:repeat(2,minmax(0,1fr)); } }

/* Flat artwork used by the header and by the theme cards. */
:host([data-design="post-journal"]), .edition-card[data-style="post-journal"] {
    --art:radial-gradient(circle at 78% 57%,transparent 0 16px,#a758376b 17px 18px,transparent 19px 21px,#a7583779 22px 23px,transparent 24px),
        repeating-linear-gradient(0deg,#c6915d25 0 1px,transparent 1px 14px),#f6e8cc;
}
:host([data-design="sun-letter"]), .edition-card[data-style="sun-letter"] {
    --art:radial-gradient(circle at 85% 35%,#fac64c 0 13px,transparent 14px),
        linear-gradient(151deg,transparent 0 78%,#f5d678 78% 79.5%,transparent 79.5%),
        linear-gradient(209deg,transparent 0 76%,#ebcf72 76% 77%,transparent 77%),#fff4be;
}
:host([data-design="pixel"]), .edition-card[data-style="pixel"] {
    --art:repeating-linear-gradient(90deg,#8e73b52c 0 1px,transparent 1px 12px),
        repeating-linear-gradient(0deg,#8e73b52c 0 1px,transparent 1px 12px),#332545;
}
:host([data-design="flora"]), .edition-card[data-style="flora"] {
    --art:radial-gradient(circle at 83% 38%,#9b5c98 0 6px,transparent 7px),
        radial-gradient(circle at 81% 18%,#d59ac7 0 13px,transparent 14px),
        radial-gradient(circle at 87% 35%,#bb8ebb 0 12px,transparent 13px),
        radial-gradient(circle at 81% 56%,#dba5cf 0 13px,transparent 14px),
        radial-gradient(circle at 77% 33%,#cda2ce 0 12px,transparent 13px),#f1e2f2;
}
:host([data-design="orbit"]), .edition-card[data-style="orbit"] {
    --art:radial-gradient(circle at 79% 45%,#eee1ac 0 3px,transparent 4px),
        radial-gradient(circle at 90% 25%,#a998f6 0 1.5px,transparent 2.5px),
        radial-gradient(circle at 68% 32%,#eee8ff 0 1px,transparent 2px),
        radial-gradient(circle at 85% 78%,#b6a9ff 0 1px,transparent 2px),
        repeating-radial-gradient(ellipse at 79% 45%,transparent 0 15px,#8c7ed05c 16px 17px,transparent 18px 29px),#26214b;
}
:host([data-design="herbarium"]), .edition-card[data-style="herbarium"] {
    --art:radial-gradient(ellipse 24px 9px at 83% 33%,#789365 99%,transparent),
        radial-gradient(ellipse 27px 9px at 87% 49%,#9aaf7d 99%,transparent),
        radial-gradient(ellipse 21px 8px at 81% 65%,#587451 99%,transparent),#dde6c7;
}
:host([data-design="neon-rain"]), .edition-card[data-style="neon-rain"] {
    --art:repeating-linear-gradient(126deg,transparent 0 15px,#72a9a72b 16px 17px,transparent 18px 31px),
        linear-gradient(90deg,#1a3035 0 71%,#f6a09a 71% 72%,#314952 72%);
}
.edition-card:is([data-style="post-journal"],[data-style="sun-letter"],[data-style="pixel"],[data-style="flora"],[data-style="orbit"],[data-style="herbarium"],[data-style="neon-rain"]) .edition-preview { background:var(--art); }
.edition-card[data-style="post-journal"] .edition-preview { border-bottom:4px solid var(--edition-accent); }
.edition-card[data-style="sun-letter"] .edition-preview { border-radius:2px 9px 9px 2px; }
.edition-card[data-style="pixel"] .edition-preview { border-radius:0; }
.edition-card[data-style="flora"] .edition-preview { border-radius:24px 8px 24px 8px; }
.edition-card[data-style="orbit"] .edition-preview { border-radius:10px 1px 10px 1px; }
.edition-card[data-style="herbarium"] .edition-preview { border-radius:0 14px 0 0; }
.edition-card[data-style="neon-rain"] .edition-preview { border-left:3px solid #d68b98; }
:host(:is([data-design="post-journal"],[data-design="sun-letter"],[data-design="pixel"],[data-design="flora"],[data-design="orbit"],[data-design="herbarium"],[data-design="neon-rain"])) .panel-header {
    min-height:75px; background:var(--art); color:var(--text-main); border-bottom:2px solid var(--primary);
}
:host(:is([data-design="post-journal"],[data-design="sun-letter"],[data-design="pixel"],[data-design="flora"],[data-design="orbit"],[data-design="herbarium"],[data-design="neon-rain"])) :is(.title-mark,.panel-sync-btn,.close-btn,.float-ball) {
    background:var(--bg-main); border:1px solid var(--line); color:var(--accent);
}
:host(:is([data-design="post-journal"],[data-design="sun-letter"],[data-design="pixel"],[data-design="flora"],[data-design="orbit"],[data-design="herbarium"],[data-design="neon-rain"])) .panel-title-badge { color:var(--text-muted); }

/* Postal notebook */
:host([data-design="post-journal"]) { font-family:"Source Sans 3","Microsoft YaHei",sans-serif; --line:#9b6d494e; }
:host([data-design="post-journal"]) .panel { border-radius:4px 11px 11px 4px; border-left:6px solid #ac6f4c; }
:host([data-design="post-journal"]) .panel-header { border-bottom:4px solid #bc845c; }
:host([data-design="post-journal"]) .title-mark { border:2px dashed #9e5b40; border-radius:1px; transform:rotate(-5deg); }
:host([data-design="post-journal"]) .nav-tabs { background:#f7ebd0; border-bottom:1px dashed #ba8e6a; }
:host([data-design="post-journal"]) .nav-tab { border-radius:3px 3px 0 0; }
:host([data-design="post-journal"]) .nav-tab.active { background:#ac6548; color:#fff9ec; border-color:#ac6548; }
:host([data-design="post-journal"]) .panel-body {
    background:repeating-linear-gradient(0deg,#ad855012 0 1px,transparent 1px 17px),
        repeating-linear-gradient(90deg,#ad855012 0 1px,transparent 1px 17px),#fff8e9;
}
:host([data-design="post-journal"]) :is(.skill-btn,.section-card,.result-card) { border-radius:3px; border-style:dashed; }
:host([data-design="post-journal"]) .section-label { border-bottom:2px dotted #b48359; padding-bottom:3px; }
:host([data-design="post-journal"]) .btn-primary { border-radius:2px; background:#964c32; }

/* Sunny mailbox */
:host([data-design="sun-letter"]) .panel { border-radius:7px 23px 7px 7px; border:2px solid #42658e; }
:host([data-design="sun-letter"]) :is(.title-mark,.float-ball) { background:#245889; color:#fff7c3; border-color:#245889; border-radius:16px 16px 3px 3px; }
:host([data-design="sun-letter"]) .title-name { font-family:"Instrument Sans","Microsoft YaHei",sans-serif; font-weight:800; }
:host([data-design="sun-letter"]) .nav-tabs { background:#fffdf1; gap:2px; }
:host([data-design="sun-letter"]) .nav-tab { border-radius:9px 9px 2px 2px; }
:host([data-design="sun-letter"]) .nav-tab.active { background:#2b5988; color:#fff8cd; }
:host([data-design="sun-letter"]) .skill-btn .val { border-radius:99px; background:#dceaf5; padding:1px 5px; }
:host([data-design="sun-letter"]) :is(.section-card,.result-card) { background:#fffdf0; border-radius:7px 15px 7px 7px; }
:host([data-design="sun-letter"]) .result-card { border-top:4px solid #f3cd60; }

/* Pixel arcade */
:host([data-design="pixel"]) { font-family:"IBM Plex Mono","Microsoft YaHei",monospace; --line:#b09acd80; }
:host([data-design="pixel"]) .panel { border:3px solid #b09bd8; border-radius:0; box-shadow:5px 6px #100f21; }
:host([data-design="pixel"]) :is(.title-mark,.float-ball) { color:#f8dd71; border:2px solid #f8dd71; border-radius:0; box-shadow:3px 3px #161021; }
:host([data-design="pixel"]) .title-name { font-family:"Courier Prime","Microsoft YaHei",monospace; font-weight:900; letter-spacing:.08em; }
:host([data-design="pixel"]) :is(.panel-sync-btn,.close-btn,.nav-tab,.skill-btn,.section-card,.result-card,.input-field,.btn-primary,.btn-secondary) { border-radius:0; }
:host([data-design="pixel"]) .nav-tabs { background:#2d1f3a; border-bottom:2px solid #a68dc3; }
:host([data-design="pixel"]) .nav-tab.active { background:#f6d765; color:#2d1f3a; }
:host([data-design="pixel"]) .skill-btn { border-color:#725c8f; box-shadow:2px 2px #17111f; }
:host([data-design="pixel"]) .btn-primary { background:#f6d765; color:#2d1f3a; box-shadow:2px 3px #1d1726; }
:host([data-design="pixel"]) .result-card { border:2px solid #a88ad1; }
:host([data-design="pixel"]) .roll-series .number { color:#f6d765; }

/* Flower meadow */
:host([data-design="flora"]) .panel { border-radius:17px 7px 17px 7px; }
:host([data-design="flora"]) .title-mark, :host([data-design="flora"]) .float-ball { border-radius:17px 13px 17px 13px; background:#f8eef7; }
:host([data-design="flora"]) .nav-tabs { background:#f8effb; }
:host([data-design="flora"]) .nav-tab { border-radius:48% 48% 12px 12px; }
:host([data-design="flora"]) .nav-tab.active { background:#e7c8e1; }
:host([data-design="flora"]) :is(.skill-btn,.section-card,.result-card,.btn-primary) { border-radius:12px 3px 12px 3px; }
:host([data-design="flora"]) .section-label::before { content:""; width:6px; height:6px; background:#a96c9b; border-radius:5px 0 5px 0; flex:none; }
:host([data-design="flora"]) .section-label { justify-content:flex-start; }
:host([data-design="flora"]) .section-label .link-btn, :host([data-design="flora"]) .roll-repeat { margin-inline-start:auto; }

/* Galaxy and star charts */
:host([data-design="orbit"]) { --line:#a298e057; }
:host([data-design="orbit"]) .panel { border-radius:17px 4px 17px 4px; }
:host([data-design="orbit"]) :is(.title-mark,.float-ball) { border-color:#887acd; border-radius:50%; box-shadow:0 0 0 2px #a899e72e; }
:host([data-design="orbit"]) .nav-tabs { background:#201e3f; }
:host([data-design="orbit"]) .nav-tab { border-radius:20px; }
:host([data-design="orbit"]) .nav-tab.active { color:#1f1b41; background:#c3b7ff; }
:host([data-design="orbit"]) .panel-body { background:radial-gradient(circle at 96% 10%,#373064 0 1px,transparent 2px) 0 0/21px 22px,#181631; }
:host([data-design="orbit"]) :is(.section-card,.result-card) { border-radius:10px 2px; }
:host([data-design="orbit"]) .roll-series .number { color:#e6d4a4; }

/* Herbarium labels */
:host([data-design="herbarium"]) { font-family:"Source Sans 3","Microsoft YaHei",sans-serif; }
:host([data-design="herbarium"]) .panel { border-radius:4px 16px 1px 1px; border-top:4px solid #567552; }
:host([data-design="herbarium"]) .nav-tab { border-radius:0 12px 0 0; background:#e4ead0; }
:host([data-design="herbarium"]) .nav-tab.active { color:#f7f8e9; background:#4c694a; }
:host([data-design="herbarium"]) .skill-btn { border-radius:1px; border-left:3px solid #7e9668; }
:host([data-design="herbarium"]) .section-card { border-radius:2px; }
:host([data-design="herbarium"]) .btn-primary { border-radius:2px 12px 2px 2px; }

/* Neon after rain */
:host([data-design="neon-rain"]) { --line:#8bb6b782; font-family:"IBM Plex Mono","Microsoft YaHei",monospace; }
:host([data-design="neon-rain"]) .panel { border-radius:2px; border-top:3px solid #f29c98; }
:host([data-design="neon-rain"]) .nav-tabs { background:#1a3035; }
:host([data-design="neon-rain"]) .nav-tab { border-radius:2px; }
:host([data-design="neon-rain"]) .nav-tab.active { color:#ffd5d0; background:#533b45; border-bottom:2px solid #ff9f9a; }
:host([data-design="neon-rain"]) :is(.skill-btn,.section-card,.result-card,.btn-primary) { border-radius:3px; }
:host([data-design="neon-rain"]) .btn-primary { background:#ffaaa1; color:#272128; }

/* Classic palettes with their own editorial layout accents. */
:host(:is([data-design="daylight"],[data-design="mint"],[data-design="taro"],[data-design="grapefruit"],[data-design="darkroom"],[data-design="custard"],[data-design="blue-sky"],[data-design="blush"],[data-design="split-pastel"])) .panel-header {
    background:var(--classic-header,var(--bg-card)); color:var(--text-main); border-bottom:2px solid var(--primary);
}
:host(:is([data-design="daylight"],[data-design="mint"],[data-design="taro"],[data-design="grapefruit"],[data-design="darkroom"],[data-design="custard"],[data-design="blue-sky"],[data-design="blush"],[data-design="split-pastel"])) :is(.title-mark,.float-ball,.panel-sync-btn,.close-btn) {
    background:var(--bg-main); color:var(--accent); border:1px solid var(--primary);
}
:host(:is([data-design="daylight"],[data-design="mint"],[data-design="taro"],[data-design="grapefruit"],[data-design="darkroom"],[data-design="custard"],[data-design="blue-sky"],[data-design="blush"],[data-design="split-pastel"])) .panel-title-badge { color:var(--text-muted); }
:host([data-design="archive"]) .nav-tab { border-radius:8px 8px 2px 2px; }
:host([data-design="archive"]) .section-label { border-bottom:1px solid #be905957; padding-bottom:4px; }
:host([data-design="archive"]) .skill-btn { border-left:3px solid #b38555ac; border-radius:2px 6px 6px 2px; }
:host([data-design="daylight"]) { --classic-header:linear-gradient(90deg,#f3f7fd 58%,#e4edfd 58% 88%,#c0d5f9 88%); }
:host([data-design="daylight"]) .panel { border-radius:5px; }
:host([data-design="daylight"]) .nav-tab.active { background:transparent; border:0; border-bottom:2px solid var(--primary); border-radius:0; }
:host([data-design="daylight"]) .skill-btn { background:transparent; border:0; border-bottom:1px solid #bed3f2; border-radius:0; }
:host([data-design="mint"]) { --classic-header:radial-gradient(circle at 79% 41%,#b9e2d5 0 22px,#d7f2e8 23px 39px,transparent 40px),#f0fdf4; }
:host([data-design="mint"]) .panel { border-radius:19px; }
:host([data-design="mint"]) :is(.nav-tab,.skill-btn,.title-mark,.btn-primary) { border-radius:20px; }
:host([data-design="taro"]) { --classic-header:repeating-linear-gradient(115deg,#f4e9fa 0 12px,#edddf8 12px 13px); }
:host([data-design="taro"]) .nav-tabs { gap:3px; }
:host([data-design="taro"]) .nav-tab { border-radius:9px 9px 0 0; }
:host([data-design="taro"]) :is(.skill-btn,.section-card,.result-card) { border-radius:4px 11px; }
:host([data-design="grapefruit"]) { --classic-header:radial-gradient(circle at 87% 57%,#f7aa99 0 18px,#ffd4ca 19px 25px,transparent 26px),#fff1f2; }
:host([data-design="grapefruit"]) .nav-tabs { border-bottom:3px solid #f0999a; }
:host([data-design="grapefruit"]) .skill-btn { border-left:3px solid #e4717b; border-radius:3px 12px 12px 3px; }
:host([data-design="darkroom"]) { --classic-header:linear-gradient(92deg,#111b2f 74%,#25334c 74% 88%,#2b4668 88%); }
:host([data-design="darkroom"]) .panel { border-radius:3px 12px 3px 3px; }
:host([data-design="darkroom"]) .nav-tab { border-radius:2px; }
:host([data-design="darkroom"]) .nav-tab.active { box-shadow:inset 0 -2px #72c3ea; }
:host([data-design="darkroom"]) .skill-btn { border-radius:3px; }
:host([data-design="custard"]) { --classic-header:radial-gradient(ellipse at 100% 90%,#f8db7d 0 22%,transparent 23%),#fff6d6; }
:host([data-design="custard"]) .panel { border-radius:21px 8px; }
:host([data-design="custard"]) :is(.nav-tab,.skill-btn,.section-card) { border-radius:14px 4px; }
:host([data-design="blue-sky"]) { --classic-header:radial-gradient(ellipse at 83% 103%,#d6ecf7 0 35%,transparent 36%),#f1f9fc; }
:host([data-design="blue-sky"]) .panel { border-left:4px solid #82b7d6; }
:host([data-design="blue-sky"]) .nav-tab { border-radius:0 8px 0 0; }
:host([data-design="blue-sky"]) .skill-btn .val { padding-inline:4px; background:#e1f2f9; }
:host([data-design="blush"]) { --classic-header:radial-gradient(circle,#d7a6bc60 0 1px,transparent 2px) 0 0/10px 10px,#faedf3; }
:host([data-design="blush"]) :is(.nav-tab,.skill-btn,.section-card) { border-style:dashed; }
:host([data-design="blush"]) .result-card { border:1px dashed #c984ab; }
:host([data-design="split-pastel"]) { --classic-header:linear-gradient(104deg,#dff4ec 0 56%,#f9eaf2 56%); }
:host([data-design="split-pastel"]) .nav-tabs { background:linear-gradient(104deg,#def4eb 0 55%,#f8e9f2 55%); }
:host([data-design="split-pastel"]) .nav-tab.active { color:#135451; background:#c5ece2; }
:host([data-design="split-pastel"]) .skill-btn:nth-child(2n) { background:#faebf3; }
:host([data-design="split-pastel"]) .skill-btn { border-radius:3px; }

/* Tarot, island, café and comic editions. */
:host([data-design="tarot"]), .edition-card[data-style="tarot"] {
    --art:radial-gradient(circle at 78% 52%,#efc57c 0 3px,transparent 4px),
        radial-gradient(circle at 78% 52%,transparent 0 15px,#ddb373 16px 17px,transparent 18px 22px,#ddb373 23px 24px,transparent 25px),
        linear-gradient(90deg,#352639 0 67%,#564054 67% 100%);
}
:host([data-design="island"]), .edition-card[data-style="island"] {
    --art:radial-gradient(ellipse 26px 16px at 82% 59%,#89ad69 95%,transparent 98%),
        radial-gradient(ellipse 37px 15px at 80% 88%,#e0b97f 95%,transparent 98%),#e0ecd1;
}
:host([data-design="cloud-cafe"]), .edition-card[data-style="cloud-cafe"] {
    --art:radial-gradient(circle at 79% 48%,#fcfdff 0 15px,transparent 16px),
        radial-gradient(circle at 85% 58%,#fcfdff 0 21px,transparent 22px),
        radial-gradient(circle at 89% 49%,#fcfdff 0 11px,transparent 12px),#dbeffc;
}
:host([data-design="comic"]), .edition-card[data-style="comic"] {
    --art:radial-gradient(circle,#1a242d25 0 1px,transparent 1.5px) top right/6px 6px,
        linear-gradient(106deg,#fff9ee 0 72%,#f2d4bd 72%);
}
.edition-card:is([data-style="tarot"],[data-style="island"],[data-style="cloud-cafe"],[data-style="comic"]) .edition-preview { background:var(--art); }
.edition-card[data-style="tarot"] .edition-preview { border:3px double #aa825b; border-radius:2px; }
.edition-card[data-style="island"] .edition-preview { border-radius:4px 17px; }
.edition-card[data-style="cloud-cafe"] .edition-preview { border-radius:14px; }
.edition-card[data-style="comic"] .edition-preview { border:2px solid #273238; border-radius:4px; }

:host(:is([data-design="tarot"],[data-design="island"],[data-design="cloud-cafe"],[data-design="comic"])) .panel-header {
    min-height:75px; background:var(--art); color:var(--text-main); border-bottom:2px solid var(--primary);
}
:host(:is([data-design="tarot"],[data-design="island"],[data-design="cloud-cafe"],[data-design="comic"])) :is(.title-mark,.panel-sync-btn,.close-btn,.float-ball) {
    background:var(--bg-main); border:1px solid var(--line); color:var(--accent);
}
:host(:is([data-design="tarot"],[data-design="island"],[data-design="cloud-cafe"],[data-design="comic"])) .panel-title-badge { color:var(--text-muted); }

:host([data-design="tarot"]) { font-family:"Cormorant Garamond","Noto Serif SC",SimSun,serif; --line:#b292666e; }
:host([data-design="tarot"]) .panel { border:4px double #ac845c; border-radius:6px; }
:host([data-design="tarot"]) :is(.title-mark,.float-ball) { border:3px double #cba06d; border-radius:4px; }
:host([data-design="tarot"]) .nav-tab { border-radius:35% 35% 3px 3px; }
:host([data-design="tarot"]) .nav-tab.active { background:#6b4a5c; color:#fff0cb; }
:host([data-design="tarot"]) :is(.skill-btn,.section-card,.result-card) { border:3px double #a486656b; border-radius:4px; }
:host([data-design="tarot"]) .result-header { text-align:center; letter-spacing:.08em; }

:host([data-design="island"]) { --line:#8b9d6a74; font-family:"Nunito","Microsoft YaHei",sans-serif; }
:host([data-design="island"]) .panel { border-radius:17px 17px 8px 8px; border-bottom:4px solid #c39f66; }
:host([data-design="island"]) .title-mark, :host([data-design="island"]) .float-ball { background:#72925a; color:#fff9dc; border-radius:55% 26% 50% 30%; }
:host([data-design="island"]) .nav-tabs { background:#f5edd2; }
:host([data-design="island"]) .nav-tab { border-radius:10px 10px 2px 2px; }
:host([data-design="island"]) .nav-tab.active { color:#29391f; background:#c5d69f; }
:host([data-design="island"]) .skill-btn { background:#fbf6e0; border-radius:4px 13px; }
:host([data-design="island"]) .section-label { border-bottom:2px dotted #769069; padding-bottom:3px; }
:host([data-design="island"]) .btn-primary { background:#557248; border-radius:12px; }

:host([data-design="cloud-cafe"]) { --line:#7ca8c453; font-family:"Quicksand","Microsoft YaHei",sans-serif; }
:host([data-design="cloud-cafe"]) .panel { border-radius:23px; border:2px solid #afcfe5; }
:host([data-design="cloud-cafe"]) :is(.title-mark,.float-ball) { border-radius:50% 46% 44% 48%; border:2px solid #abcbe3; }
:host([data-design="cloud-cafe"]) .nav-tabs { background:#f1f9fd; }
:host([data-design="cloud-cafe"]) .nav-tab { border-radius:20px; }
:host([data-design="cloud-cafe"]) .nav-tab.active { color:#285576; background:#cce8fa; }
:host([data-design="cloud-cafe"]) .skill-btn { border-radius:18px; }
:host([data-design="cloud-cafe"]) .skill-btn .val { color:#305b81; padding-inline:6px; background:#dfedfa; border-radius:22px; }
:host([data-design="cloud-cafe"]) .result-card { background:#fbfdff; border:2px dashed #a3c6df; border-radius:14px; }

:host([data-design="comic"]) { --line:#282a2d7d; font-family:"Nunito","Microsoft YaHei",sans-serif; }
:host([data-design="comic"]) .panel { border:2px solid #252b30; border-radius:7px; box-shadow:4px 4px 0 #1e2328; }
:host([data-design="comic"]) .panel-header { border-color:#252b30; }
:host([data-design="comic"]) :is(.title-mark,.float-ball) { border:2px solid #20272b; transform:rotate(-4deg); border-radius:5px; }
:host([data-design="comic"]) .title-name { font-family:"Barlow","Microsoft YaHei",sans-serif; font-weight:900; }
:host([data-design="comic"]) .nav-tabs { background:#fff9ef; border-color:#252b30; }
:host([data-design="comic"]) .nav-tab.active { color:#272729; background:#f5d4bc; box-shadow:2px 2px #272729; }
:host([data-design="comic"]) :is(.skill-btn,.section-card,.result-card) { border:1px solid #30383c; border-radius:5px; }
:host([data-design="comic"]) .result-card { border-radius:11px 11px 11px 2px; box-shadow:3px 3px #282c2e; }
:host([data-design="comic"]) .btn-primary { background:#2f3337; color:#fff8ec; box-shadow:2px 2px #d39572; }

/* Caramel pudding and a single mascot sticker. */
:host([data-design="pudding"]), .edition-card[data-style="pudding"] {
    --art:repeating-linear-gradient(90deg,#d4994a20 0 1px,transparent 1px 12px),
        linear-gradient(90deg,#fae7ac 0 76%,#f3d280 76%);
}
.edition-card[data-style="pudding"] .edition-preview {
    background:var(--art); border-radius:13px 13px 5px 5px;
}
.edition-card[data-style="pudding"] .edition-preview::after {
    right:8%; bottom:5px; width:48px; height:37px;
    background:var(--pudding-sticker) center/contain no-repeat;
}
:host([data-design="pudding"]) { --line:#ae783f68; font-family:"Nunito","Microsoft YaHei",sans-serif; }
:host([data-design="pudding"]) .panel { border-radius:15px 15px 7px 7px; border:2px solid #a86b37; }
:host([data-design="pudding"]) .panel-header { min-height:77px; background:var(--art); color:#593522; border-bottom:4px solid #a86938; }
:host([data-design="pudding"]) :is(.title-mark,.float-ball) {
    background:var(--pudding-sticker) center/87% auto no-repeat,#fff1b8; border:1px solid #b68245;
    border-radius:10px 10px 6px 6px; color:#603521;
}
:host([data-design="pudding"]) :is(.title-mark,.float-ball) .dice-mark { visibility:hidden; }
:host([data-design="pudding"]) .panel-title-badge { color:#80583a; }
:host([data-design="pudding"]) :is(.panel-sync-btn,.close-btn) { background:#fff5d4; color:#573620; border:1px solid #ad7441; }
:host([data-design="pudding"]) .nav-tabs { background:#fcefc8; }
:host([data-design="pudding"]) .nav-tab { border-radius:7px 7px 3px 3px; }
:host([data-design="pudding"]) .nav-tab.active { background:#99582c; color:#fff5d6; border-color:#99582c; }
:host([data-design="pudding"]) :is(.skill-btn,.section-card,.result-card) { border-radius:8px 8px 3px 3px; }
:host([data-design="pudding"]) .result-card { border-top:4px solid #b5773f; }
:host([data-design="pudding"]) .btn-primary { background:#8b4b26; color:#fff6d8; }

:host { --pudding-sticker:url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAABgCAYAAADy1PuhAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACe8SURBVHhe7X0HeFzFtb8DSQh5NFftrtywJa1MTQiER0jCC4ReDHJVs7ENhO6EZoqNbGmbmksCAUIggS+QPybh8QdCfQ+HlwQIMWB4CgFRjIVlaauKi8reM/O+M/fOvXPPnV3ZlISy5/vOt/dOnzO/e+ZM3VGjClSgAhWoQAUqUIEKVKACFahABfpUU23QX7WgPHBfdanvycoS3x3zS/wn0zAFKpCHFk458KDqMt+TSw6ZyBfNKOYLywN80YwAP788wCtLfWto+AIVyEVVpb6nFx9SzKvK/KyqzA/IlaXily8qD/CqkqKzaJwCFUhQZUngEtQ6lWV+Vm1xZZkf5pci+wC1UFVBCxVIR4uDY/evKvN31wYRJEL72ACqLPWz+aU+ht1ZZUlRA41boAKNqiwpWmTZOQI8JvsEiPAZAVRb5uc1ZUUn0rgFKtCoyhLfhgW29kEQSTbtIARPZYn/jYu+NeorNG6BPmc0e+LEfWsOmVhSPSNwUm0wsLiqzFdXVRb4WWWp777qMv+jNUH/MwuCxc9Ulfmeqir1/WdVqf/BylLfMGoatH+kBhLdlwkgtqA8wKpKfHNoXgX6HFB1+WR/bZl/ZnUwEKsu8z1dVebbUlXmH14wo5gvOmQiX4y/hM9HLkfGIXoxry7zS9tHaByVa4J+HJXFq4ITDq8bNWovmn+BPoNUWx4oqwkGrqkN+v+rNhjoQ1Dg3A0Co7Y8wKuDAV4TFL+suiwA1UGLy/ysBlm4m4ayeLee5fDd0jxQFQyYICrzGzVl/uGaYOCNmjLfL2qDxXNqphVNoOUq0KeYTjhh1JfPDxbPWVAeeKK2zD+0xNImC8oDvKY8IEAhuTroZyZ4HMAg19phLPAEHT/5LOJZaTjufowrJhZRoyHXlPnTNWW+h2rLfLW15YGxtLwF+pTQaSUl+9QGAxfXBgN/l10QNmZNUHQvCigsLrOAI54lUAKsthy52AUKO5wVVk3H1lDkXYISje5F5cWCq8v88doy/+215YHjaPkL9C+k6qBv9oLywN9l96Q2sAkcrwbJy0RTiTgCFBaAlO4Nuy4BGAVscmjvzt/UTqiVUEPVBgNPLSj1n0frUqB/IlWXjDmgusx/t9A4h5jAEQ1Wbtoy4t0DBjdjeNnIUkvRXwGMIAJFtY/cmkbVPKpWUtNwwOsXGhLBtCDof2FBWfHptG4F+oRp3pSiqTVl/tdR66AhjN2OyTaIrO5IBYmXJcBEGCs8DWM1uugKiZsLHNKespn4u0FkuouRngmkP+AIjtazQJ8AVZcUT6wu9b+HX7H9pSsAkoCwtZAEi6tLcYBgg0f9VfzMX9RQGlvKAwqvXaRnCTpzCsA0uH0DNWVFy2h9C/Qx0pxRo/auLPM/h12WAx4JIAcAoiFJo1FwyEaU7jgRuEDVYiYAQQc8M2/xLkDqZQVYLq2G4LJsJCcN8Vwb9PMlh6A2CjxcNXnyaFr3An0MVD2juAa7rZG/cJO9XVSxB0Ty3QSQyRYYbfBQzSOMZ2c4b4LIBoTZfUmQmfaT9Sy0k88NHqGFJLj8DLVRbdD/vwsPGe+j9S/QR6TqoP9RnDm2G40Chr4TO8jWMjrwEBDZYLK7MCddOYfkzt/RJk435jWuqfaR3aN4t/xxv1FN0PfqnGnTDqQyKNBHoKqg/5WFaPu4GlOCxW0D4bvZJeGvCSR8tzWMrV3MdSzhp4JIAaD9TDSSCSTVYLb8JEAssFRbw32poeRUgApiG4SWAY7dWVWZ/x4qgwJ9BKoq9a9fNAM1kNNgDmAkaNR3txaSADJ/nbAu0Ch2jwM8RRt5RmoOUEwgW+7STeluHe3jBqMsn52eBU6cQa+e4f8elUOBPiRd+u3pM2tKne5BGKhS6yjAMBvD/LqlYaxoFEC3hTOcsCKcAxiw2HSTaQdNDWUBxDawVYA4AFDAY5XVCesAyCmjBJOTFtpZwh4q999N5VCgPaSBeMN0iK9ayXY1td11zclw5pgDLBBJ8DgaRdUUAiguTWMCxtFCttZxdScSOKq/BJUIW+4eoakaxPo1JzMVAJnpq2Bz8nPYsbWw28NZ6+qg/0UqjwLtJg2nIsdmU6H7INmwkw81c76jmUNvM9xx1Uls5vgD2bypE+wuRjac1DCCZ0hN4wDI7q6km9KA1N0GkK2Zik3Q2BpDAZWSjtkF0dGZ1E4OUGw203eerTRmFY+FSNWxw2yg9cFdW+u+Q+VToBw0tDX0DegJ3cdSIc4HmzhPhrjRFQKjK8RYppGxXS3smV9WsyVHTmYzxx/Eqqb7zAYOInhMAElgIYhUm8f1TIDjclNYdFsqgPKwo22kplH8LI0kgSLL6QKhfC8PsLPGHQTP/XoB5/wWztJhDpnIA0PddUdQeRXIou3v3lAE6YZ1kAoNC42TaOBGVz0zuhtczBIhxoZWs+Rby9ndy06BRYdPgvOKRsO8yeNxXzJubrcBgRpIsqtLs8O4wSXciWay2dE8XraNawdAOpaAknl6AGQZ22eMOYC1LvkuQG8TQCLMeCLM+VArh3RkCJKhMG+r24/K7wtNRjp6AWRCXXy4xdI49cwBT8gDInRjvY2MDa6G5Bs3wcOtFbDstMOgcup4dt6Eg5gNphnFuOZkA8ilbYjtRLWQh1UA0We5DUQ3ynKxo4HsNNCmMu0q7LbYef4x7LalJ8FwMgosE7PqH2KogXkqzPlwK4eeSDtLRmdSOX7haPC9+iBkwk/yoRbOe6Lc2LZKAY4Ej54hjr9hxnoagQ22MkiG2ZvPXsF+GzqHrTj7SLbo0Ils7qRxMMs/RgCqusRn2TYa0LhARRrb6ubs0RfRHK5nFVRKXBWcIn3lvXJaEYIGZhWPY9effjh76aELGNvZwlg6IkBD6210NTC+vYnzXc08mw7f1dv2kzFUrl8IMhINF0JPpJcPtnDobuBeLUMBFFZ+wyaA4tItxFgizNj2ZsaG1wJLx1jXa8vYX+4/n91z42msvuKb7JJjprHq6T5WERgL5/nGwOzisWz+lAnCDbUVNqbs4pRuTNhWdG1MAkJdHnGDjwIT0zNtoPnTimDOxHGswjeGzZ08nl127HS27uLvsVce/RGwTJSxXc3Wx0Hrr7Loyjk3VnPIRNuHOxu+S+X7uSW+se7r2UToN8LOyUS50R0C9evSC84EjZ69YQSYemPC4GaDLYz1RFnfO3Ws/bkfsz/eswB+W38WrLnwe3DjmUfCpf8+XXRz86eOBxz5zPKNYRX+MawiMAYqisfC7IljYe6U8TB36niYf/AEVjWtyOTpRUKr4S9qEQQG+s+bMh41H5tTPJbNCoxFoACmh6BBI3/p98uhsfY4+F10Jtv0h4tZ/3srGNvVxNjOJsaSan0csLhlonxgqI1wdNoTg+F46Foq688dDW2t/yZkIq/ybCtn8ZCldTSCoaBBTSO0jfJONJJX8BbHwwwSEYb2hNBQA60Muzy2qxVYKgb979axzo3XQtuTl8Cff1MLj66tYPfffAbcdsUPoGXhcVBfcRQsO/VQuPoH5XDld0vhkm9Pg4uPPhguOWYaXHLMwfjM0O2y75TAT04IwrUnz4Cbz/0GNNUey35++Qns/9WfCU/dNpe98vAF7IOXrmYDHasY295kAhtBk4pYGgfLajGtg5YtOSGIUlHTyE6F70/+49r9qdw/F2R0rZwHPeF+PtCCWoeB0v04AnGDxwzjBg6o7y4wUZbpagBopc2SEcbSUdMg39ECbKAFRMMOYOO2AutvAZZpBIhHYKgzBLs66mH7eyuh750V0Pf2CuhrXw697ctZ/7srYOf7K2Fwaz0YXQ3A0mHG+qOM7WxkbABB22yCBfNBwFAwuMqmulHQWO4uP1Nu0B3iPLuaG+nI60MddYdR+X+mabi74Wa+q8k0lLHCLg2iY7XRFTcdawGUK45Mm/gpABMARaDGUTNEAOJRYKjBklHG0jFhX7kYNVumERAYApBJ08AXjB+KtktWtI0KbvtXE17EUcqqC4PaaFcLdmm92c7QZ3/fNd9Q9+VsouEe7LJ4MsxNG0f94jQCou72SEQTXjQQAYcrnAIS693RakoYV8OQxnSVjeSvgM406vegC1LzkkzzzFs3DWPeONzvbeS8r5EPxxuuo23ymSHeWTfOSIf/G0cKpr1jCcElOI0AXG6aMB6mQh7B3wME6U/ToeFyMY1LOY+7B0Q0DE1fF468WzLkqYjo0iAVuZNvvOizdWZ/cNvyGdATfRMnvWytI79+3RfuAY5OeNTvI4RzgYjGo++E7fqMxCOEE92kWu48ebrCKKz7EGW3aM6VcdT+Rjr84sD7Nx1M2+lTSdnOVadCTzjFdzZzwDUsWwDWr0doip9HcPncHc66ujkZ3hzm2uxKT82TNoKmbOr0gsxLN+Wg+nnypXlr3j2A0JVTx+487FGdVRYx19YT7cx2R39I2+tTRUNdDUsgE2XY/zr2jiqIXMLQaSFNGI+/FBINr4bTNaYunHzX5KubEc7LMj/3qJLmq45EXdrIo6WVcHYejpubpbviL2avGznriYKRCC+l7fapoGyiISKWJNIRCzz066NMh+TEXwgvQvzV8BZj47oARPPRMQ1H49J3XVganobTgVYBo1bbELa7fJr2nrHUSNg2aBdlE+F7WfsV+9A2/JcQFgQnsNDewel1BzwURFRgGndFqFnpp7VXdGnRd+qni0P9adhcbjStHOmqsiDdrHs0aD17NA51y5GPylSTExDigIYbazhkYi8OdtaV0/b8pxLfXOczUqHnuNGqrGepwlMrpApLU/GcTBvKK0jv0FwXnzYEDU/9crEZ1qM9PfaOjmlaMj3Lz25si+MRkz3h1Xj52J2H6P7kUH+wFUGUyXaFzqbt+k+hoQ/qjjDS4c3YbRnb1K0XFtsC3YOvaERbQ5cGFax8NvP3jnQk0+5Rxqf5qDxSWZx887Oaj+IuAKSUSwsgmt/uMAJe5mH+QncY0FblO5r4cHeojrbvJ0rZ7lUns55oGjP3fnm0olQoH1YING0dq2GUZ5EnlkHXGGr4XPnQcsgw1C3XR0DToe86oJvgwRnxkcuyhyx7BTSuk2FzvigTvb9zY93XaVt/7DS0beVC6IkYrpGWzbqKWu/ia/owAqCCdbO++6JaT4JH1xiuZ6DpyzTFVIF2tOcO5y639azGc3VTmjpKrWOxAJA2zodgah8JttbRxNaQ8AusI1RM2/xjI6Nr1fV8Z5O5DUP7pSErlbQntSjniUPc9EsVDrsXZb3+pvaTwDGfPQuynvg0LZ2/t+zuRVKah8Vaecg05LMEEPXXcT4/ynnCojZCcyQd3sy21B9K2/4jEyRWRs0tp7impSmAa+Sl0UzyK7JVsoyjS4PERVZHMS7bgJaDNsyH4ZHSo3mqIy5NHBeI94TVODJdTd4uziE/NW6unkAsxjbhpGNiuGPVMRQDH5qge1UTz7a417Ro5vZwVZ3/UASqBZC3Aq50PH4yb12jyLA64ev8c73r3NV03GHFarusMxmqu5mWR8M67TSSFlLsGduNys4uk65XkPXAX6xDPcNeBnpimY8FRNC5chVqHlxXEQJS1lq0LARpjsqynop4C+6qnJoGTdcTXiNcl62g5qOmT/1pWWh4KnBij+QsK82D5iefCbC0a2S5wEfz9LK5zOOk7Y5L07DqInY6NuFRouRgZ/jDzxUNdTYswfkCllC2Yngy1THVRGqcXIavju2KO9teFVZtDvcUP01bEZyncdxl07PiP2LZR0qPhqVMjV3i7yk/zZ8ytgGNky+u5Y4gGmjmkI6+3bc1sue3zOJGbeiJAk+jwSy7FpKJh2nByNcp18VUDaYdGahp0bzMdwSMue8Zd/s1i51+njTydimU84Vz0lTBbxrj7nLpWDXaxSazeIixPjwk2WqVPUri0/wVllrW1rbe/HKzmhb18zJ2zzg6M7ob/kDxkZdS7XUHGInQZv08Tz6mhdPYMlIItkCULjEnmNws9jjvbGHbXl0Gf7n/fHjpwcVs55YGxnY0K0NmGg/z0o3A8rES15NePnfKTpoIFtwT/f4L18Af710Amx69CIx4jLH+Js06mYZd4Mmfvzz6RN0dpm1DWOysbGCcreHD2xquoTjJSdlt9XeLySVd44t+lWokbxiT6aq0O4y97WDbKk0XJeO544uvt7+Z/a6xglWW+MQZcjxTdflxpey1Jy4Ve5v1QpNCV4149XfkBslVphFZzv4mIyybirFfXnsKm3dwEcy0Tmtc/cNDYPNfrwYTRDJdp0wS9PZ+KmRx+LIBsHv37LHW5O1pFxouZ90bGE7bQCY2MLi1Pkix4iGWCn2b9zeaC6OejGQm1H1PWSlsVz0YHTcQANGGchhV/gsPLIZzxh/EKqcX2Qf7zguMhcVHTobUmysADxvq88z19dJ3b75ed5r+yIzHjB5qOo+dcdD+rKrUZ58ZO2v8QXDVSTNgV2eDcrRHBTXtuiLM6FzJjK3L8VlTV8lqGvKdhlHDqnHc/njqw+haNXJXZmxreFacetRqjt1hWug8HI8yY+tNYHxwA35JXn/BTqNhn4waBs9VnesbbYNHHCsuD6Ab/NcvqoDtasHTEZq0SGPkEJo4f4+H/Pqxa4kx1ocb6KPOUDevXBw7R/6KNFMRyHZH4KoflLM5k8fjQUSonVEsTrpi+fEM2uuPXSw+EJGO2o1J2cgRGjJq7c1XM0hEcwBIV0/in29AowLWrAfHPUXDiXDuS6+Gt4VPwEBiZV3bAMj0K9SEy1UoGj8RZcZ7SwE6V+QBkBNPdF+9jbCy4ig8BKhcnWIC6JwJo+Gh5nOBDTSDt1xKg0jhuVbVre4RjxWnohB/fRm889yV8NZ/XwbvP38V639nOYijOT0xjV3nMDaI2cgWiKx3lo7CYEcIrvxOKcyfNsG6yEreDOvHw4zw4gOLxZEiT3kJmOzZ97cvFceI9LJ2A8ArB+VZ114eN2umurv+EYobm7LxenFi1OhWV9dJwrZmsniPNBUFXQMY7RcB4DA9Z0XdQkAB37fiDHbWmAOsW+nNM+xVpX44xz8G2p6+jLHtjaRMedK23KxRHfz5/kVww+mHw4JDJ0J1qQ+qS3zipvofHT0VfvHjH0K6XXaRNE2pcUiDyCNCaPjvWAMtC4+Hc8YfiFfRmOCZEQC8ogYvldr26jIxssxdTuUZP772S8DouB6MhBqHxFXBR+ps+9Eya1jIJxXGw4vDLN40nWJnFOttHZPtqu/h6bB1dkstiJpYPgDlL4QrDRTAluvAeOtHAMlGAiBNZUVFza6l550VbOl/BOGssQfA7Elj0RiF00fvD3dfdyqw/kar26DA1qXvlIntaGR/Xb8IzppwEMyaOI4J8IgrfcVVvFBT4mdnjjkQlp/zDRhKRIElpe1h5SEbwdUQ0s1cemF9Tazjb9exxUdMYmePPZDNnTwOzguMYWePO4g9snY2mN0XlSllmSZq7x+DAFFS1tlkz16lnKyGGyG81T44uNIeF8om6s8QU9h0Y5iH1UxyDNMpe7QLfkExZrx5ETPe/bH5rPrRRnC5m3Mofe/eDPfeeCpce/phUD/rKHjqjnmMZSLWfBAFOK2DVXblnQ02sfuWn87OHnsAXrciLrqUlySI61vKi6G6FK+eK2bptmUCyO50zF+3TSEbWyn7jma27bUb4M6lJ8I1px4C0cpj2AsPLGKsL8ogIdPRA0gOy0XXiB/g1uVg/G+VGInJfDz5a+rqsNpO1E8tg9OG4mRxouFJip9R2XholTiGM1JmrrkaJax2gZXGV55xE1pbDTM6V1jrWpafC2xKBezGsBrCusmCpSPAeqMgLijABnB9vfqGsN2UuuAQ+q0NS9ncKePZ/KkT2IIZzn2I1q0bcProA2DtRd9j0NeUQ8upz2rjKOXHuaC+ZmHoi9Os/Y3i2DPOt+jLKk/LWmlaMjD3CYXAeH0+CE2eiJlloh8rlaf6QXl6mTyykwDKxHA99APW0bqvC0CQaHgYR1/uwqsZqEz9CWu7NSVuopEZm68Co63W6rpkmjnSt8MoIJKjm4T8MnM1gIZzdBGoHf72+wvZkkOLxagIR0kIIrRR8EqYdRd8D3Z0NgDg3T0iDk2HpqnUxS6zWQ9hWCdwv4+7vnZXRIFgp4FsbvWARAyMNxaB8Y9Fjh3k+sA1rPvQ7bxkfWi9HBbLWt3h7GAiUuYGULz+BRyByYhOo8jIORqXggM5L4DCLIv9d1sNGO0/AmELudKiv6rm8QLIzUp5tf4mayfeunCaICzmarreuJ6tXvQdmDtlHMybXgQXHX0wvLh+EdpXwHpi1hQBFbBONjqmdSLuHhkobNfdGokhaNAOeqUCjM46tyYfiXUA1YGHyFEM53tjnGWi33cByIg3vIwTiF4UKonltCd0hZEFcAQj1G6iiRkfLAfjlXPB6FgGZqV1QFVY+ersd/GryU+mYatzd9nERQkZOdFoTg3Q+Iytg+fvXyjmleZMHgc3VxwFbKgV8OIEL3jMPPCqGJaJmdMHmjRVYLhmlEk6Xrb8ZX1UAIkJxRVgvDKLGe9cAUKzy7B2urS8uThHOA+AwpzvaOHZdPRMN4ASoZekBsIJO8D+lQ7ZkXOBSFWNroaTFUYARJmRbAHjH0vA2DQHAIfxqhAVFe9hW+BUuLI8SjryWa18V4N5lUsyxnrfWgGstxkvsNROwuH9QY+tnS0mK+dMHQ+41CDcEUBqnlZ5WG8LDHeGof+dm3E5AnSgHLE+rncSnoJN+Tggjt3Y+WBsmgti8jcht8DKclrba3K1Wz7W1EMAqK+JZ7uiJ7oBFA8/jMv3zhyQclehCqQcBTHPcamsVNycB8EvBMTI4eVzxfBdqGCXYFQQuLWXFzwkrJovdcPRSSrCtnesYpGqY6E26IffxWaKLkl8KFYYrB8Oz9n2FlY/+2iYNWkcXhiOE3/s7T8uxdthnRluq26srwm2bboRrjrxEFhw6CT4030LgW1vcgOTlt3+oGRZNSBx1UcJJ58tLQTJJjDeXQrGyzPB2HwVwyG9Oy3ZdjRdwjZYlPA2UJ0wPBnhRjycZYnGUheAIBmuFwfxVeB4OFeB1IoTP6syeNeOANAbS0wA4fKFy/6h6eUDjZqfTugkf9QeO5vZa49dys4adyDMmjwO5pf6oO/tlcAGVguNwcQWiyZgbC38Yd0cnAsy70WcUSyuuFsx85swEI+AuIMxad4qxvAmVXYr/Obms+DUA/eDc4oOgpvP/Raw/lZMk2g3pU4qe+qpqYPO3ZZrFEQ39tocMNqqRJ7WCM1i+tHTtGhb0vZW8wyZx9YToXd5W91XXQBiyeiJYhfabl14mctdVyBLMKhttixj2VcqhAGN55K8cWVBqVCJgLVdnSYdJT2c4d228Tqx7DG/pAhmTxoH6y46AVLvrECNwbDR42/cAPfcdBrMnToBcGYblxxQC9XOmCjC33D6kbDpqUshmwgDzipDJgYbH74Qlhw5BeZP98E5RaPh9itPBLw+z3X3o4dJ2e260nLTeG4/ewSHF2H9YzEYL58NxjtXmFrJFT4XgHK0YZ58+bB5NNoFHqSOjtZ9jXjofd6P43wrYUSuyw6yEnK5ezOhag9tH/GltNUy45VzwHj3SlMbueKpAKHg0Ak7l8onaVnpmetczezWS78vJgsXzAhAxcSx7OJvTWXRqmPZqtlHw+IjJotZbVwiwcs1rzi+jDWf/104zz9aDOcRTAikZaceBrHa4+HGM48A3JYxDy/YnF4Es6dMgLf/50pg/ThSo2XKUT76sdh1orJV5S21jwUkXFDdci2DVyuELQTbVoFws/xt9pRD07aq3EgZcPSKN6BlEyH9nwUb8cg1uHnI3NNsdWUeQ5pWhhbIKYS5xhUB3tPEjbcvY6Lrem0eiJVkl5qlAiQAkO62sNU4tAzU34kjbmt9r47hpZln4oxzSRGrLi2CCgTG5HFQVeITQMCu6NJ/L4G3//ITvJQTbl96It60CnjvNNpEeGMrzhPNPXgCrsXBLFxO8Y2BJ26dC2yXbiFX0RYepvVGNypfXTck5aHMHYkPtAKMNy8AnkFbRQWQTl60XSXQaJubLOYJuxpe4px/iWJHEM4uGt2hdlzScF34rQURZcXPAQHw/hZufLA8kX11FjNemQm4giwmwOw4lkA8AFEE5WGadz52f9U449y/ZRW7a9nJbMkRk9i5/jGAV/qehzxxLFx49MHwqxtOgb73bgZxSWYqAmznanhh/SK4/ozDcA8SzAqMgdlWnFlTxotb8l/6zwtxLcsCj0ZOWg0g/Wi9KeeSuYxvLa6iEf3qHMZen8uNLcu24lV3hpjh1sRB9vyVhJqf6ib2KZnHoDvzbOdAGu5edRz0REwEezKgGeViUxjYX0I88vLgO8tLjU0Vm3h7JaZpz/04pzZU8OwugGhYUj5tF2JOT+BkIN6cmvz7MvbXBxfD07fNg6fvmAevPnoh9L19k9AieNMqdNWbe5DQ5tnZzCDZwN770+Xwp3tr4PFbZsGzd82HN5+9HO/cEROQpuG8p7JSAJQXRCo76cpLQZFxoMLfu4Abr8/dzLZcGzCSsUexDbzxrTQ87av4K4DH2WfO1vFsZ8NKihctGVvrzhcnUPFWVSsT87bRHJmRTFkiYl4hkopuHEysFcM949WK83nPMi4WAdU07EkxAgiPQIlw7fD5hE7LKSf5zPzN9TS83ldexYvAoRObar1wpBYzATaA3CKG7GINziMfnaxoWRW/3QFRPrvTGn3xHXXcaKu6DGXOuu6dYCTCz3BYw1GDOPnT8uVKN4wjTs75T3k2HvklxUleMjobqqE3NoDXoxnakZkrI/tZ/I/DsADP/bzTPKyPfWbH86J7fAOvvnMJwiU4FUASJPLdeXbbE3kEnpfVGWNaN1o/NwvbDp9d8Wk4TXpWeGcpRSMDnSw8abo1hHQ35/FCr7Szx/fBG3KF7NvWfxWS0TV4PEtcAWxf8E6Z5hUSt+DzwdUcko0Rio/doqHO0FFGT/RPuB8WC4f/FmMWwMlErI0ko5zvbOGiy8pE3zaS0Ro1Hb5+/d74O7gtdLq4ag3/kUcVhPbLyyPIfPbECEIZibXrZJRp/uqQ2uZ8ZZDuGgDZWpWmR+O7GTd7MXG1b/h4lHVbW91XeV3dXrINsvFwBett3IQfNwLJbEtFMZjGOBe3u6I/tmVP9PVs8mO4P8hIR6uMTOwZIxXZjoaUANTwavMXL9NMRXZCOvKckYle9u7GZXn/rjq7rX6NOGtkd42aBlGFmkuQujgfETxeVvOmjUbD7g7LuS8zvh6sHwJAeAjQWIM2Sj3KmPO6vTgf9SXJUvabN9R9bSgRWwKZxg2Qiuww2xLBgu3ZKvY8Qyq0AzKxZ1kmtrBtPZks/Ki0K90wKZuKnMIS4QuNROQq/MedbDpyGs/EJqvh1EJT4nz9V414+Dlz79FIk23q70hsGuXe49Smn9dtd1nmrwKHgkkHLFJu87wa6fo04WyQ5QKRk5d5Lr+eoY1jdId+L+RbZ4KHyp0S27luYjYdOWO4K3T5cDxyjZGMXsRT0R8OdDX8664DHqng0r//zbpxkI78nQ+JEYJ23sQRFnWjTBpVC6DdZXXyVLrpAETiUHcBEAoApZyi26bpyO6c+tH03c9CmycanuW87muqjHPRSP6fGerfvGYGZGLtwkjXzXbb7zo3jfA97mpYGs9qWE8jWuFyAsgJ6x45qkCh9oyathLXla/FHvDkZvsS8WT4yfYX6w6g8v1ck/wK2Pur/UYquhEv6RRXx3gmLPOBgDL1U9+p3wgstJDGXbJl+Luvn0M/OiWhAUoeYJnA07m708CTogiebCL8K75+jhig8FGfE82yp9S16ecTssnQ3WjAmfNOuYCSyz0PW1/6bl2CoDaSqxvTg0FspfCMmgjbYMrVrWnYBSC1zmY83NTOeht3GYnIlZYIv5jAQVL746F4bBFeO2v/sw8KzqPScwGIgMvSELmHx7IRdweUukbXaRqatm5qQsckfU99zfLhJi4xv5aJPr+rs8X+i8u6ulH2UP0LSxJIA1uapkMq+guWiZnTBKmwe0HQJWQJDtIgFDQUSLYf/cJzMQWG6qa+0+5MutP0crBSNnuiEoHT38i5sZZDpnGzkW68QM6p4TwPleMXlsz5ClMwSMPxpuOhN/ognn6w/z7BBpIbGHJLg6vRbM2g0UR212OF13aZ6nsOEKjlkMBR03XFp8CibIHGio+7/sTE7ABeBt74lpFpvrL39ehoU1b8S2j3fG5GUx8ncT5n7xeVEcVwsvFoI93yoJGO9OOUuphaT4ktleYORxVAWk0lQUOuy3U1NAWP5ebReCOwHUaj2Tx5qvGsRVB1Nj8dG4BU43PD6Z9eva39rvFSHo8/fsU+6y0NVCBCzszp+r053/DljRvvsP8kbVe6ZdJw5tabINXyPCQjg3wQp+NbOe+JcbFHlzagNIClxrKOFnsBpAOPzl19p34qcAl4rPwdY9sMj+9Cy6Bdg/UYWsMhGRuEVPQvkFndmk3defKGDdxcyxrFv2TOLNfttbuThF94QjXd3r5uH1yAlW7vbtx4YPeWx6YNJn9abmQaq6Fn7WNGqqUbEvjl4qJfi9ivglfy4RyJxU4DUu3kAoSqMYj2cECjLEO4/XEbB3ZBuFXE2dJhjdRwZwL+qzLaddubOc+u5Xx4HS5QMkjF2iG1+nHo+XmIpX92ONbz+ec79u16//8f3Nn5iL0QrS5NqHIqUB5yBGfxxju+0ta23jYc0Z/1PTN2IHn7SZC+JQTJxl9DPPQ/kIh0iS0I1q4AnO0WUwSCcYtKo9mgGCYREReI4lEVBJc4Xhw3z4o5i8YOwBxghrkABqaRRnBEhZ3G+2LCbhFrhLuazS6ptxHDDkAq1g2J2N8g3bjOSLWcn83cffZg/yPl6u6+jo4H9kXevPlXX9uwoe7LZt1RDgXwfGgyBegIGUHU1XXvv42yBMo53yvO4/vZ4Qd+O9VI31llJFdXG4nGCyDZuMZIrnnBSDZvgkTkNSMe2WIkYjvwPBXEI2Y3iF0Jggs1Ga5EIyMQBqxnBMMO/GMS889scYuu2KYbj2QhEU5DItxlJJsSkGx+AxKxhyAZuwuS6+6B9G0r8UKmgd7otKHtDx6xK/3cJFnOTGbjgTsST/jlqAo1blvb+v3kYELWO+f20QJ9OLKEuhfnG7/CN278CtpLJt9hPXOPkck53y8eb9uPsSfHsJ2/n8h67j2YZe48Ipu6/RSW+dk52WTzf2ST0RONRMs8ll53gZFonsuTjecaqdZFRmrtUiPRUskSodNZqrmC9dy6iKVvOWM49dNv855bvjGc/PW3WO9vp7MdT/h7e18fzTkXthtteCwba398H9bx/L6885Gv4zN+DKLMQtug7Yf1klq3AJ5PlBA82AgodPHO1+/NcCOV9UVjl8dSjx+Aq/92nN7HRjP25/3lO2Md+3LOxSKkHYY0GmPs39R3rmg78b5jgy+ZdNLk/RvGYb72++ZffY3zDXYerOOBfeNx1DTmXh0BnI0IflkP2XUXAPSJEgq3TtkwpQreeZdftNUdbEANJb505V1oLdld7OX1Ry2H7jJ9EV55R38ljunn5Knm7w7jcnNV7jNE/weXm5BGXDDzNAAAAABJRU5ErkJggg=="); }`;
    }
    updateThemeStyle();


    const diceIcon = `<svg class="dice-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z M12 2 7 15l14 2 M12 2l5 13L3 17 M7 15h10l-5 7Z"/></svg>`;
    const ballEl = targetDoc.createElement('button');
    ballEl.type = 'button';
    ballEl.className = 'float-ball';
    ballEl.title = '点击打开骰盅，按住拖动';
    ballEl.setAttribute('aria-label', '显隐调查员骰盅');
    ballEl.innerHTML = diceIcon;
    shadow.appendChild(ballEl);

    const panelEl = targetDoc.createElement('section');
    panelEl.className = 'panel hidden';
    panelEl.classList.toggle('dark', themeIsDark(state.currentTheme));
    panelEl.setAttribute('aria-label', '调查员骰盅');
    panelEl.innerHTML = `
        <header class="panel-header" id="drag-header" title="可拖动面板">
            <div class="panel-title">
                <span class="title-mark">${diceIcon}</span>
                <div><div class="title-name">调查员骰盅</div><div class="panel-title-badge">CALL OF CTHULHU · 6E</div></div>
            </div>
            <div class="panel-tools">
                <button type="button" class="panel-sync-btn" id="btn-sync-roles" title="读取最新楼层的角色变量">同步角色</button>
                <button type="button" class="close-btn" id="btn-close-panel" title="收起面板" aria-label="收起面板">×</button>
            </div>
        </header>
        <p id="panel-sync-status" class="panel-sync-status" aria-live="polite" hidden></p>
        <nav class="nav-tabs" aria-label="骰盅功能">
            ${[['roll', '投骰'], ['opposed', '对抗'], ['combat', '战斗轮'], ['san', '理智'], ['mvu', 'MVU'], ['chars', '角色'], ['settings', '设置']]
                .map(([tab, label]) => `<button type="button" class="nav-tab" data-tab="${tab}">${label}</button>`).join('')}
        </nav>
        <div class="panel-body" id="tab-content"></div>
    `;
    shadow.appendChild(panelEl);

    const listeners = new targetWin.AbortController();
    const positionKeys = new Map([[ballEl, 'coc_dice_ball_pos'], [panelEl, 'coc_dice_panel_pos']]);
    const positions = new Map();
    for (const [element, key] of positionKeys) {
        const saved = readStoredJson(key);
        if (Number.isFinite(saved?.left) && Number.isFinite(saved?.top)) positions.set(element, saved);
    }

    function place(element, position) {
        if (!element.offsetWidth) return;
        // 面板可停在边缘，至少留出一段标题栏供继续拖动。
        const isPanel = element === panelEl;
        const grip = Math.min(104, element.offsetWidth);
        const minLeft = isPanel ? grip - element.offsetWidth : 0;
        const maxLeft = targetWin.innerWidth - (isPanel ? grip : element.offsetWidth);
        const visibleHeight = isPanel ? shadow.getElementById('drag-header').offsetHeight : element.offsetHeight;
        const left = Math.max(minLeft, Math.min(position.left, maxLeft));
        const top = Math.max(0, Math.min(position.top, targetWin.innerHeight - visibleHeight));
        element.style.left = `${left}px`;
        element.style.top = `${top}px`;
    }

    function placeWidgets() {
        place(ballEl, positions.get(ballEl) ?? {
            left: targetWin.innerWidth - ballEl.offsetWidth - 14, top: targetWin.innerHeight * .6
        });
        const savedPanel = positions.get(panelEl);
        const viewportHeight = targetWin.innerHeight;
        const launcherBounds = targetDoc.getElementById('st-coc6-composer-launcher')?.getBoundingClientRect();
        const bottom = !savedPanel && launcherBounds?.height > 0 && launcherBounds.top > viewportHeight * .45
            ? Math.min(launcherBounds.top - 8, viewportHeight - 8) : viewportHeight - 8;
        if (bottom < viewportHeight - 8) {
            panelEl.style.setProperty('--coc6-composer-limit', String(Math.floor(bottom - 8)) + 'px');
        } else {
            panelEl.style.removeProperty('--coc6-composer-limit');
        }
        place(panelEl, savedPanel ?? {
            left: Math.max(8, targetWin.innerWidth - panelEl.offsetWidth - 18),
            top: Math.max(8, Math.min(viewportHeight * .14, bottom - panelEl.offsetHeight))
        });
    }

    function updateBallVisibility() {
        ballEl.classList.toggle('force-hide', !state.showBall);
        placeWidgets();
    }

    function enableDrag(element, handle, onClick) {
        let gesture = null;
        let suppressClick = false;

        function move(event) {
            if (event.pointerId !== gesture?.id) return;
            const dx = event.clientX - gesture.x;
            const dy = event.clientY - gesture.y;
            if (!gesture.dragged && Math.hypot(dx, dy) < 4) return;
            if (element === panelEl && !gesture.dragged) panelEl.style.removeProperty('--coc6-composer-limit');
            gesture.dragged = true;
            element.classList.add('dragging');
            place(element, { left: gesture.left + dx, top: gesture.top + dy });
        }

        function finish(event) {
            if (event.pointerId !== gesture?.id) return;
            if (event.type === 'pointerup') move(event);
            const touchTap = event.type === 'pointerup' && event.pointerType === 'touch' && !gesture.dragged;
            suppressClick = touchTap || gesture.dragged || event.type !== 'pointerup';
            if (gesture.dragged) {
                const { left, top } = element.getBoundingClientRect();
                positions.set(element, { left, top });
                storeValue(positionKeys.get(element), JSON.stringify({ left, top }));
            }
            gesture = null;
            element.classList.remove('dragging');
            if (touchTap) onClick?.();
        }

        handle.addEventListener('pointerdown', event => {
            if (gesture || !event.isPrimary || event.button !== 0) return;
            if (handle !== element && event.target.closest('button, input, select, a')) return;
            const { left, top } = element.getBoundingClientRect();
            gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top, dragged: false };
            suppressClick = false;
            handle.setPointerCapture(event.pointerId);
        });
        handle.addEventListener('pointermove', move);
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
            handle.addEventListener(name, finish);
        }
        if (onClick) handle.addEventListener('click', event => {
            if (!suppressClick || (event.detail === 0 && event.pointerType !== 'touch')) onClick();
            suppressClick = false;
        });
    }

    function setPanelOpen(open) {
        panelEl.classList.toggle('hidden', !open);
        ballEl.setAttribute('aria-expanded', String(open));
        targetDoc.getElementById('st-coc6-composer-launcher')?.setAttribute('aria-expanded', String(open));
        if (open) {
            refreshMvu(false);
            renderTabContent();
        }
    }

    function togglePanel() {
        setPanelOpen(panelEl.classList.contains('hidden'));
    }

    enableDrag(ballEl, ballEl, togglePanel);
    enableDrag(panelEl, shadow.getElementById('drag-header'));
    shadow.getElementById('btn-close-panel').onclick = () => setPanelOpen(false);
    shadow.getElementById('btn-sync-roles').onclick = () => syncRolePanel();
    const sizeObserver = new targetWin.ResizeObserver(() => {
        if (!panelEl.classList.contains('dragging')) placeWidgets();
    });
    sizeObserver.observe(panelEl);
    targetWin.addEventListener('resize', placeWidgets, { signal: listeners.signal });
    updateBallVisibility();
    setPanelOpen(false);

    const navTabs = shadow.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            state.currentTab = tab.dataset.tab;
            state.editingChar = null;
            state.importingCharacters = false;
            renderTabContent(true);
        });
    });

    function readStoredJson(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    }

    function storeValue(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            console.warn('调查员骰盅：无法保存本地数据。', error);
            return false;
        }
    }

    function escapeHtml(value) {
        const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
    }

    function statValue(value, fallback = 0) {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(0, Math.min(999, Math.trunc(number))) : fallback;
    }

    function validCharacters(characters) {
        const validMap = map => map && typeof map === 'object' && !Array.isArray(map);
        return Array.isArray(characters) && characters.length > 0
            && characters.every(char => char && typeof char.id === 'string' && char.id
                && typeof char.name === 'string' && validMap(char.attrs) && validMap(char.skills))
            && new Set(characters.map(char => char.id)).size === characters.length;
    }


    function rollDie(sides) {
        return Math.floor(Math.random() * sides) + 1;
    }

    function rollCoc6(value) {
        const roll = rollDie(100);
        const target = statValue(value, 50);
        let level = '失败';
        let badgeClass = 'badge-fail';
        let rank = 0;
        if (roll >= 96) {
            level = '大失败';
            badgeClass = 'badge-fumble';
            rank = -1;
        } else if (target > 0 && roll <= 5) {
            level = '大成功';
            badgeClass = 'badge-crit';
            rank = 4;
        } else if (roll <= Math.floor(target / 2)) {
            level = '困难成功';
            badgeClass = 'badge-hard';
            rank = 3;
        } else if (roll <= target) {
            level = '成功';
            badgeClass = 'badge-success';
            rank = 2;
        }
        return { roll, target, level, badgeClass, rank, success: rank > 0 };
    }

    function parseDiceExpression(input) {
        const expression = input.toLowerCase().replace(/\s/g, '').replace(/−/g, '-');
        if (!/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/.test(expression)) return null;
        let diceCount = 0;
        const terms = expression.match(/[+-]?[^+-]+/g).map(term => {
            const sign = term.startsWith('-') ? -1 : 1;
            const unsigned = term.replace(/^[+-]/, '');
            if (!unsigned.includes('d')) return { sign, modifier: Number(unsigned) };
            const [countText, sidesText] = unsigned.split('d');
            const count = Number(countText || 1);
            diceCount += count;
            return { sign, count, sides: Number(sidesText) };
        });
        if (diceCount > 50 || terms.length > 30 || terms.some(term => term.modifier !== undefined
            ? term.modifier > 1000000 : term.count < 1 || term.sides < 1 || term.sides > 1000000)) return null;
        return { expression, terms };
    }

    function evaluateDiceExpression(input) {
        const parsed = parseDiceExpression(input);
        return parsed ? rollExpression(parsed) : null;
    }

    function rollExpression(parsed) {
        let total = 0;
        const detail = parsed.terms.map((term, index) => {
            const dice = term.count ? Array.from({ length: term.count }, () => rollDie(term.sides)) : null;
            total += term.sign * (dice ? dice.reduce((sum, value) => sum + value, 0) : term.modifier);
            const prefix = term.sign < 0 ? (index ? ' − ' : '−') : index ? ' + ' : '';
            return prefix + (dice ? `[${dice.join(' + ')}]` : term.modifier);
        }).join('');
        return { expression: parsed.expression, total, detail };
    }

    function describeExpression(result) {
        return `${result.expression} = ${result.detail} = ${result.total}`;
    }

    function renderTabContent(resetScroll = false) {
        const content = shadow.getElementById('tab-content');
        navTabs.forEach(tab => {
            const active = tab.dataset.tab === state.currentTab;
            tab.classList.toggle('active', active);
            if (active) tab.setAttribute('aria-current', 'page');
            else tab.removeAttribute('aria-current');
        });
        const render = {
            roll: renderRollTab,
            opposed: renderOpposedTab,
            combat: renderCombatTab,
            san: renderSanTab,
            mvu: renderMvuTab,
            chars: renderCharsTab,
            settings: renderSettingsTab
        };
        render[state.currentTab](content);
        if (resetScroll) content.scrollTop = 0;
        placeWidgets();
    }

    function renderRollTab(container) {
        const characters = effectiveCharacters();
        const selection = new Set(state.selectedCharIds.filter(id => characters.some(char => char.id === id)));
        const primary = characters.find(char => selection.has(char.id)) ?? characters[0];
        if (!selection.size) selection.add(primary.id);
        const chips = characters.map(char => `<button type="button" class="char-chip ${selection.has(char.id) ? 'selected' : ''}"
            aria-pressed="${selection.has(char.id)}" data-char-id="${escapeHtml(char.id)}" title="${char.mvu ? '当前楼层 MVU' : '本地档案'}">${escapeHtml(char.name)}</button>`).join('');
        function buttons(values, type) {
            return Object.entries(values).map(([name, value]) =>
                `<button type="button" class="skill-btn" data-type="${type}" data-name="${escapeHtml(name)}">
                    <span>${escapeHtml(name)}</span><span class="val">${statValue(value, 50)}</span>
                </button>`).join('');
        }
        container.innerHTML = `
            <section>
                <div class="section-label"><span>参与检定</span><button type="button" class="link-btn" id="btn-select-all">${selection.size === characters.length ? '恢复单选' : '全选'}</button></div>
                <div class="char-chips">${chips}</div>
            </section>
            <form id="custom-roll-form">
                <div class="section-label roll-form-label">
                    <label for="custom-dice-input">自由投骰</label>
                    <label class="roll-repeat">投掷次数
                        <input class="input-field number" name="rollCount" type="number" inputmode="numeric" min="1" max="20" required value="${state.rollCount}" aria-describedby="roll-repeat-hint">
                    </label>
                </div>
                <div class="custom-roll-box">
                    <input class="input-field" id="custom-dice-input" name="expression" required placeholder="如 2d6+1d4+2" value="${escapeHtml(state.expression)}">
                    <button class="btn-primary" type="submit">投掷</button>
                </div>
                <p class="hint" id="roll-repeat-hint">次数也适用于下面的属性和技能检定</p>
            </form>
            <section><h3 class="section-label">基础属性</h3><div class="grid-btn-container">${buttons(primary.attrs, 'attrs')}</div></section>
            <section><h3 class="section-label">调查技能</h3><div class="grid-btn-container">${buttons(primary.skills, 'skills')}</div></section>
            <div id="roll-result-area" aria-live="polite"></div>
        `;

        container.querySelectorAll('.char-chip').forEach(chip => {
            chip.onclick = () => {
                const id = chip.dataset.charId;
                if (!selection.has(id)) selection.add(id);
                else if (selection.size > 1) selection.delete(id);
                state.selectedCharIds = [...selection];
                renderRollTab(container);
            };
        });
        container.querySelector('#btn-select-all').onclick = () => {
            state.selectedCharIds = selection.size === characters.length ? [primary.id] : characters.map(char => char.id);
            renderRollTab(container);
        };
        const form = container.querySelector('#custom-roll-form');
        form.elements.expression.oninput = () => {
            state.expression = form.elements.expression.value;
            form.elements.expression.setCustomValidity('');
        };
        const countInput = form.elements.rollCount;
        function requestedCount() {
            if (!countInput.reportValidity()) return null;
            state.rollCount = countInput.valueAsNumber;
            return state.rollCount;
        }
        countInput.oninput = () => {
            if (countInput.validity.valid) state.rollCount = countInput.valueAsNumber;
        };
        form.onsubmit = event => {
            event.preventDefault();
            const parsed = parseDiceExpression(form.elements.expression.value);
            if (!parsed) {
                form.elements.expression.setCustomValidity('请输入有效的骰式，如 1d100 或 2d6+1d4+2，最多 50 颗骰。');
                form.elements.expression.reportValidity();
                return;
            }
            const count = requestedCount();
            if (count === null) return;
            const rolls = Array.from({ length: count }, () => rollExpression(parsed));
            const heading = '【投骰】';
            if (count === 1) {
                showSingleResult(`${heading}${describeExpression(rolls[0])}`, container, '自由投骰');
                return;
            }

            const text = [`${heading}${parsed.expression} × ${count} 次`,
                ...rolls.map((entry, index) => `第 ${index + 1} 次 · ${describeExpression(entry)}`)].join('\n');
            state.results.roll = { title: `自由投骰 · ${count} 次`, rolls, text };
            renderResult(container, true);
        };
        container.querySelectorAll('.skill-btn').forEach(button => {
            button.onclick = () => {
                const count = requestedCount();
                if (count === null) return;
                const { name, type } = button.dataset;
                const selected = characters.filter(char => selection.has(char.id));
                const groups = Array.from({ length: count }, () => selected.map(char => {
                    const value = Object.hasOwn(char[type], name) ? char[type][name] : undefined;
                    return char.mvu && numericStat(value) === null
                        ? { name: char.name, level: '未录入', badgeClass: '' }
                        : { name: char.name, ...rollCoc6(value) };
                }));
                const title = count === 1 ? name : `${name} · ${count} 次`;
                const text = [`【COC6 检定】${title}`, ...groups.flatMap((lines, index) => [
                    ...(count === 1 ? [] : [`第 ${index + 1} 次`]),
                    ...lines.map(line => `${line.name} · ${line.roll === undefined ? line.level : describeCheck(line)}`)
                ])].join('\n');
                state.results.roll = { title, groups, text };
                renderResult(container, true);
            };
        });
        renderResult(container);
    }

    function showSingleResult(text, container, title) {
        state.results[state.currentTab] = { title, text };
        renderResult(container, true);
    }

    function renderResult(container, reveal = false) {
        const area = container.querySelector('#roll-result-area');
        const result = state.results[state.currentTab];
        if (!result) {
            area.innerHTML = state.currentTab === 'roll' ? '<div class="result-card result-empty-tip">检定和投骰的结果会显示在这里</div>' : '';
            return;
        }
        const san = result.san;
        const staleSan = san?.mvu && (!sameFloor(mvuState.snapshot?.floor, san.floor)
            || numericStat(mvuState.snapshot?.roles[san.name]?.SAN) !== san.before);
        const applyEnabled = san && !san.applied && !san.pending && !staleSan && san.before !== san.after;
        const sanStatus = san?.message || (staleSan && !san.applied ? '楼层或理智值已变化，请重新检定。' : '');
        let details = `<p class="result-text">${escapeHtml(result.text)}</p>`;
        if (result.rolls) {
            details = `<ol class="roll-series" aria-label="逐次投掷结果">
                ${result.rolls.map(entry => `<li><span class="roll-formula">${escapeHtml(entry.detail)}</span><strong class="number">${entry.total}</strong></li>`).join('')}
            </ol>`;
        } else if (result.groups) {
            details = result.groups.map((group, index) => `
                <div class="roll-group">
                    ${result.groups.length > 1 ? `<p class="roll-group-title">第 ${index + 1} 次</p>` : ''}
                    ${group.map(line => `<div class="result-row"><span>${escapeHtml(line.name)}</span>
                        <div>${line.roll === undefined ? '' : `<span class="number">${line.roll} / ${line.target}</span>`}
                        <span class="badge-res ${line.badgeClass}">${line.level}</span></div></div>`).join('')}
                </div>`).join('');
        }
        area.innerHTML = `<section class="result-card">
            <div class="result-header">${escapeHtml(result.title)}</div>
            ${details}
            <div class="btn-action-row">
                ${san && san.before !== san.after ? `<button type="button" class="btn-primary" id="btn-apply-san" ${applyEnabled ? '' : 'disabled'}>${san.applied ? '已扣减 SAN' : '扣减 SAN'}</button>` : ''}
                <button type="button" class="${san ? 'btn-secondary' : 'btn-primary'}" id="btn-fill-input">填入输入框</button>
                <button type="button" class="btn-secondary" id="btn-copy-result">复制结果</button>
            </div>
            ${san ? `<p class="hint" id="san-status" ${sanStatus ? '' : 'hidden'}>${escapeHtml(sanStatus)}</p>` : ''}
            <p class="result-error" hidden></p>
        </section>`;
        const apply = area.querySelector('#btn-apply-san');
        if (applyEnabled && apply) apply.onclick = async () => {
            apply.disabled = true;
            apply.textContent = '正在扣减';
            try {
                san.message = await applySanLoss(result);
            } catch (error) {
                san.message = error.message || '扣减失败。';
                refreshMvu(false);
            }
            if (state.currentTab === 'san' && state.results.san === result) renderSanTab(container);
        };
        const status = area.querySelector('.result-error');
        const copy = area.querySelector('#btn-copy-result');
        area.querySelector('#btn-fill-input').onclick = () => {
            const input = targetDoc.getElementById('send_textarea');
            if (!input) {
                status.textContent = '找不到酒馆聊天输入框，请先打开聊天或复制结果。';
                status.hidden = false;
                return;
            }
            input.value = result.text;
            input.dispatchEvent(new targetWin.Event('input', { bubbles: true }));
            setPanelOpen(false);
            input.focus();
        };
        copy.onclick = async () => {
            try {
                await targetWin.navigator.clipboard.writeText(result.text);
                copy.textContent = '已复制';
                status.hidden = true;
            } catch {
                status.textContent = '系统剪贴板不可用，可选择结果文字复制。';
                status.hidden = false;
            }
        };
        if (reveal) {
            placeWidgets();
            container.scrollTop = container.scrollHeight;
        }
    }


    const opposedDraft = { mode: 'resistance', scale: 'native', nameA: '', nameB: '', valueA: '10', valueB: '10' };
    const battleDraft = { attackName: '攻击', attack: '50', defenseType: 'none', defense: '25', damage: '' };

    function renderOpposedTab(container) {
        const skillMode = opposedDraft.mode === 'skills';
        const presets = effectiveCharacters().flatMap(char => Object.entries(skillMode ? char.skills : char.attrs)
            .filter(([, value]) => Number.isFinite(Number(value)))
            .map(([name, value]) => ({ char: char.name, name, value: statValue(value) })));
        const options = presets.map((item, index) =>
            `<option value="${index}">${escapeHtml(item.char)} · ${escapeHtml(item.name)} (${item.value})</option>`).join('');

        function side(suffix, label) {
            return `<section class="section-card">
                <div class="section-label">${label}</div>
                <label class="form-group"><span class="form-label">从角色档案带入</span>
                    <select class="form-input" data-preset="${suffix}"><option value="">手动输入</option>${options}</select>
                </label>
                <label class="form-group"><span class="form-label">检定名称</span>
                    <input class="form-input" name="name${suffix}" placeholder="${label}" value="${escapeHtml(opposedDraft['name' + suffix])}">
                </label>
                <label class="form-group"><span class="form-label">${skillMode ? '技能目标值 (%)' : '属性值'}</span>
                    <input class="form-input" name="value${suffix}" type="number" min="0" max="999" required value="${escapeHtml(opposedDraft['value' + suffix])}">
                </label>
            </section>`;
        }

        container.innerHTML = `
            <form id="opposed-form" class="entry-form">
                <div class="field-grid">
                    <label class="form-group ${skillMode ? 'full' : ''}"><span class="form-label">检定方式</span>
                        <select class="form-input" name="mode">
                            <option value="resistance">六版阻力表</option>
                            <option value="skills" ${skillMode ? 'selected' : ''}>技能对掷（房规）</option>
                        </select>
                    </label>
                    <label class="form-group" ${skillMode ? 'hidden' : ''}><span class="form-label">属性刻度</span>
                        <select class="form-input" name="scale">
                            <option value="native">六版原值</option>
                            <option value="scaled" ${opposedDraft.scale === 'scaled' ? 'selected' : ''}>百分制（×5）</option>
                        </select>
                    </label>
                </div>
                <div class="field-grid">${side('A', '主动方')}${side('B', '被动方')}</div>
                <p class="hint">${skillMode
                    ? '双方各掷一次，比较成功等级。同级成功时比较技能值，再比骰点（越低越好）。双方失败则无人胜出。'
                    : '主动方掷 1D100。成功率为 50% ＋ 5 ×（主动属性 − 被动属性）。从旧档案带入 50、65 等属性时可选百分制。'}</p>
                <button class="btn-primary" type="submit">投掷对抗</button>
            </form>
            <div id="roll-result-area" aria-live="polite"></div>
        `;
        const form = container.querySelector('#opposed-form');
        form.oninput = event => {
            if (Object.hasOwn(opposedDraft, event.target.name)) opposedDraft[event.target.name] = event.target.value;
        };
        form.elements.mode.onchange = () => {
            opposedDraft.mode = form.elements.mode.value;
            renderOpposedTab(container);
        };
        form.querySelectorAll('[data-preset]').forEach(select => {
            select.onchange = () => {
                if (select.value === '') return;
                const suffix = select.dataset.preset;
                const item = presets[Number(select.value)];
                const name = `${item.char} · ${item.name}`;
                form.elements['name' + suffix].value = opposedDraft['name' + suffix] = name;
                form.elements['value' + suffix].value = opposedDraft['value' + suffix] = item.value;
            };
        });
        form.onsubmit = event => {
            event.preventDefault();
            const a = { name: form.elements.nameA.value.trim() || '主动方', value: form.elements.valueA.valueAsNumber };
            const b = { name: form.elements.nameB.value.trim() || '被动方', value: form.elements.valueB.valueAsNumber };
            if (skillMode) {
                const first = rollCoc6(a.value);
                const second = rollCoc6(b.value);
                const comparison = first.rank - second.rank || first.target - second.target || second.roll - first.roll;
                const verdict = !first.success && !second.success ? '双方检定失败'
                    : comparison === 0 ? '平局' : `${comparison > 0 ? a.name : b.name}胜出`;
                showSingleResult(`【技能对掷】${verdict}\n${a.name} · ${describeCheck(first)}\n${b.name} · ${describeCheck(second)}`, container, '技能对掷');
                return;
            }
            const multiplier = form.elements.scale.value === 'scaled' ? 1 : 5;
            const chance = Math.max(0, Math.min(100, 50 + (a.value - b.value) * multiplier));
            const roll = chance > 0 && chance < 100 ? rollDie(100) : null;
            const success = roll === null ? chance === 100 : roll <= chance;
            showSingleResult(`【阻力表对抗】${a.name} ${a.value} vs ${b.name} ${b.value}\n成功率 ${chance}% · ${roll === null ? '自动' : `1D100 = ${roll} · `}${success ? '主动方成功' : '主动方失败'}`, container, '阻力表对抗');
        };
        renderResult(container);
    }

    function describeCheck(result) {
        return `1D100 = ${result.roll} / ${result.target}【${result.level}】`;
    }

    function orderedCombatants() {
        const live = new Map(effectiveCharacters().filter(char => char.mvu).map(char => [char.id, char]));
        return state.combat.roster.map(entry => {
            const char = live.get(entry.characterId);
            const current = numericStat(char?.attrs['敏捷'] ?? char?.attrs.DEX);
            return current === null ? entry : { ...entry, dex: current };
        }).sort((a, b) => b.dex - a.dex);
    }

    function saveCombat() {
        storeValue('coc_dice_combat', JSON.stringify(state.combat));
    }

    function moveTurn(delta) {
        const combat = state.combat;
        const order = orderedCombatants();
        const index = order.findIndex(entry => entry.id === combat.current);
        if (index < 0) return;
        const nextIndex = index + delta;
        if (nextIndex >= order.length) combat.round += 1;
        if (nextIndex < 0) {
            if (combat.round === 1) return;
            combat.round -= 1;
        }
        combat.current = order[(nextIndex + order.length) % order.length].id;
        saveCombat();
    }

    function removeCombatant(id) {
        const combat = state.combat;
        if (combat.current === id) {
            const order = orderedCombatants();
            const next = order[order.findIndex(entry => entry.id === id) + 1];
            if (!next && order.length > 1) combat.round += 1;
            combat.current = (next ?? order.find(entry => entry.id !== id))?.id ?? null;
        }
        combat.roster = combat.roster.filter(entry => entry.id !== id);
        if (!combat.current) combat.round = 0;
        saveCombat();
    }

    function renderCombatTab(container) {
        const scrollTop = container.scrollTop;
        const previousForm = container.querySelector('#combat-roster-form');
        const rosterDraft = previousForm ? new FormData(previousForm) : null;
        const combat = state.combat;
        const order = orderedCombatants();
        const current = order.find(entry => entry.id === combat.current);
        const hasDefense = battleDraft.defenseType !== 'none';
        container.innerHTML = `
            <section class="section-card">
                <div class="combat-status">${current
                    ? `<strong>第 ${combat.round} 轮</strong> · 当前行动 <strong>${escapeHtml(current.name)}</strong>`
                    : '战斗尚未开始'}</div>
                <div class="btn-action-row">
                    ${current ? `<button type="button" class="btn-secondary" id="combat-prev" ${combat.round === 1 && current.id === order[0]?.id ? 'disabled' : ''}>上一行动</button>
                        <button type="button" class="btn-primary" id="combat-next">${current.id === order.at(-1)?.id ? '下一轮' : '下一行动'}</button>
                        <button type="button" class="btn-secondary" id="combat-stop">结束战斗</button>`
                        : `<button type="button" class="btn-primary" id="combat-start" ${order.length ? '' : 'disabled'}>开始战斗</button>`}
                </div>
                <p class="hint">按 DEX 从高到低，同值按加入顺序。请使用同一属性刻度。</p>
                <ol class="roster">
                    ${order.map(entry => `<li class="roster-row ${entry.id === combat.current ? 'current' : ''}" ${entry.id === combat.current ? 'aria-current="true"' : ''}>
                        <span class="roster-name">${escapeHtml(entry.name)}</span><span class="number">DEX ${entry.dex}</span>
                        <button type="button" class="btn-icon del" data-remove="${escapeHtml(entry.id)}" aria-label="移除 ${escapeHtml(entry.name)}">×</button>
                    </li>`).join('')}
                </ol>
                <form id="combat-roster-form" class="entry-form">
                    <label class="form-group"><span class="form-label">从角色档案载入参战者</span><select name="character" class="form-input">
                        <option value="">手动输入角色 / NPC</option>
                        ${effectiveCharacters().map(char => `<option value="${escapeHtml(char.id)}">${escapeHtml(char.name)}</option>`).join('')}
                    </select></label>
                    <div class="field-grid">
                        <label class="form-group"><span class="form-label">名字</span><input class="form-input" name="combatName" required maxlength="100" placeholder="参战者"></label>
                        <label class="form-group"><span class="form-label">敏捷 DEX</span><input class="form-input" name="dex" type="number" min="0" max="999" required></label>
                    </div>
                    <button class="btn-secondary" type="submit">加入行动顺序</button>
                </form>
            </section>
            <section class="section-card">
                <h3 class="section-label">攻击与防御</h3>
                <form id="combat-check" class="entry-form">
                    <div class="field-grid">
                        <label class="form-group"><span class="form-label">攻击技能</span><input class="form-input" name="attackName" value="${escapeHtml(battleDraft.attackName)}" placeholder="如格斗"></label>
                        <label class="form-group"><span class="form-label">攻击目标值 (%)</span><input class="form-input" name="attack" type="number" min="0" max="999" required value="${escapeHtml(battleDraft.attack)}"></label>
                        <label class="form-group"><span class="form-label">防御方式</span><select class="form-input" name="defenseType">
                            <option value="none">无防御</option>
                            <option value="dodge" ${battleDraft.defenseType === 'dodge' ? 'selected' : ''}>闪避</option>
                            <option value="parry" ${battleDraft.defenseType === 'parry' ? 'selected' : ''}>招架</option>
                        </select></label>
                        <label class="form-group" id="defense-field" ${hasDefense ? '' : 'hidden'}><span class="form-label">防御目标值 (%)</span><input class="form-input" name="defense" type="number" min="0" max="999" ${hasDefense ? 'required' : 'disabled'} value="${escapeHtml(battleDraft.defense)}"></label>
                        <label class="form-group full"><span class="form-label">命中伤害（可留空）</span><input class="form-input" name="damage" value="${escapeHtml(battleDraft.damage)}" placeholder="如 1d6+1d4+2"></label>
                    </div>
                    <p class="hint">攻击和防御分别检定。招架减伤、特殊命中及行动次数由主持人裁定。</p>
                    <button class="btn-primary" type="submit">投掷攻击</button>
                </form>
            </section>
            <div id="roll-result-area" aria-live="polite"></div>
        `;
        const rosterForm = container.querySelector('#combat-roster-form');
        if (rosterDraft) {
            for (const key of ['character', 'combatName', 'dex']) rosterForm.elements[key].value = rosterDraft.get(key) ?? '';
        }
        rosterForm.elements.character.onchange = () => {
            const char = effectiveCharacters().find(entry => entry.id === rosterForm.elements.character.value);
            rosterForm.elements.combatName.value = char?.name ?? '';
            rosterForm.elements.dex.value = char?.attrs['敏捷'] ?? char?.attrs.DEX ?? '';
        };
        rosterForm.onsubmit = event => {
            event.preventDefault();
            const name = rosterForm.elements.combatName.value.trim();
            if (!name) {
                rosterForm.elements.combatName.setCustomValidity('请输入参战者名字。');
                rosterForm.elements.combatName.reportValidity();
                return;
            }
            const dex = rosterForm.elements.dex.valueAsNumber;
            const characterId = rosterForm.elements.character.value;
            const chosen = effectiveCharacters().find(char => char.id === characterId);
            const bound = chosen?.mvu && chosen.name === name && numericStat(chosen.attrs['敏捷'] ?? chosen.attrs.DEX) === dex;
            rosterForm.reset();
            combat.roster.push({ name, dex, characterId: bound ? characterId : null, id: 'combat_' + Date.now() + '_' + Math.random().toString(36).slice(2) });
            saveCombat();
            renderCombatTab(container);
        };
        rosterForm.elements.combatName.oninput = () => rosterForm.elements.combatName.setCustomValidity('');
        rosterForm.elements.character.addEventListener('change', () => rosterForm.elements.combatName.setCustomValidity(''));
        container.querySelectorAll('[data-remove]').forEach(button => {
            button.onclick = () => { removeCombatant(button.dataset.remove); renderCombatTab(container); };
        });
        const start = container.querySelector('#combat-start');
        if (start) start.onclick = () => {
            combat.round = 1;
            combat.current = order[0].id;
            saveCombat();
            renderCombatTab(container);
        };
        const prev = container.querySelector('#combat-prev');
        if (prev) prev.onclick = () => { moveTurn(-1); renderCombatTab(container); };
        const next = container.querySelector('#combat-next');
        if (next) next.onclick = () => { moveTurn(1); renderCombatTab(container); };
        const stop = container.querySelector('#combat-stop');
        if (stop) stop.onclick = () => {
            combat.round = 0;
            combat.current = null;
            delete state.results.combat;
            saveCombat();
            renderCombatTab(container);
        };
        const form = container.querySelector('#combat-check');
        form.oninput = event => {
            if (Object.hasOwn(battleDraft, event.target.name)) battleDraft[event.target.name] = event.target.value;
            if (event.target.name === 'damage') event.target.setCustomValidity('');
        };
        form.elements.defenseType.onchange = () => {
            const enabled = form.elements.defenseType.value !== 'none';
            container.querySelector('#defense-field').hidden = !enabled;
            form.elements.defense.disabled = !enabled;
            form.elements.defense.required = enabled;
        };
        form.onsubmit = event => {
            event.preventDefault();
            const damage = form.elements.damage;
            if (damage.value.trim() && !parseDiceExpression(damage.value)) {
                damage.setCustomValidity('请输入有效的伤害算式，如 1d6+1d4+2。');
                damage.reportValidity();
                return;
            }
            const who = current ? `第 ${combat.round} 轮 · ${current.name} · ` : '';
            const attack = rollCoc6(form.elements.attack.valueAsNumber);
            const kind = form.elements.defenseType.value;
            const lines = [`【战斗检定】${who}${form.elements.attackName.value.trim() || '攻击'}`, `攻击 · ${describeCheck(attack)}`];
            if (!attack.success) {
                lines.push('攻击未命中');
            } else {
                const defense = kind === 'none' ? null : rollCoc6(form.elements.defense.valueAsNumber);
                const label = kind === 'dodge' ? '闪避' : '招架';
                if (defense) lines.push(`${label} · ${describeCheck(defense)}`);
                if (kind === 'dodge' && defense.success) {
                    lines.push('闪避成功');
                } else {
                    lines.push(kind === 'parry' && defense.success
                        ? '招架成功，按武器或防具裁定减伤'
                        : '攻击命中');
                    if (damage.value.trim()) {
                        const result = evaluateDiceExpression(damage.value);
                        lines.push(`基础伤害 · ${describeExpression(result)}`);
                    }
                }
            }
            showSingleResult(lines.join('\n'), container, '战斗检定');
        };
        renderResult(container);
        container.scrollTop = scrollTop;
    }


    function renderCharsTab(container) {
        if (state.importingCharacters) {
            renderAiCharacterImport(container);
            return;
        }
        if (state.editingChar) {
            renderEditCharForm(container, state.editingChar);
            return;
        }
        const characters = effectiveCharacters();
        const snapshot = mvuState.snapshot;
        container.innerHTML = `
            <div class="split">
                <h3 class="section-label">调查员档案（${characters.length}）</h3>
                <div class="btn-action-row">
                    <button type="button" class="btn-secondary" id="ai-import-open">从 AI 楼层导入</button>
                    <button type="button" class="btn-primary" id="btn-add-new-char">新增调查员</button>
                </div>
            </div>
            <p class="hint">${snapshot ? `MVU 第 ${snapshot.floor.id} 楼。新建角色会写入当前聊天的角色表。` : '当前使用本地角色档案。'}</p>
            <p class="hint" id="character-notice" aria-live="polite" ${state.characterNotice ? '' : 'hidden'}>${escapeHtml(state.characterNotice)}</p>
            <div>${characters.map(char => `<div class="char-list-item">
                <div>
                    <div class="char-item-name">${escapeHtml(char.name)}</div>
                    <div class="char-item-info">${char.mvu ? 'MVU' : '本地'} · SAN ${sanValue(char) ?? '—'} · DEX ${numericStat(char.attrs['敏捷'] ?? char.attrs.DEX) ?? '—'}</div>
                </div>
                <div class="char-actions">
                    <button type="button" class="btn-secondary" data-edit="${escapeHtml(char.id)}">编辑</button>
                    ${!char.mvu && snapshot ? `<button type="button" class="btn-secondary" data-promote="${escapeHtml(char.id)}">写入 MVU</button>` : ''}
                    ${!char.mvu ? `<button type="button" class="btn-icon del" data-delete="${escapeHtml(char.id)}" aria-label="删除 ${escapeHtml(char.name)}" ${state.characters.length === 1 ? 'disabled' : ''}>×</button>` : ''}
                </div>
            </div>`).join('')}</div>
        `;
        container.querySelector('#ai-import-open').onclick = () => {
            state.importingCharacters = true;
            renderTabContent(true);
        };
        container.querySelector('#btn-add-new-char').onclick = () => {
            const current = refreshMvu(false);
            state.editingChar = {
                id: 'char_' + Date.now(),
                name: '新调查员',
                floor: current?.floor,
                attrs: { '力量': 50, '敏捷': 50, '意志': 50, '体质': 50, '外貌': 50, '体型': 50, '智力': 50, '教育': 50, '理智': 50, '幸运': 50 },
                skills: { '侦查': 25, '聆听': 25, '图书馆使用': 25, '说服': 15, '心理学': 10, '闪避': 25, '格斗': 25 }
            };
            renderTabContent(true);
        };
        container.querySelectorAll('[data-edit]').forEach(button => {
            button.onclick = () => {
                const char = characters.find(item => item.id === button.dataset.edit);
                state.editingChar = structuredClone(char);
                if (char.mvu) {
                    state.editingChar.floor = snapshot.floor;
                    state.editingChar.before = mvuProfileSignature(snapshot, char.name);
                }
                renderTabContent(true);
            };
        });
        container.querySelectorAll('[data-promote]').forEach(button => {
            button.onclick = async () => {
                const char = state.characters.find(entry => entry.id === button.dataset.promote);
                button.disabled = true;
                try {
                    await writeMvuRoster(snapshot.floor, [{ char, before: null }]);
                    state.characterNotice = `「${char.name}」已写入当前聊天的 MVU 角色表。`;
                } catch (error) {
                    state.characterNotice = error.message || '写入 MVU 失败。';
                    refreshMvu(false);
                }
                if (state.currentTab === 'chars') renderTabContent();
            };
        });
        container.querySelectorAll('[data-delete]').forEach(button => {
            button.onclick = () => {
                const id = button.dataset.delete;
                const char = state.characters.find(entry => entry.id === id);
                if (!targetWin.confirm(`删除本地调查员「${char.name}」？`)) return;
                state.characters = state.characters.filter(entry => entry.id !== id);
                state.selectedCharIds = state.selectedCharIds.filter(entry => entry !== id);
                if (!state.selectedCharIds.length) state.selectedCharIds = [state.characters[0].id];
                saveCharacters();
                renderTabContent();
            };
        });
    }

    function renderEditCharForm(container, char) {
        function stats(values, type) {
            return Object.entries(values).map(([name, value]) => `<div class="form-group">
                <div class="split form-label"><span>${escapeHtml(name)}</span>
                    ${type === 'skills' ? `<button type="button" class="link-btn del" data-skill-remove="${escapeHtml(name)}" aria-label="移除技能 ${escapeHtml(name)}">移除</button>` : ''}
                </div>
                <input type="number" class="form-input" aria-label="${escapeHtml(name)}" data-stat-type="${type}" data-stat-name="${escapeHtml(name)}"
                    value="${statValue(value)}" min="0" max="${type === 'attrs' && ['理智', 'SAN', '幸运', 'Luck'].includes(name) ? 99 : 999}" required>
            </div>`).join('');
        }
        container.innerHTML = `
            <div class="split">
                <h3 class="section-label">编辑调查员 · ${char.floor ? 'MVU' : '本地'}</h3>
                <button type="button" class="btn-secondary" id="btn-back-char-list">返回列表</button>
            </div>
            <form id="character-form" class="entry-form">
                <label class="form-group"><span class="form-label">角色姓名</span>
                    <input class="form-input" name="characterName" value="${escapeHtml(char.name)}" maxlength="80" ${char.mvu ? 'readonly' : ''} required></label>
                <h3 class="section-label">主要属性</h3>
                <div class="form-grid">${stats(char.attrs, 'attrs')}</div>
                <h3 class="section-label">技能数值</h3>
                <div class="form-grid">${stats(char.skills, 'skills')}</div>
                <div class="custom-roll-box">
                    <input class="form-input" name="skillName" aria-label="自定义技能名称" placeholder="自定义技能名称">
                    <button type="button" class="btn-secondary" id="btn-add-custom-skill">添加技能</button>
                </div>
                <p class="result-error" id="character-save-error" hidden></p>
                <button class="btn-primary" type="submit">保存档案</button>
            </form>
        `;
        const form = container.querySelector('#character-form');
        form.oninput = event => {
            const input = event.target;
            if (input.name === 'characterName') char.name = input.value;
            if (input.dataset.statType && input.validity.valid) {
                char[input.dataset.statType][input.dataset.statName] = input.valueAsNumber;
            }
        };
        container.querySelector('#btn-back-char-list').onclick = () => {
            state.editingChar = null;
            renderTabContent(true);
        };
        const newSkill = form.elements.skillName;
        newSkill.onkeydown = event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                container.querySelector('#btn-add-custom-skill').click();
            }
        };
        container.querySelector('#btn-add-custom-skill').onclick = () => {
            const name = newSkill.value.trim();
            if (!name || Object.hasOwn(char.skills, name) || !form.reportValidity()) return;
            Object.defineProperty(char.skills, name, { value: 25, enumerable: true, configurable: true, writable: true });
            renderEditCharForm(container, char);
        };
        container.querySelectorAll('[data-skill-remove]').forEach(button => {
            button.onclick = () => {
                if (!form.reportValidity()) return;
                delete char.skills[button.dataset.skillRemove];
                renderEditCharForm(container, char);
            };
        });
        form.onsubmit = async event => {
            event.preventDefault();
            const button = form.querySelector('[type=submit]');
            const errorStatus = container.querySelector('#character-save-error');
            char.name = form.elements.characterName.value.trim();
            button.disabled = true;
            errorStatus.hidden = true;
            try {
                if (!safeCharacterName(char.name)) throw new Error('请输入有效的角色名。');
                if (char.floor) {
                    await writeMvuRoster(char.floor, [{ char, before: char.before ?? null }]);
                    state.characterNotice = `「${char.name}」已保存到 MVU。`;
                } else {
                    refreshMvu(false);
                    if (mvuProfileSignature(mvuState.snapshot, char.name) !== null) {
                        throw new Error('当前聊天已有同名 MVU 角色，请从角色列表编辑那份档案。');
                    }
                    if (state.characters.some(entry => entry.id !== char.id && entry.name === char.name)) {
                        throw new Error('已有同名档案，请返回并编辑原角色。');
                    }
                    const index = state.characters.findIndex(entry => entry.id === char.id);
                    const { id, name, attrs, skills } = char;
                    const updated = [...state.characters];
                    const profile = { id, name, attrs, skills };
                    if (index < 0) updated.push(profile);
                    else updated[index] = profile;
                    if (!storeValue('coc_dice_characters', JSON.stringify(updated))) throw new Error('本地存储写入失败。');
                    state.characters = updated;
                    state.characterNotice = `「${char.name}」已保存到本地。`;
                }
                if (state.editingChar === char) {
                    state.editingChar = null;
                    renderTabContent(true);
                }
            } catch (error) {
                errorStatus.textContent = error.message || '保存失败。';
                errorStatus.hidden = false;
            } finally {
                button.disabled = false;
            }
        };
    }

    function renderSettingsTab(container) {
        container.innerHTML = `
            <section class="section-card">
                <h3 class="section-label">版式主题</h3>
                <div class="edition-grid">${themeDesignCards('featured')}</div>
            </section>
            <section class="section-card">
                <h3 class="section-label">经典主题</h3>
                <div class="edition-grid classic-editions">${themeDesignCards('classic')}</div>
            </section>
            <section class="section-card">
                <h3 class="section-label">悬浮球与位置</h3>
                <p class="hint">拖动悬浮球或面板标题栏即可移动，位置会自动记住。</p>
                <div class="btn-action-row">
                    <button type="button" class="btn-secondary" id="btn-toggle-ball">${state.showBall ? '隐藏悬浮球' : '显示悬浮球'}</button>
                    <button type="button" class="btn-secondary" id="btn-reset-position">重置位置</button>
                </div>
            </section>
            <section class="section-card">
                <h3 class="section-label">本地角色备份</h3>
                <div class="btn-action-row">
                    <button type="button" class="btn-secondary" id="btn-export-data">导出角色 JSON</button>
                    <button type="button" class="btn-secondary" id="btn-import-data">导入角色 JSON</button>
                    <input type="file" id="file-import-input" accept=".json,application/json" hidden>
                </div>
                <p class="hint" aria-live="polite" id="import-status"></p>
            </section>
            <p class="hint">当前房规：1–5 大成功，96–100 大失败，目标值一半以内为困难成功。技能对掷和战斗检定沿用这套投骰等级。</p>
        `;
        container.querySelectorAll('[data-theme]').forEach(button => {
            button.onclick = () => {
                const scrollTop = container.scrollTop;
                state.currentTheme = button.dataset.theme;
                storeValue('coc_dice_theme', state.currentTheme);
                panelEl.classList.toggle('dark', themeIsDark(state.currentTheme));
                updateThemeStyle();
                renderSettingsTab(container);
                container.scrollTop = scrollTop;
            };
        });
        container.querySelector('#btn-toggle-ball').onclick = () => {
            state.showBall = !state.showBall;
            storeValue('coc_dice_show_ball', String(state.showBall));
            updateBallVisibility();
            renderSettingsTab(container);
        };
        container.querySelector('#btn-reset-position').onclick = () => {
            positions.clear();
            for (const key of positionKeys.values()) storeValue(key, 'null');
            placeWidgets();
        };
        container.querySelector('#btn-export-data').onclick = () => {
            const anchor = targetDoc.createElement('a');
            const date = new Date().toLocaleDateString('sv-SE');
            anchor.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state.characters, null, 2));
            anchor.download = `COC6_Characters_${date}.json`;
            targetDoc.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
        };
        const fileInput = container.querySelector('#file-import-input');
        const status = container.querySelector('#import-status');
        container.querySelector('#btn-import-data').onclick = () => fileInput.click();
        fileInput.onchange = async () => {
            const file = fileInput.files[0];
            if (!file) return;
            fileInput.value = '';
            let characters;
            try {
                characters = JSON.parse(await file.text());
            } catch {
                status.textContent = '无法读取 JSON 文件。';
                return;
            }
            if (!validCharacters(characters)) {
                status.textContent = '角色格式无效。请使用本面板导出的角色 JSON。';
                return;
            }
            if (!targetWin.confirm(`用导入的 ${characters.length} 名角色替换当前角色档案？`)) return;
            state.characters = characters;
            state.selectedCharIds = [characters[0].id];
            state.editingChar = null;
            saveCharacters();
            status.textContent = `已导入 ${characters.length} 名角色。`;
        };
    }


    const aiCharacterPrompt = `按剧情给出的资料生成调查员或 NPC 的角色数据。正文之后另起一段，严格按下面的标记和 JSON 结构输出。替换示例名字、数值和技能，可在数组里放多个角色。数值用整数，只填已知或由主持人授权设定的数值。不要在块内加注释、Markdown 代码围栏或尾逗号。

<coc6_characters>
[
  {
    "name": "伊芙琳·格雷",
    "attrs": {"力量": 45, "敏捷": 65, "体质": 50, "理智": 60, "幸运": 55},
    "skills": {"侦查": 70, "聆听": 55, "闪避": 32}
  }
]
</coc6_characters>`;

    function aiCharacterStats(stats, label, character) {
        if (!stats || typeof stats !== 'object' || Array.isArray(stats)) throw new Error(`${character} 的${label}需要是 JSON 对象。`);
        return Object.fromEntries(Object.entries(stats).map(([key, value]) => {
            const name = key.trim();
            const max = ['理智', 'SAN', '幸运', 'Luck'].includes(name) ? 99 : 999;
            if (!name || name.length > 64 || ['__proto__', 'constructor', 'prototype'].includes(name)
                || !Number.isInteger(value) || value < 0 || value > max) {
                throw new Error(`${character} 的「${key}」需填写 0–${max} 的整数。`);
            }
            return [name, value];
        }));
    }

    function parseAiCharacters(message) {
        const blocks = [...message.matchAll(/<coc6_characters\s*>([\s\S]*?)<\/coc6_characters\s*>/gi)];
        if (!blocks.length) throw new Error('这个回复没有角色数据块。可以复制下方提示词，请 AI 按格式再回复。');
        const seen = new Set();
        const characters = [];
        for (const [, contents] of blocks) {
            const clean = contents.trim().replace(/^\x60{3}(?:json)?\s*\n([\s\S]*?)\n\x60{3}$/i, '$1');
            let raw;
            try {
                raw = JSON.parse(clean);
            } catch {
                throw new Error('角色块里的 JSON 格式有误，请让 AI 修正括号、引号和逗号。');
            }
            if (!Array.isArray(raw) || !raw.length) throw new Error('角色块需要是至少包含一个角色的 JSON 数组。');
            for (const entry of raw) {
                const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
                if (!safeCharacterName(name)) throw new Error('每个角色都需要一个有效的 name。');
                if (seen.has(name)) throw new Error(`角色块里出现重复的名字「${name}」。`);
                const attrs = aiCharacterStats(entry.attrs, '属性', name);
                const skills = aiCharacterStats(entry.skills, '技能', name);
                if (!Object.keys(attrs).length && !Object.keys(skills).length) throw new Error(`请至少为「${name}」填一项属性或技能。`);
                characters.push({ name, attrs, skills });
                seen.add(name);
            }
        }
        return characters;
    }

    function getAiFloor(id) {
        if (typeof getChatMessages !== 'function' || !Number.isInteger(id) || id < 0) return null;
        return getChatMessages(id, { role: 'assistant' }).find(message => message.role === 'assistant') ?? null;
    }

    function renderAiCharacterImport(container) {
        const lastId = typeof getLastMessageId === 'function' ? getLastMessageId() : -1;
        let lastAi = null;
        if (lastId >= 0 && typeof getChatMessages === 'function') {
            const replies = getChatMessages(`${Math.max(0, lastId - 39)}-${lastId}`, { role: 'assistant' });
            lastAi = replies.at(-1) ?? null;
        }
        const destination = refreshMvu(false);
        let preview = null;
        container.innerHTML = `
            <div class="split">
                <h3 class="section-label">从 AI 楼层导入角色</h3>
                <button type="button" class="btn-secondary" id="ai-import-back">返回档案</button>
            </div>
            <section class="section-card">
                <form id="ai-import-form" class="entry-form">
                    <label class="form-group"><span class="form-label">助手回复楼层号</span>
                        <input class="form-input" type="number" name="floor" min="0" ${lastId >= 0 ? `max="${lastId}"` : ''} required value="${lastAi?.message_id ?? ''}">
                    </label>
                    <p class="hint">默认读取最新的 AI 回复。可以填写其他楼层号，${destination ? '导入会写进当前聊天的 MVU 角色表。' : '导入会保存到本地角色档案。'}</p>
                    <button class="btn-primary" type="submit" ${lastId < 0 ? 'disabled' : ''}>读取并预览</button>
                </form>
                <p class="hint" id="ai-import-status" aria-live="polite"></p>
                <div id="ai-import-preview" class="entry-form" hidden></div>
            </section>
            <section class="section-card">
                <div class="split">
                    <h3 class="section-label">让 AI 按格式输出</h3>
                    <button type="button" class="btn-secondary" id="ai-copy-prompt">复制提示词</button>
                </div>
                <details><summary>查看提示词与示例</summary><pre class="result-text ai-prompt">${escapeHtml(aiCharacterPrompt)}</pre></details>
            </section>
        `;
        const form = container.querySelector('#ai-import-form');
        const status = container.querySelector('#ai-import-status');
        const area = container.querySelector('#ai-import-preview');
        const copy = container.querySelector('#ai-copy-prompt');
        container.querySelector('#ai-import-back').onclick = () => {
            state.importingCharacters = false;
            renderTabContent(true);
        };
        copy.onclick = async () => {
            try {
                await targetWin.navigator.clipboard.writeText(aiCharacterPrompt);
                copy.textContent = '已复制';
            } catch {
                status.textContent = '剪贴板不可用。展开下方示例，可以手动选择并复制。';
            }
        };
        form.elements.floor.oninput = () => {
            preview = null;
            area.hidden = true;
            status.textContent = '';
        };

        function writePreview() {
            const characters = preview.characters;
            area.hidden = false;
            area.innerHTML = `${characters.map(char => {
                const mirrored = state.characters.some(current => current.name === char.name);
                const action = preview.snapshot
                    ? mvuProfileSignature(preview.snapshot, char.name) !== null ? '已有 MVU 档案'
                        : mirrored ? '将本地档案同步到 MVU' : '新建 MVU 角色'
                    : mirrored ? '已有本地档案' : '新建本地档案';
                const stats = Object.entries(char.attrs).map(([name, value]) => `${name} ${value}`).join(' · ');
                const skills = Object.entries(char.skills).map(([name, value]) => `${name} ${value}`).join(' · ');
                return `<div class="char-list-item"><div>
                    <div class="char-item-name">${escapeHtml(char.name)}</div>
                    <div class="char-item-info">${action}</div>
                    ${stats ? `<div class="char-item-info">${escapeHtml(stats)}</div>` : ''}
                    ${skills ? `<div class="char-item-info">${escapeHtml(skills)}</div>` : ''}
                </div></div>`;
            }).join('')}
                <label class="hint"><input type="checkbox" id="ai-update-local"> 更新同名角色已提供的数值</label>
                <button class="btn-primary" type="button" id="ai-import-save">导入预览中的角色</button>`;
            area.querySelector('#ai-import-save').onclick = async event => {
                const active = preview;
                const current = getAiFloor(active.id);
                if (getAiChatId() !== active.chat || current?.message !== active.message) {
                    preview = null;
                    area.hidden = true;
                    status.textContent = '原楼层或回复已变化，请重新读取预览。';
                    return;
                }
                const allowUpdate = area.querySelector('#ai-update-local').checked;
                const latest = refreshMvu(false);
                const sameDestination = active.snapshot ? sameFloor(latest?.floor, active.snapshot.floor) : !latest;
                if (!sameDestination) {
                    preview = null;
                    area.hidden = true;
                    status.textContent = 'MVU 角色表已切换，请重新读取预览。';
                    return;
                }
                const button = event.currentTarget;
                button.disabled = true;
                try {
                    const batch = [];
                    const local = [...state.characters];
                    let added = 0;
                    let updated = 0;
                    for (const char of active.characters) {
                        const index = local.findIndex(entry => entry.name === char.name);
                        const before = mvuProfileSignature(active.snapshot, char.name);
                        if (active.snapshot) {
                            if (before !== null && !allowUpdate) continue;
                            const old = before === null && index >= 0 ? local[index] : null;
                            const profile = old
                                ? { name: char.name, attrs: { ...old.attrs, ...char.attrs }, skills: { ...old.skills, ...char.skills } }
                                : char;
                            batch.push({ char: profile, before, mergeSkills: true });
                            if (before === null) added++;
                            else updated++;
                        } else if (index < 0) {
                            const id = 'char_ai_' + (targetWin.crypto.randomUUID?.() ?? Date.now() + '_' + added);
                            local.push({ ...char, id });
                            added++;
                        } else if (allowUpdate) {
                            const old = local[index];
                            local[index] = { ...old, attrs: { ...old.attrs, ...char.attrs }, skills: { ...old.skills, ...char.skills } };
                            updated++;
                        }
                    }
                    if (batch.length) await writeMvuRoster(active.snapshot.floor, batch);
                    if (!active.snapshot && (added || updated)) {
                        if (!storeValue('coc_dice_characters', JSON.stringify(local))) throw new Error('本地存储写入失败。');
                        state.characters = local;
                    }
                    preview = null;
                    area.hidden = true;
                    const target = active.snapshot ? 'MVU' : '本地';
                    status.textContent = `已在 ${target} 新建 ${added} 名角色，更新 ${updated} 名。`;
                } catch (error) {
                    status.textContent = error.message || '角色导入失败。';
                } finally {
                    button.disabled = false;
                }
            };
        }

        form.onsubmit = event => {
            event.preventDefault();
            preview = null;
            area.hidden = true;
            try {
                const id = form.elements.floor.valueAsNumber;
                const reply = getAiFloor(id);
                if (typeof reply?.message !== 'string') throw new Error('该楼层没有可读取的 AI 回复。');
                const characters = parseAiCharacters(reply.message);
                preview = { id, chat: getAiChatId(), message: reply.message, characters, snapshot: refreshMvu(false) };
                status.textContent = `楼层 ${id}，读取到 ${characters.length} 名角色。`;
                writePreview();
            } catch (error) {
                status.textContent = error.message;
            }
        };
    }

    function getAiChatId() {
        return typeof SillyTavern !== 'undefined' ? SillyTavern.getCurrentChatId?.() : undefined;
    }


    const attributesFromMvu = {
        STR: '力量', CON: '体质', SIZ: '体型', DEX: '敏捷',
        APP: '外貌', INT: '智力', POW: '意志', EDU: '教育'
    };
    const mvuFields = [
        { key: 'HP', label: '生命值 HP', step: 1, limit: '_最大HP' },
        { key: 'MP', label: '魔力 MP', step: 1, limit: '_最大MP' },
        { key: 'SAN', label: '理智 SAN', step: 1, max: 99 },
        { key: 'Luck', label: '幸运 Luck', step: 1, max: 99 },
        { key: 'CP', label: '战技气力 CP', step: 10, max: 200 },
        { key: '好人卡数量', label: '好人卡数量', step: 1 },
        { key: '醉酒度', label: '醉酒度', step: 1, max: 100 },
        { key: '尤利安欠账米拉', label: '尤利安欠账米拉', step: 50 }
    ];
    const sanDraft = { id: '', manual: false, die: '50', onSuccess: '0', onFailure: '2' };
    const mvuState = { snapshot: null, signature: null, role: '', busy: false, notice: '', job: 0, subscriptions: [] };
    let chatRevision = 0;

    function numericStat(value) {
        if (typeof value === 'number') return Number.isFinite(value) ? value : null;
        if (typeof value !== 'string' || !value.trim()) return null;
        const number = Number(value);
        return Number.isFinite(number) ? number : null;
    }

    function currentFloor() {
        if (typeof getLastMessageId !== 'function' || typeof getChatMessages !== 'function'
            || typeof SillyTavern === 'undefined' || typeof SillyTavern.getCurrentChatId !== 'function') return null;
        const chat = SillyTavern.getCurrentChatId();
        const id = getLastMessageId();
        if (!chat || !Number.isInteger(id) || id < 0) return null;
        const swipe = getChatMessages(id, { include_swipes: true })[0]?.swipe_id;
        return { revision: chatRevision, chat, id, swipe: swipe ?? 0 };
    }


    function sameFloor(first, second) {
        return Boolean(first && second && first.chat === second.chat && first.id === second.id
            && first.swipe === second.swipe && first.revision === second.revision
            && first.headId === second.headId && first.headSwipe === second.headSwipe);
    }

    function readMvuSnapshot() {
        if (typeof runtime.Mvu === 'undefined' || typeof runtime.Mvu.getMvuData !== 'function') return null;
        const head = currentFloor();
        if (!head) return null;

        function readAt(id, swipe) {
            const options = { type: 'message', message_id: id };
            const data = runtime.Mvu.getMvuData(options);
            const roles = data?.stat_data?.角色;
            if (!roles || typeof roles !== 'object' || Array.isArray(roles)) return null;
            const entries = Object.entries(roles).filter(([, role]) => role && typeof role === 'object' && !Array.isArray(role));
            const floor = { ...head, id, swipe, headId: head.id, headSwipe: head.swipe };
            return { floor, options, data, roles: Object.fromEntries(entries) };
        }

        const latest = readAt(head.id, head.swipe);
        if (latest) return latest;
        // 回复或发言尚未附带变量时，从当前分支向上定位最近的角色表。
        for (let end = head.id - 1; end >= 0; end -= 80) {
            const start = Math.max(0, end - 79);
            const rows = getChatMessages(start === end ? start : `${start}-${end}`, { include_swipes: true });
            for (const row of rows.slice().reverse()) {
                const swipe = row.swipe_id ?? 0;
                if (!row.swipes_data?.[swipe]?.stat_data?.角色) continue;
                const previous = readAt(row.message_id, swipe);
                if (previous) return previous;
            }
        }
        return null;
    }

    function refreshMvu(redraw = true) {
        let snapshot = null;
        try {
            snapshot = readMvuSnapshot();
        } catch (error) {
            console.warn('调查员骰盅：读取 MVU 变量失败。', error);
        }
        const signature = snapshot ? JSON.stringify([snapshot.floor, snapshot.roles, snapshot.data.stat_data.跑团状态]) : null;
        const changed = signature !== mvuState.signature;
        mvuState.snapshot = snapshot;
        mvuState.signature = signature;
        const status = shadow.getElementById('panel-sync-status');
        if (changed && status && !status.hidden) status.textContent = formatMvuSyncStatus(snapshot);
        if (changed && redraw && !panelEl.classList.contains('hidden')) {
            const busyEditing = state.currentTab === 'chars' && (state.editingChar || state.importingCharacters);
            if (!busyEditing && state.currentTab !== 'settings') renderTabContent();
        }
        return snapshot;
    }

    function effectiveCharacters() {
        const liveCharacters = Object.entries(mvuState.snapshot?.roles ?? {}).map(([name, role]) => mvuCharacter(name, role));
        const names = new Set(liveCharacters.map(char => char.name));
        return [...liveCharacters, ...state.characters.filter(char => !names.has(char.name))];
    }

    function mvuCharacter(name, role) {
        function numbers(object) {
            return Object.entries(object ?? {}).flatMap(([key, value]) => {
                const number = numericStat(value);
                return number === null ? [] : [[key, number]];
            });
        }
        const attrs = Object.fromEntries(numbers(role.属性).map(([key, value]) => [Object.hasOwn(attributesFromMvu, key) ? attributesFromMvu[key] : key, value]));
        if (numericStat(role.SAN) !== null) attrs['理智'] = numericStat(role.SAN);
        if (numericStat(role.Luck) !== null) attrs['幸运'] = numericStat(role.Luck);
        return { id: 'mvu:' + name, name, attrs, skills: Object.fromEntries(numbers(role.技能)), mvu: true };
    }

    function safeCharacterName(name) {
        return name && name.length <= 80 && !['__proto__', 'constructor', 'prototype'].includes(name);
    }

    function mvuProfileSignature(snapshot, name) {
        const roles = snapshot?.roles;
        return roles && Object.hasOwn(roles, name) ? JSON.stringify(roles[name]) : null;
    }

    function latestMvuForWrite(floor) {
        if (mvuState.busy) throw new Error('正在写入 MVU，请稍候。');
        if (typeof runtime.Mvu === 'undefined' || typeof runtime.Mvu.replaceMvuData !== 'function') throw new Error('MVU 当前不可写入。');
        if (runtime.Mvu.isDuringExtraAnalysis?.()) throw new Error('MVU 正在解析当前楼层，请稍后重试。');
        const latest = readMvuSnapshot();
        if (!sameFloor(latest?.floor, floor)) throw new Error('聊天楼层或分支已切换，请刷新后重新操作。');
        return latest;
    }

    async function replaceMvuSnapshot(latest, updated) {
        mvuState.busy = true;
        try {
            await runtime.Mvu.replaceMvuData(updated, latest.options);
        } finally {
            mvuState.busy = false;
            refreshMvu(false);
        }
    }

    async function writeMvuRoster(floor, changes) {
        const latest = latestMvuForWrite(floor);
        const updated = structuredClone(latest.data);
        const roles = updated.stat_data.角色;
        for (const { char, before, mergeSkills } of changes) {
            if (!safeCharacterName(char.name)) throw new Error('请输入有效的角色名。');
            if (mvuProfileSignature(latest, char.name) !== before) {
                throw new Error(`「${char.name}」的数据已变化，请同步角色后重新操作。`);
            }
            const previous = Object.hasOwn(roles, char.name) ? roles[char.name] : {};
            const attrs = { ...previous.属性 };
            const skills = mergeSkills ? { ...previous.技能, ...char.skills } : { ...char.skills };
            const role = { ...previous, 属性: attrs, 技能: skills };
            for (const [key, value] of Object.entries(char.attrs)) {
                if (key === '理智' || key === 'SAN') {
                    role.SAN = Math.max(0, Math.min(99, value));
                    applyDerivedMvuState(char.name, role, 'SAN');
                } else if (key === '幸运' || key === 'Luck') {
                    role.Luck = Math.max(0, Math.min(99, value));
                } else {
                    const code = Object.keys(attributesFromMvu).find(name => attributesFromMvu[name] === key);
                    const attr = code && !Object.hasOwn(attrs, key) ? code : key;
                    Object.defineProperty(attrs, attr, { value, enumerable: true, writable: true, configurable: true });
                }
            }
            Object.defineProperty(roles, char.name, { value: role, enumerable: true, writable: true, configurable: true });
        }
        await replaceMvuSnapshot(latest, updated);
    }

    function formatMvuSyncStatus(snapshot) {
        return snapshot
            ? `已从第 ${snapshot.floor.id} 楼同步 ${Object.keys(snapshot.roles).length} 名角色。`
            : '当前聊天没有可用的 MVU 角色表。';
    }

    function syncRolePanel() {
        mvuState.notice = formatMvuSyncStatus(refreshMvu(false));
        const status = shadow.getElementById('panel-sync-status');
        status.textContent = mvuState.notice;
        status.hidden = false;
        const editing = state.currentTab === 'chars' && (state.editingChar || state.importingCharacters);
        if (!editing) renderTabContent();
    }

    function applyDerivedMvuState(name, role, field) {
        if (name !== '尤利安' && name !== '希尔') return;
        const first = name === '尤利安';
        if (field === 'SAN' && Object.hasOwn(role, '_理智状态')) {
            if (role.SAN === 0) role._理智状态 = '永久疯狂';
            else if (first) role._理智状态 = role.SAN <= 30 ? '精神濒危' : role.SAN <= 48 ? '心神不定' : '神志清醒';
            else role._理智状态 = role.SAN <= 35 ? '防线动摇' : role.SAN <= 60 ? '眼神凝重' : '理智稳固';
        }
        if ((field === 'HP' || field === '醉酒度') && Object.hasOwn(role, '状态标签') && numericStat(role.HP) !== null) {
            const hp = Number(role.HP);
            if (first) role.状态标签 = hp === 0 ? '重伤昏迷' : hp <= 5 ? '濒死挂彩' : Number(role.醉酒度) >= 50 ? '微醺脸红' : '精力充沛';
            else role.状态标签 = hp === 0 ? '魔力枯竭昏迷' : hp <= 4 ? '畏寒虚弱' : '冷静优雅';
        }
    }

    async function writeMvuField(floor, name, field, before, amount) {
        const latest = latestMvuForWrite(floor);
        if (!Object.hasOwn(latest.roles, name)) throw new Error('当前角色已不存在，请同步角色。');
        const role = latest.roles[name];
        if (numericStat(role[field.key]) !== before) throw new Error('变量已经变化，请刷新或重新检定。');

        const fallback = name === '尤利安' ? { HP: 15, MP: 12 } : name === '希尔' ? { HP: 10, MP: 15 } : {};
        const max = field.max ?? numericStat(role[field.limit]) ?? fallback[field.key] ?? Number.MAX_SAFE_INTEGER;
        const next = Math.max(0, Math.min(Math.max(0, max), Math.trunc(before + amount)));
        if (next === before) return next;
        const updated = structuredClone(latest.data);
        const updatedRole = updated.stat_data.角色[name];
        updatedRole[field.key] = next;
        applyDerivedMvuState(name, updatedRole, field.key);
        await replaceMvuSnapshot(latest, updated);
        return next;
    }

    function bindMvuSync() {
        if (typeof eventOn !== 'function') return;
        const schedule = () => {
            targetWin.clearTimeout(mvuState.job);
            mvuState.job = targetWin.setTimeout(() => refreshMvu(), 100);
        };
        const listen = (event, handler = schedule) => {
            if (typeof event === 'string') mvuState.subscriptions.push(eventOn(event, handler));
        };
        if (typeof tavern_events !== 'undefined') {
            for (const key of ['CHAT_CHANGED', 'CHAT_DELETED', 'CHAT_CREATED']) {
                listen(tavern_events[key], () => {
                    chatRevision += 1;
                    mvuState.notice = '';
                    refreshMvu();
                    schedule();
                });
            }
            for (const key of ['MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_DELETED',
                'MESSAGE_SWIPE_DELETED', 'GENERATION_ENDED']) {
                listen(tavern_events[key]);
            }
        }
        const whenReady = async () => {
            if (typeof runtime.Mvu === 'undefined' && typeof waitGlobalInitialized === 'function') {
                await waitGlobalInitialized('Mvu');
            }
            if (listeners.signal.aborted || typeof runtime.Mvu === 'undefined') return;
            listen(runtime.Mvu.events?.VARIABLE_INITIALIZED);
            listen(runtime.Mvu.events?.VARIABLE_UPDATE_ENDED);
            listen(runtime.Mvu.events?.BEFORE_MESSAGE_UPDATE);
            refreshMvu();
        };
        whenReady().catch(error => console.warn('调查员骰盅：MVU 初始化失败。', error));
    }

    function sanValue(char) {
        const value = numericStat(char.attrs['理智'] ?? char.attrs.SAN);
        return value === null ? null : Math.max(0, Math.min(99, Math.trunc(value)));
    }

    function renderSanTab(container) {
        const characters = effectiveCharacters().filter(char => sanValue(char) !== null);
        if (!characters.some(char => char.id === sanDraft.id)) sanDraft.id = characters[0]?.id ?? '';
        if (!characters.length) {
            container.innerHTML = '<p class="hint">当前没有包含理智值的角色档案。</p><div id="roll-result-area" aria-live="polite"></div>';
            return;
        }
        const selected = characters.find(char => char.id === sanDraft.id);
        container.innerHTML = `
            <section class="section-card">
                <h3 class="section-label">理智检定 SAN</h3>
                <form id="san-form" class="entry-form">
                    <label class="form-group"><span class="form-label">检定角色</span>
                        <select class="form-input" name="id">${characters.map(char =>
                            `<option value="${escapeHtml(char.id)}" ${char.id === selected.id ? 'selected' : ''}>
                                ${escapeHtml(char.name)} · SAN ${sanValue(char)} · ${char.mvu ? 'MVU' : '本地'}
                            </option>`).join('')}</select>
                    </label>
                    <div class="field-grid">
                        <label class="form-group ${sanDraft.manual ? '' : 'full'}"><span class="form-label">骰点来源</span>
                            <select class="form-input" name="method"><option value="auto">自动掷 1D100</option>
                                <option value="manual" ${sanDraft.manual ? 'selected' : ''}>手填骰点</option>
                            </select>
                        </label>
                        <label class="form-group" id="san-die-field" ${sanDraft.manual ? '' : 'hidden'}><span class="form-label">骰点（1–100）</span>
                            <input class="form-input" name="die" type="number" min="1" max="100" value="${escapeHtml(sanDraft.die)}" ${sanDraft.manual ? 'required' : 'disabled'}>
                        </label>
                        <label class="form-group"><span class="form-label">成功时损失</span>
                            <input class="form-input" name="onSuccess" required value="${escapeHtml(sanDraft.onSuccess)}" placeholder="如 0">
                        </label>
                        <label class="form-group"><span class="form-label">失败时损失</span>
                            <input class="form-input" name="onFailure" required value="${escapeHtml(sanDraft.onFailure)}" placeholder="如 1d6">
                        </label>
                    </div>
                    <p class="hint">骰点 ≤ 当前 SAN 即成功。损失可填固定值或骰式，例如 0 / 1d6。</p>
                    <button class="btn-primary" type="submit">进行 SAN 检定</button>
                </form>
            </section>
            <div id="roll-result-area" aria-live="polite"></div>
        `;
        const form = container.querySelector('#san-form');
        form.oninput = event => {
            const input = event.target;
            if (Object.hasOwn(sanDraft, input.name)) sanDraft[input.name] = input.value;
            input.setCustomValidity('');
        };
        form.elements.method.onchange = () => {
            sanDraft.manual = form.elements.method.value === 'manual';
            const field = container.querySelector('#san-die-field');
            field.hidden = !sanDraft.manual;
            field.previousElementSibling.classList.toggle('full', !sanDraft.manual);
            form.elements.die.disabled = !sanDraft.manual;
            form.elements.die.required = sanDraft.manual;
        };
        form.onsubmit = event => {
            event.preventDefault();
            for (const input of [form.elements.onSuccess, form.elements.onFailure]) {
                if (!parseDiceExpression(input.value)) {
                    input.setCustomValidity('请输入固定损失值或有效骰式，例如 0、2 或 1d6。');
                    input.reportValidity();
                    return;
                }
            }
            refreshMvu(false);
            const char = effectiveCharacters().find(entry => entry.id === form.elements.id.value);
            const before = char ? sanValue(char) : null;
            if (before === null) {
                renderSanTab(container);
                const area = container.querySelector('#roll-result-area');
                area.textContent = '已切换楼层或角色，请重新选择检定对象。';
                area.classList.add('result-error');
                return;
            }
            const die = sanDraft.manual ? form.elements.die.valueAsNumber : rollDie(100);
            const success = die <= before && before > 0;
            const lossRoll = evaluateDiceExpression(success ? form.elements.onSuccess.value : form.elements.onFailure.value);
            const loss = Math.max(0, lossRoll.total);
            const after = Math.max(0, before - loss);
            const detail = /d/i.test(lossRoll.expression) ? `（${describeExpression(lossRoll)}）` : '';
            const text = `【SAN 检定】${char.name} · 1D100 = ${die} / ${before}【${success ? '成功' : '失败'}】\n理智损失 ${loss}${detail} · SAN ${before} → ${after}`;
            state.results.san = { title: '理智检定', text, san: {
                id: char.id, name: char.name, before, after, loss, mvu: char.mvu,
                floor: mvuState.snapshot?.floor, applied: false, pending: false
            } };
            renderResult(container, true);
        };
        renderResult(container);
    }

    async function applySanLoss(result) {
        const san = result.san;
        if (san.applied || san.pending || san.before === san.after) return '';
        san.pending = true;
        try {
            if (san.mvu) {
                const field = mvuFields.find(item => item.key === 'SAN');
                await writeMvuField(san.floor, san.name, field, san.before, -san.loss);
            } else {
                const char = state.characters.find(entry => entry.id === san.id);
                if (!char || sanValue(char) !== san.before) throw new Error('角色理智已变化，请重新检定。');
                const key = Object.hasOwn(char.attrs, '理智') ? '理智' : 'SAN';
                char.attrs[key] = san.after;
                saveCharacters();
            }
            san.applied = true;
            return san.mvu ? '已扣减并写入 MVU' : '已保存到角色档案';
        } finally {
            san.pending = false;
        }
    }

    function renderMvuTab(container) {
        const snapshot = mvuState.snapshot;
        const roles = Object.keys(snapshot?.roles ?? {});
        if (!roles.includes(mvuState.role)) mvuState.role = roles[0] ?? '';
        const role = snapshot?.roles[mvuState.role];
        const overview = snapshot?.data.stat_data.跑团状态;
        const rows = role ? mvuFields.filter(field => numericStat(role[field.key]) !== null) : [];
        const mvuSource = snapshot
            ? `第 ${snapshot.floor.id} 楼 · 分支 ${snapshot.floor.swipe + 1}`
            : '当前楼层没有可用的 MVU 角色变量。';
        container.innerHTML = `
            <section class="section-card">
                <div class="split"><h3 class="section-label">聊天楼层变量</h3>
                    <button type="button" class="btn-secondary" id="mvu-refresh">刷新</button></div>
                <p class="hint">${mvuSource}</p>
                ${overview ? `<p class="hint">${['当前场景', '探索阶段', '全队米拉', '战术连结等级']
                    .filter(key => overview[key] !== undefined).map(key => `${key} ${escapeHtml(overview[key])}`).join(' · ')}</p>` : ''}
                <p class="hint" id="mvu-notice" aria-live="polite">${escapeHtml(mvuState.notice)}</p>
            </section>
            ${role ? `<section class="section-card">
                <label class="form-group"><span class="form-label">角色</span><select class="form-input" id="mvu-role">
                    ${roles.map(name => `<option ${name === mvuState.role ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
                </select></label>
                ${role.状态标签 || role._理智状态 ? `<p class="hint">${escapeHtml([role.状态标签, role._理智状态].filter(Boolean).join(' · '))}</p>` : ''}
                ${rows.map(field => `<div class="stat-line">
                    <span>${field.label}</span><div class="stat-control">
                        <button class="btn-icon" type="button" data-mvu-key="${field.key}" data-direction="-1" aria-label="减少${field.label}" ${mvuState.busy ? 'disabled' : ''}>−</button>
                        <strong class="number">${numericStat(role[field.key])}</strong>
                        <button class="btn-icon" type="button" data-mvu-key="${field.key}" data-direction="1" aria-label="增加${field.label}" ${mvuState.busy ? 'disabled' : ''}>+</button>
                    </div></div>`).join('')}
                <p class="hint">使用加减按钮直接写回当前楼层的这项变量。</p>
            </section>` : ''}
        `;
        container.querySelector('#mvu-refresh').onclick = () => {
            mvuState.notice = refreshMvu(false) ? '已读取当前楼层的变量。' : '';
            renderMvuTab(container);
        };
        const picker = container.querySelector('#mvu-role');
        if (!picker) return;
        picker.onchange = () => {
            mvuState.role = picker.value;
            mvuState.notice = '';
            renderMvuTab(container);
        };
        container.querySelectorAll('[data-mvu-key]').forEach(button => {
            button.onclick = async () => {
                const field = rows.find(item => item.key === button.dataset.mvuKey);
                const name = picker.value;
                const before = numericStat(role[field.key]);
                container.querySelectorAll('[data-mvu-key]').forEach(control => { control.disabled = true; });
                let notice;
                try {
                    const next = await writeMvuField(snapshot.floor, name, field, before, Number(button.dataset.direction) * field.step);
                    notice = next === before ? `${field.label} 已到边界（${next}）。` : `${name} · ${field.label} ${before} → ${next}`;
                } catch (error) {
                    notice = error.message || '写入 MVU 失败。';
                    refreshMvu(false);
                }
                if (!sameFloor(snapshot.floor, mvuState.snapshot?.floor)) return;
                mvuState.notice = notice;
                if (state.currentTab === 'mvu') renderMvuTab(container);
            };
        });
    }


    function mountComposerLauncher() {
        const launcher = targetDoc.createElement('button');
        launcher.id = 'st-coc6-composer-launcher';
        launcher.type = 'button';
        launcher.className = 'qr--button menu_button interactable';
        launcher.textContent = '跑团';
        launcher.title = '打开或收起调查员骰盅';
        launcher.style.cssText = 'width:auto;min-height:28px;padding:3px 10px;white-space:nowrap;font:inherit;';
        launcher.setAttribute('aria-expanded', String(!panelEl.classList.contains('hidden')));
        launcher.addEventListener('click', togglePanel, { signal: listeners.signal });

        const group = targetDoc.createElement('div');
        group.className = 'qr--buttons flex-container flexGap5';
        group.append(launcher);

        const fallbackRow = targetDoc.createElement('div');
        fallbackRow.id = 'st-coc6-composer-row';
        fallbackRow.style.cssText = 'display:flex;justify-content:center;align-items:center;flex:0 0 100%;order:1;padding:2px 4px;';
        let frame = 0;

        function placeLauncher() {
            frame = 0;
            const composer = targetDoc.getElementById('send_form');
            if (!composer) return;

            const visibleBar = [...composer.querySelectorAll('[id="qr--bar"]')].find(bar =>
                !bar.hidden && targetWin.getComputedStyle(bar).display !== 'none');
            if (visibleBar) {
                if (group.parentElement !== visibleBar) {
                    visibleBar.append(group);
                    fallbackRow.remove();
                    placeWidgets();
                }
                return;
            }

            if (group.parentElement !== fallbackRow) fallbackRow.append(group);
            if (fallbackRow.parentElement !== composer) {
                const inputRow = composer.querySelector(':scope > #nonQRFormItems, :scope > #send_textarea');
                composer.insertBefore(fallbackRow, inputRow ?? composer.firstChild);
                placeWidgets();
            }
        }

        const observer = new targetWin.MutationObserver(mutations => {
            if (frame) return;
            const composer = targetDoc.getElementById('send_form');
            if (group.isConnected && composer && !mutations.some(mutation =>
                mutation.target === composer || composer.contains(mutation.target))) return;
            frame = targetWin.requestAnimationFrame(placeLauncher);
        });
        observer.observe(targetDoc.body, {
            childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style']
        });
        placeLauncher();

        return () => {
            if (frame) targetWin.cancelAnimationFrame(frame);
            observer.disconnect();
            group.remove();
            fallbackRow.remove();
        };
    }


    const removeLauncher = mountComposerLauncher();
    if (typeof getScriptButtons === 'function' && typeof replaceScriptButtons === 'function') {
        const buttons = getScriptButtons();
        const retained = buttons.filter(button => button.name !== '显隐跑团面板' && button.name !== '跑团');
        if (retained.length !== buttons.length) replaceScriptButtons(retained);
    }
    container.disposeCocDice = () => {
        listeners.abort();
        sizeObserver.disconnect();
        targetWin.clearTimeout(mvuState.job);
        for (const subscription of mvuState.subscriptions) subscription?.stop?.();
        removeLauncher();
        window.removeEventListener('pagehide', container.disposeCocDice);
        container.remove();
    };
    window.addEventListener('pagehide', container.disposeCocDice, { once: true });
    bindMvuSync();
}
