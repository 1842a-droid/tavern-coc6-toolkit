export function mountDice(runtime) {
    const { getChatMessages, getLastMessageId, getButtonEvent, eventOn, appendInexistentScriptButtons, waitGlobalInitialized, tavern_events, SillyTavern } = runtime;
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
        '黄铜机巧': { id: 'brass', dark: true, subtitle: '拉丝铜、表盘与镀金按钮', colors: ['#2e261e','#3b2c21','#513d2a','#f1c786','#fbebce','#d3bc98','#5d4228','#c4dfa7','#ffba9a','#e4bbd9'] }
    };
    const designColors = ['--bg-main','--bg-card','--bg-hover','--primary','--text-main','--text-muted','--primary-light','--success','--danger','--crit'];
    for (const [title, design] of Object.entries(themeDesigns)) {
        THEMES[title] = Object.fromEntries(designColors.map((key, index) => [key, design.colors[index]]));
    }

    function themeIsDark(theme) {
        return theme === '黑夜' || Boolean(themeDesigns[theme]?.dark);
    }

    function themeDesignCards() {
        return Object.entries(themeDesigns).map(([title, design]) => {
            const active = title === state.currentTheme;
            const [paper, card, , accent, ink] = design.colors;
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
    max-height: min(720px, calc(100dvh - 16px));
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
    background: #ead2cb var(--garden-asset) center 57% / cover;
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
.edition-card[data-style="brass"] .edition-preview { background: linear-gradient(130deg,#493419,#d0a35d 42%,#443019 43%,#261f17 58%,#8a663a); border: 3px double #ba8a4e; }
.edition-card[data-style="brass"] .edition-preview::after { border-radius: 100%; width: 22px; height: 22px; background: #5e4127; border: 3px double #e0b477; }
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
    background: linear-gradient(90deg,#f4e9df90 0%,#f4e9df36 51%,transparent 74%),
                #ead8cf var(--garden-asset) center 50% / cover;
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

/* Brass. Machined collars, cable-brown body and instrument dials. */
:host([data-design="brass"]) { font-family:"IBM Plex Mono","Microsoft YaHei",monospace; --line:#c89a565f; --lift:0 19px 50px #201510a8; }
:host([data-design="brass"]) .panel { border:4px double #b78749; border-radius:17px; background:#342519; }
:host([data-design="brass"]) .panel-header {
    color:#fde5bb;
    background:radial-gradient(circle at 6px 7px,#cfab68 0 2px,transparent 3px) top left/18px 18px no-repeat,
               radial-gradient(circle at 12px 7px,#cfab68 0 2px,transparent 3px) top right/18px 18px no-repeat,
               linear-gradient(158deg,#4f3623 9%,#7a5732 43%,#3b2a1e 45%,#2e241c);
    border-bottom:3px double #bc9455;
}
:host([data-design="brass"]) .panel-title-badge { color:#e6bc81; }
:host([data-design="brass"]) :is(.title-mark,.float-ball) {
    border:4px double #e6b977; color:#f4deb4; background:repeating-conic-gradient(from 0deg,#3e2c1c 0deg 12deg,#5c4226 12deg 24deg); border-radius:50%;
}
:host([data-design="brass"]) :is(.close-btn,.panel-sync-btn) { color:#ffdf9b; background:linear-gradient(#684727,#34271c); border:1px solid #c09156; }
:host([data-design="brass"]) .nav-tabs { background:#3d2b1f; border-color:#a27644; }
:host([data-design="brass"]) .nav-tab { border:1px solid #97744770; background:#4e3620; color:#e2c89d; }
:host([data-design="brass"]) .nav-tab.active { color:#2e220e; background:linear-gradient(#f0cc8b,#b98b4f); border-color:#dcb778; box-shadow: inset 0 -2px #8d6539; }
:host([data-design="brass"]) .panel-body {
    background:radial-gradient(circle at 7% -10%,#85654039,transparent 45%),repeating-linear-gradient(110deg,#86582d17 0 1px,transparent 1px 4px),#2e261e;
}
:host([data-design="brass"]) .skill-btn { border-radius:4px 13px 13px 4px; background:linear-gradient(#513b29,#3a2c22); }
:host([data-design="brass"]) .btn-primary { color:#302010; background:linear-gradient(#e6c287,#bb8f4c); box-shadow:inset 0 -2px #8a6336,0 2px 2px #170f0b; }
:host([data-design="brass"]) .result-card { border:3px double #b88b52; background:#3d2c20; }
:host { --garden-asset: url("data:image/jpeg;base64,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"); }`;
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
        place(panelEl, positions.get(panelEl) ?? {
            left: Math.max(8, targetWin.innerWidth - panelEl.offsetWidth - 18),
            top: Math.max(8, Math.min(targetWin.innerHeight * .14, targetWin.innerHeight - panelEl.offsetHeight - 8))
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
            gesture.dragged = true;
            element.classList.add('dragging');
            place(element, { left: gesture.left + dx, top: gesture.top + dy });
        }

        function finish(event) {
            if (event.pointerId !== gesture?.id) return;
            if (event.type === 'pointerup') move(event);
            suppressClick = gesture.dragged || event.type !== 'pointerup';
            if (gesture.dragged) {
                const { left, top } = element.getBoundingClientRect();
                positions.set(element, { left, top });
                storeValue(positionKeys.get(element), JSON.stringify({ left, top }));
            }
            gesture = null;
            element.classList.remove('dragging');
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
            if (!suppressClick || event.detail === 0) onClick();
            suppressClick = false;
        });
    }

    function setPanelOpen(open) {
        panelEl.classList.toggle('hidden', !open);
        ballEl.setAttribute('aria-expanded', String(open));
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
        if (!parsed) return null;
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
                <label class="section-label" for="custom-dice-input">自由投骰</label>
                <div class="custom-roll-box">
                    <input class="input-field" id="custom-dice-input" name="expression" required placeholder="如 2d6+1d4+2" value="${escapeHtml(state.expression)}">
                    <button class="btn-primary" type="submit">投掷</button>
                </div>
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
        form.onsubmit = event => {
            event.preventDefault();
            const result = evaluateDiceExpression(form.elements.expression.value);
            if (!result) {
                form.elements.expression.setCustomValidity('请输入有效的骰式，如 1d100 或 2d6+1d4+2，最多 50 颗骰。');
                form.elements.expression.reportValidity();
                return;
            }
            showSingleResult(`【投骰】${describeExpression(result)}`, container, '自由投骰');
        };
        container.querySelectorAll('.skill-btn').forEach(button => {
            button.onclick = () => {
                const { name, type } = button.dataset;
                const lines = characters.filter(char => selection.has(char.id)).map(char => {
                    const value = Object.hasOwn(char[type], name) ? char[type][name] : undefined;
                    return char.mvu && numericStat(value) === null
                        ? { name: char.name, level: '未录入', badgeClass: '' }
                        : { name: char.name, ...rollCoc6(value) };
                });
                const text = [`【COC6 检定】${name}`, ...lines.map(line => `${line.name} · ${line.roll === undefined ? line.level : describeCheck(line)}`)].join('\n');
                state.results.roll = { title: name, lines, text };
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
        const details = result.lines
            ? result.lines.map(line => `<div class="result-row"><span>${escapeHtml(line.name)}</span>
                <div>${line.roll === undefined ? '' : `<span class="number">${line.roll} / ${line.target}</span>`}<span class="badge-res ${line.badgeClass}">${line.level}</span></div></div>`).join('')
            : `<p class="result-text">${escapeHtml(result.text)}</p>`;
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
                <div class="edition-grid">${themeDesignCards()}</div>
            </section>
            <section class="section-card">
                <h3 class="section-label">经典配色</h3>
                <div class="theme-grid">${Object.keys(THEMES).filter(theme => !Object.hasOwn(themeDesigns, theme)).map(theme => `<button type="button"
                    class="theme-card ${state.currentTheme === theme ? 'active' : ''}" data-theme="${theme}"
                    aria-pressed="${state.currentTheme === theme}">${theme}</button>`).join('')}</div>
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
                state.currentTheme = button.dataset.theme;
                storeValue('coc_dice_theme', state.currentTheme);
                panelEl.classList.toggle('dark', themeIsDark(state.currentTheme));
                updateThemeStyle();
                renderSettingsTab(container);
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


    if (typeof appendInexistentScriptButtons === 'function') {
        appendInexistentScriptButtons([{ name: '显隐跑团面板', visible: true }]);
    }
    let buttonListener;
    if (typeof eventOn === 'function' && typeof getButtonEvent === 'function') {
        buttonListener = eventOn(getButtonEvent('显隐跑团面板'), togglePanel);
    }
    container.disposeCocDice = () => {
        listeners.abort();
        sizeObserver.disconnect();
        targetWin.clearTimeout(mvuState.job);
        for (const subscription of mvuState.subscriptions) subscription?.stop?.();
        buttonListener?.stop?.();
        window.removeEventListener('pagehide', container.disposeCocDice);
        container.remove();
    };
    window.addEventListener('pagehide', container.disposeCocDice, { once: true });
    bindMvuSync();
}

export function mountMobileTools(runtime) {
    const { getChatMessages, getLastMessageId, getButtonEvent, eventOn, appendInexistentScriptButtons, waitGlobalInitialized, tavern_events, SillyTavern } = runtime;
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
}
