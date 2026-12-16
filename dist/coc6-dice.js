function mountDice(runtime, { mount = null } = {}) {
    const { getChatMessages, getLastMessageId, eventOn, waitGlobalInitialized, tavern_events, SillyTavern, getScriptButtons, replaceScriptButtons } = runtime;
    const WIDGET_ID = 'st-coc6-dice-widget';
    const standalone = mount !== null;

    // 默认预设角色数据
    const DEFAULT_CHARACTERS = [
        {
            id: 'char_default_1',
            name: '亚瑟·霍姆斯',
            attrs: {
                '力量': 10, '敏捷': 13, '意志': 14, '体质': 11,
                '外貌': 12, '体型': 13, '智力': 15, '教育': 16,
                '理智': 70, '幸运': 60
            },
            skills: {
                '侦查': 70, '聆听': 65, '图书馆使用': 75,
                '说服': 60, '心理学': 70, '潜行': 50,
                '闪避': 32, '手枪': 55, '格斗': 50
            },
            info: { '属性刻度': '六版原值' }
        }
    ];

    const THEMES = {};

    // 宿主环境处理
    let targetDoc = mount?.ownerDocument ?? document;
    let targetWin = targetDoc.defaultView;
    try {
        if (!standalone && window.parent && window.parent.document) {
            targetDoc = window.parent.document;
            targetWin = window.parent;
        }
    } catch (e) {
        console.warn('跨域限制，使用本窗口。');
    }


    const themeGroups = [
        ['mystery', '调查与旧物'],
        ['night', '夜色与深渊'],
        ['east', '和风与东方'],
        ['daily', '手账日常'],
        ['mascot', '角色贴纸']
    ];
    const themeDesigns = {
        '档案': { id: 'archive', group: 'mystery', dark: false, colors: ['#f7f3ea','#efe8da','#e6dcc8','#8a5a2b','#2f2720','#6a5b4d','#eadfc9','#2f5e44','#953236','#5f4479'] },
        '旧报馆': { id: 'gazette', group: 'mystery', colors: ['#f4efe3','#ece5d5','#e2d8c3','#843e2d','#34271f','#5e4d3e','#e8dcc6','#3b603f','#883827','#64476f'] },
        '密大图书馆': { id: 'library', group: 'mystery', colors: ['#f6f3ec','#ede7dc','#e2d9c9','#6b4a2f','#2e2620','#665a4e','#e6dccb','#36614a','#8f3a32','#5d4a7a'] },
        '黑色侦探': { id: 'noir', group: 'mystery', dark: true, colors: ['#1c1c1e','#252527','#303033','#c94a4a','#ecebe7','#a8a6a0','#3a2b2c','#8fc9a3','#ff9a8f','#c9b2e6'] },
        '装饰艺术': { id: 'deco', group: 'mystery', colors: ['#f8f5ee','#efeadf','#e4ddcd','#9a7a3a','#1f1d1a','#5f594f','#ebe2cc','#2f5f4a','#8f3434','#5c4a7c'] },
        '电报局': { id: 'telegram', group: 'mystery', colors: ['#f6f4ec','#eeebdf','#e3dfcf','#8a6a1c','#28261f','#615d51','#ece4c8','#33604a','#93382f','#5e4b78'] },
        '航海日志': { id: 'logbook', group: 'mystery', colors: ['#f5f2ea','#ebe7db','#dfdac9','#2f5a73','#24303a','#56636b','#dde5e6','#2f6250','#963a33','#5d4f80'] },
        '炼金手稿': { id: 'alchemy', group: 'mystery', colors: ['#f6f2e8','#ede7d8','#e2d9c4','#3f6b5e','#2c2620','#645a4c','#dfe4d6','#356349','#8c3b2e','#644a78'] },

        '深海声呐': { id: 'sonar', group: 'night', dark: true, colors: ['#0c1f27','#122b35','#183842','#91dece','#d6ecea','#9fbfc2','#1b4048','#9ee5b8','#ffb2a0','#dab9f5'] },
        '雨夜霓虹': { id: 'neon-rain', group: 'night', dark: true, colors: ['#172327','#1e2d31','#27393d','#ff9f9a','#e4efec','#adc3c0','#3e3439','#9cddbb','#ffadb4','#ebb5ee'] },
        '银河': { id: 'orbit', group: 'night', dark: true, colors: ['#17172a','#20203a','#2b2b4a','#b3a7fa','#ecebf8','#b9b7d6','#33305a','#99e0ce','#ffadbc','#e0adfa'] },
        '极光雪原': { id: 'aurora', group: 'night', dark: true, colors: ['#151c24','#1c252f','#25303b','#8fd6c4','#e8eef2','#a9b7c2','#22383d','#9ee5b8','#ffb0a8','#c9b5f2'] },
        '塔罗牌': { id: 'tarot', group: 'night', dark: true, colors: ['#2a2430','#352d3b','#433848','#e5bf86','#f6ecdc','#d2c2bd','#4f3f4e','#acd4a6','#ffafa2','#e4b8e8'] },
        '像素街机': { id: 'pixel', group: 'night', dark: true, colors: ['#221d2b','#2c2538','#3a3149','#f6d765','#f3eef6','#c9bfd4','#463b58','#a6d97f','#ff99a6','#efb3ed'] },

        '绯玉园': { id: 'garden', group: 'east', colors: ['#f6efe6','#ecefe7','#e0e7dc','#8b3d3b','#263833','#536760','#e8d9d2','#316956','#8e382e','#6c4b84'] },
        '水墨': { id: 'ink', group: 'east', colors: ['#f5f2e9','#eeebe0','#e4e1d5','#35443a','#232820','#535b50','#e0e5d9','#29543e','#8a3d30','#63467c'] },
        '和纸 · 青海波': { id: 'washi', group: 'east', colors: ['#f7f5f0','#efece4','#e5e0d4','#2e4a6b','#24282e','#5a5e64','#dfe3ea','#36614c','#a83a2f','#5f4c7a'] },
        '樱吹雪': { id: 'sakura', group: 'east', colors: ['#fbf8f7','#f5efee','#ecdfe0','#a84a63','#3d2a2f','#6e5a5f','#f2dde2','#3a6650','#a83a3e','#6a4f86'] },
        '枯山水': { id: 'zen', group: 'east', colors: ['#f4f3ef','#ebe9e3','#dfdcd3','#4f5a4c','#2a2c28','#5e605a','#e1e3da','#3b6249','#94413a','#5f5079'] },
        '朱漆鸟居': { id: 'torii', group: 'east', colors: ['#f9f6f1','#f1ece4','#e7dfd3','#b23a2a','#2b2421','#655a52','#f1dcd5','#36614b','#a0302a','#5f4a7a'] },
        '夏祭灯笼': { id: 'matsuri', group: 'east', dark: true, colors: ['#1b1f2b','#232838','#2d3346','#e0574a','#efe9df','#b5b1a8','#3a2f38','#9ed8b0','#ff9f92','#cdb6ef'] },

        '奶油邮局手账': { id: 'post-journal', group: 'daily', label: '奶油邮戳', colors: ['#fbf7ee','#f5eee1','#ecdfc9','#a45931','#45302a','#77594c','#f0dcc4','#35654b','#9c3a33','#6a5486'] },
        '晴日信箱': { id: 'sun-letter', group: 'daily', label: '晴空来信', colors: ['#fbfaf5','#f3f2e8','#e9e7d6','#245889','#26374a','#536273','#e1e9f1','#2b6754','#a0383d','#5e5593'] },
        '花海': { id: 'flora', group: 'daily', colors: ['#fbf8fa','#f4eef3','#ebe1ea','#803d79','#45324a','#6f5a72','#ecdbe8','#3c6956','#9a394d','#6f5199'] },
        '森林标本': { id: 'herbarium', group: 'daily', colors: ['#f3f4ec','#eaede2','#dfe4d3','#426145','#2b3529','#58654f','#dbe3cb','#38664d','#94463b','#665785'] },
        '野餐格纹': { id: 'picnic', group: 'daily', colors: ['#fbf8f3','#f3eee6','#e9e1d4','#a8403a','#3a2a24','#6f5c52','#f0dfd8','#3f6a45','#a83a33','#6a4f85'] },
        '苏打汽水': { id: 'soda', group: 'daily', colors: ['#f7fbfa','#edf4f2','#e0ebe8','#2f7f75','#1f3a37','#4f6c68','#d8ebe7','#2f7a5a','#c8475a','#6f56a8'] },
        '复古掌机': { id: 'handheld', group: 'daily', label: '红白游戏机', colors: ['#fcf8f2','#f5ede4','#eadace','#a22b2d','#3b2b29','#73524b','#f2d9cd','#32674e','#982e2a','#724d7e'] },

        '动森 · 岛屿日常': { id: 'island', group: 'mascot', colors: ['#f8f6ec','#f0eee0','#e6e5d0','#507247','#33402c','#5c6a4f','#dfe6c8','#35654b','#8e443b','#68558a'] },
        '玉桂狗 · 云朵咖啡': { id: 'cloud-cafe', group: 'mascot', colors: ['#f8fbfd','#eef4f8','#e1ebf2','#457eaa','#27465f','#557083','#d9e8f3','#346953','#91465b','#685d9b'] },
        '自嘲熊 · 涂鸦信纸': { id: 'comic', group: 'mascot', colors: ['#fdfaf5','#f5efe6','#ece2d4','#393d42','#292d31','#5d544f','#f1dccb','#385e50','#a04638','#665478'] },
        '布丁狗 · 焦糖布丁': { id: 'pudding', group: 'mascot', colors: ['#fdf9ee','#f7f0de','#efe4c6','#99592f','#4e3221','#735a43','#f1dfb8','#41674f','#9c3d32','#6d5483'] }
    };
    const legacyThemes = {
        '白天': '晴日信箱', '薄荷': '森林标本', '芋泥': '花海', '西柚': '野餐格纹', '黑夜': '深海声呐',
        '奶油': '布丁狗 · 焦糖布丁', '天蓝': '玉桂狗 · 云朵咖啡', '淡粉': '花海', '青粉': '苏打汽水'
    };
    const designColors = ['--bg-main','--bg-card','--bg-hover','--primary','--text-main','--text-muted','--primary-light','--success','--danger','--crit'];
    for (const [title, design] of Object.entries(themeDesigns)) {
        THEMES[title] = Object.fromEntries(designColors.map((key, index) => [key, design.colors[index]]));
    }

    function themeIsDark(theme) {
        return Boolean(themeDesigns[theme]?.dark);
    }

    function themeDesignCards(group) {
        return Object.entries(themeDesigns).filter(([, design]) => design.group === group).map(([title, design]) => {
            const active = title === state.currentTheme;
            const [paper, card, , accent, ink] = designColors.map(key => THEMES[title][key]);
            return `<button type="button" class="theme-card edition-card ${active ? 'active' : ''}" data-theme="${title}"
                data-style="${design.id}" aria-pressed="${active}"
                style="--edition-bg:${paper};--edition-card:${card};--edition-ink:${ink};--edition-accent:${accent}">
                <span class="edition-preview" aria-hidden="true"></span><span class="edition-name">${design.label ?? title}</span>
            </button>`;
        }).join('');
    }

    // 异形外框：九宫格 SVG 当作 border-image，边段可以平铺。
    function buildFrameCss() {
        const svg = (size, body) => 'url("data:image/svg+xml,' + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`) + '")';
        const N = 72;
        const rectP = i => `M${i} ${i}H${N - i}V${N - i}H${i}Z`;
        const ring = (a, b) => `M${a} ${a}H${N - a}V${N - a}H${a}Z M${b} ${b}V${N - b}H${N - b}V${b}Z`;
        const concave = (i, r) => `M${i + r} ${i}H${N - i - r}A${r} ${r} 0 0 0 ${N - i} ${i + r}V${N - i - r}A${r} ${r} 0 0 0 ${N - i - r} ${N - i}H${i + r}A${r} ${r} 0 0 0 ${i} ${N - i - r}V${i + r}A${r} ${r} 0 0 0 ${i + r} ${i}Z`;
        const chamfer = (i, c) => `M${i + c} ${i}H${N - i - c}L${N - i} ${i + c}V${N - i - c}L${N - i - c} ${N - i}H${i + c}L${i} ${N - i - c}V${i + c}Z`;
        const notch = (i, k) => `M${i + k} ${i}H${N - i - k}V${i + k}H${N - i}V${N - i - k}H${N - i - k}V${N - i}H${i + k}V${N - i - k}H${i}V${i + k}H${i + k}Z`;
        const noise = (t, seed) => .5 + .26 * Math.sin(Math.PI * t / 12 + seed) + .16 * Math.sin(Math.PI * t / 4 + seed * 2) + .08 * Math.sin(Math.PI * t * 5 / 12 + seed * 3);
        const wave = (t, period) => .5 - .5 * Math.cos(2 * Math.PI * t / period);
        function edge(base, offset, step = 1.5) {
            const pts = [];
            const f = t => base + offset(t);
            for (let x = 0; x <= N; x += step) pts.push([x, f(x)]);
            for (let y = 0; y <= N; y += step) pts.push([N - f(y), y]);
            for (let x = N; x >= 0; x -= step) pts.push([x, N - f(x)]);
            for (let y = N; y >= 0; y -= step) pts.push([f(y), y]);
            return 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z';
        }
        const at = [6, 18, 30, 42, 54, 66];
        const perSide = fn => at.flatMap(c => [fn(c, 0, 'top'), fn(c, N, 'bottom'), fn(0, c, 'left'), fn(N, c, 'right')]).join('');
        const corners = fn => [[0, 0, 0], [N, 0, 90], [N, N, 180], [0, N, 270]].map(([x, y, r]) => fn(x, y, r)).join('');
        const sparkle = (cx, cy, r, fill) => `<path d="M${cx} ${cy - r}Q${cx + 1} ${cy - 1} ${cx + r} ${cy}Q${cx + 1} ${cy + 1} ${cx} ${cy + r}Q${cx - 1} ${cy + 1} ${cx - r} ${cy}Q${cx - 1} ${cy - 1} ${cx} ${cy - r}Z" fill="${fill}"/>`;
        const steps = [12,0, 60,0, 60,4, 68,4, 68,12, 72,12, 72,60, 68,60, 68,68, 60,68, 60,72, 12,72, 12,68, 4,68, 4,60, 0,60, 0,12, 4,12, 4,4, 12,4];
        const stepPath = 'M' + steps.reduce((out, v, i) => out + (i % 2 ? ' ' : (i ? 'L' : '')) + v, '') + 'Z';
        const scaled = k => `transform="translate(36 36) scale(${k}) translate(-36 -36)"`;
        const bubbles = [[5, 12, 1.6], [13, 8, 2.6], [19, 15, 1.2]];

        const frames = {
            archive: { w: 11, repeat: 'round', body: `<path d="M0 0H58L72 14V72H0Z" fill="#d6bb8c"/>
                <path d="${rectP(12)}" fill="none" stroke="#8a6a43" stroke-width="1.3" stroke-dasharray="4 2"/>
                <path d="${rectP(23)}" fill="none" stroke="#9c7a50" stroke-width="2"/>
                <path d="M58 0V14H72Z" fill="#b39058"/><path d="M58 0L72 14" stroke="#7d5f3b"/>` },
            gazette: { w: 11, repeat: 'round', body: `<path d="${edge(0, t => 2.4 * noise(t, 1) + (Math.round(t / 1.5) % 2 ? 1.1 : 0), 1.5)}" fill="#efe6d1"/>
                <path d="${rectP(13)}" fill="none" stroke="#5a4636" stroke-width="1.3"/><path d="${rectP(16.5)}" fill="none" stroke="#5a4636" stroke-width=".6"/>` },
            library: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" fill="#5e3f2a"/>
                <path d="${rectP(5)} ${rectP(10)} ${rectP(15)}" fill="none" stroke="#3e281a" stroke-width=".9"/>
                <path d="${rectP(7.5)} ${rectP(12.5)}" fill="none" stroke="#8a6342" stroke-width=".6"/>
                <path d="${rectP(20.5)}" fill="none" stroke="#c9a45c" stroke-width="1.3"/>
                ${corners((x, y, r) => `<g transform="rotate(${r} ${x} ${y}) translate(${x} ${y})"><path d="M0 0H22L0 22Z" fill="#c4a05a"/><path d="M21 1L1 21" stroke="#f2d99a" stroke-width=".8"/><circle cx="6" cy="6" r="1.8" fill="#7c5d27"/></g>`)}` },
            noir: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" fill="#d6d2c9"/>
                <path d="${rectP(19.5)}" fill="none" stroke="#8f8a80" stroke-width=".8"/>
                ${corners((x, y, r) => `<g transform="rotate(${r} ${x} ${y}) translate(${x} ${y})"><path d="M0 0H21L0 21Z" fill="#141416"/><path d="M3 16L16 3" stroke="#ffffff38"/></g>`)}` },
            deco: { w: 12, repeat: 'stretch', body: `<path d="${stepPath}" fill="#1d1b18"/>
                <path d="${stepPath}" ${scaled(.87)} fill="none" stroke="#c9a85a" stroke-width="1.5"/>
                <path d="${stepPath}" ${scaled(.75)} fill="none" stroke="#c9a85a" stroke-width=".8"/>
                ${corners((x, y, r) => `<g transform="rotate(${r} ${x} ${y}) translate(${x} ${y})"><path d="M14 14L19 14L14 19Z" fill="#c9a85a"/></g>`)}` },
            telegram: { w: 11, repeat: 'round', body: `<mask id="h"><rect width="72" height="72" fill="#fff"/>${at.map(y => `<circle cx="7" cy="${y}" r="2.3"/><circle cx="65" cy="${y}" r="2.3"/>`).join('')}</mask>
                <rect width="72" height="72" fill="#efe8d0" mask="url(#h)"/>
                <path d="M13 0V72M59 0V72" stroke="#b8ab84" stroke-width=".8" stroke-dasharray="2 2"/>
                <path d="M0 5H72M0 67H72" stroke="#3a3527" stroke-width=".8"/>
                <path d="${rectP(18)}" fill="none" stroke="#3a3527" stroke-width=".8"/>` },
            logbook: { w: 12, repeat: 'round', body: `<defs><pattern id="r" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#c4a675"/><path d="M-1 1L1 -1M-1 5L5 -1M3 5L5 3" stroke="#7d6139" stroke-width="1.1"/></pattern></defs>
                <rect width="72" height="72" rx="9" fill="#efeadc"/>
                <rect x="6.5" y="6.5" width="59" height="59" rx="6" fill="none" stroke="url(#r)" stroke-width="7"/>
                <rect x="3" y="3" width="66" height="66" rx="9" fill="none" stroke="#7d6139" stroke-width=".7"/>
                <rect x="10" y="10" width="52" height="52" rx="3" fill="none" stroke="#7d6139" stroke-width=".7"/>
                <path d="${rectP(17)}" fill="none" stroke="#2f5a73" stroke-width=".9"/>` },
            alchemy: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" rx="3" fill="#ece4cf"/>
                <path d="${rectP(4)}" fill="none" stroke="#7a3b2e" stroke-width="1.2"/><path d="${rectP(8.5)}" fill="none" stroke="#3f6b5e" stroke-width=".8"/>
                ${[[8, 8], [64, 8], [8, 64], [64, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ece4cf" stroke="#7a3b2e"/><path d="M${x} ${y - 4.2}L${x + 3.7} ${y + 2.2}H${x - 3.7}Z" fill="none" stroke="#3f6b5e" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1" fill="#7a3b2e"/>`).join('')}` },
            sonar: { w: 12, repeat: 'round', body: `<path d="${chamfer(0, 12)}" fill="#0b2630"/>
                <path d="${chamfer(4, 9)}" fill="none" stroke="#6fc4bd" stroke-width="1.4"/>
                <path d="${rectP(16)}" fill="none" stroke="#2c6c72" stroke-width=".6"/>
                <path d="M36 4v6M36 62v6M4 36h6M62 36h6M30 4v3M42 4v3M30 65v3M42 65v3M4 30h3M4 42h3M65 30h3M65 42h3" stroke="#6fc4bd"/>` },
            'neon-rain': { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" rx="4" fill="#142226"/>
                <path d="M7 22V60Q7 65 12 65H60Q65 65 65 60V12Q65 7 60 7H22" fill="none" stroke="#ff9f9a" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>
                <path d="M7 22V60Q7 65 12 65H60Q65 65 65 60V12Q65 7 60 7H22" fill="none" stroke="#ffd0cb" stroke-width="1.7" stroke-linecap="round"/>
                <path d="M13 7H16M7 13V16" stroke="#8ff0e0" stroke-width="1.7" stroke-linecap="round"/>` },
            orbit: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" rx="12" fill="#1c1b35"/>
                <rect x="4" y="4" width="64" height="64" rx="9" fill="none" stroke="#8c7ed0" stroke-width="1.2"/>
                <rect x="9" y="9" width="54" height="54" rx="5" fill="none" stroke="#5b4f9a" stroke-width=".8"/>
                ${[[7, 7], [65, 7], [7, 65], [65, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#1c1b35"/>${sparkle(x, y, 6, '#eee1ac')}`).join('')}
                ${sparkle(36, 4, 2, '#c9bfff')}${sparkle(36, 68, 2, '#c9bfff')}${sparkle(4, 36, 2, '#c9bfff')}${sparkle(68, 36, 2, '#c9bfff')}` },
            aurora: { w: 12, repeat: 'round', body: `<path d="${chamfer(0, 8)}" fill="#18212b"/>
                <path d="${chamfer(5, 6)}" fill="none" stroke="#8fb7c4" stroke-opacity=".8"/>
                ${[[9, 9], [63, 9], [9, 63], [63, 63]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#18212b"/><path d="M${x} ${y - 6}v12M${x - 6} ${y}h12M${x - 4.2} ${y - 4.2}l8.4 8.4M${x + 4.2} ${y - 4.2}l-8.4 8.4" stroke="#dff2f7" stroke-linecap="round"/>`).join('')}` },
            tarot: { w: 12, repeat: 'stretch', body: `<path d="${notch(0, 7)}" fill="#2a2230"/>
                <path d="${notch(4, 6)}" fill="none" stroke="#d8b26e" stroke-width="1.4"/>
                <path d="${notch(8.5, 5)}" fill="none" stroke="#d8b26e" stroke-opacity=".7" stroke-width=".7"/>
                ${[[15, 15], [57, 15], [15, 57], [57, 57]].map(([x, y]) => `<path d="M${x} ${y - 4.5}L${x + 4.5} ${y}L${x} ${y + 4.5}L${x - 4.5} ${y}Z" fill="#e5bf86"/>`).join('')}` },
            pixel: { size: 36, s: 12, w: 12, repeat: 'stretch', body: `<g shape-rendering="crispEdges"><path d="M6 0H30V3H33V6H36V30H33V33H30V36H6V33H3V30H0V6H3V3H6Z" fill="#b7a3dd"/>
                <path d="M6 3H30V6H33V30H30V33H6V30H3V6H6Z" fill="#2a2236"/>
                <path d="M7 7h3v3h-3zM26 7h3v3h-3zM7 26h3v3h-3zM26 26h3v3h-3z" fill="#f6d765"/></g>` },
            garden: { w: 12, repeat: 'stretch', body: `<path d="${concave(0, 14)}" fill="#f4ebe1"/>
                <path d="${concave(4, 11)}" fill="none" stroke="#6d927f" stroke-width="1.6"/>
                <path d="${concave(8.5, 8)}" fill="none" stroke="#b2534c"/>
                ${[[0, 0], [72, 0], [0, 72], [72, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#8b3d3b"/>`).join('')}` },
            ink: { w: 12, repeat: 'round', body: `<path d="${edge(.5, t => 3 * noise(t, .3))}" fill="#efece1"/>
                <path fill-rule="evenodd" fill="#2b302b" fill-opacity=".86" d="${edge(5.5, t => 3 * noise(t, 2.1))} ${edge(10.5, t => 2.4 * noise(t, 4.4))}"/>
                <path d="${rectP(17)}" fill="none" stroke="#2b302b" stroke-opacity=".3" stroke-width=".7"/>` },
            sakura: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" rx="6" fill="#fbf2f3"/>
                <path d="${rectP(5)}" fill="none" stroke="#d89aa8"/><path d="${rectP(9)}" fill="none" stroke="#e7bcc6" stroke-width=".6"/>
                ${[[9, 9], [63, 9], [9, 63], [63, 63]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#fbf2f3"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${(x + 3.6 * Math.cos((a - 90) * Math.PI / 180)).toFixed(2)}" cy="${(y + 3.6 * Math.sin((a - 90) * Math.PI / 180)).toFixed(2)}" rx="2.3" ry="3.3" transform="rotate(${a} ${(x + 3.6 * Math.cos((a - 90) * Math.PI / 180)).toFixed(2)} ${(y + 3.6 * Math.sin((a - 90) * Math.PI / 180)).toFixed(2)})" fill="#f2b3c3"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.4" fill="#b0506a"/>`).join('')}` },
            zen: { w: 12, repeat: 'round', body: `<rect width="72" height="72" fill="#6b5d4f"/>
                <path d="${rectP(3.5)} ${rectP(7.5)}" fill="none" stroke="#4a3f35" stroke-width=".9"/>
                <path fill-rule="evenodd" d="${ring(11, 25)}" fill="#e9e6dd"/>
                <path d="${rectP(14.5)} ${rectP(17.5)} ${rectP(20.5)}" fill="none" stroke="#c9c4b6" stroke-width=".7"/>` },
            torii: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" fill="#b23a2a"/><rect width="72" height="4" fill="#2b2421"/>
                <path d="${rectP(9)}" fill="none" stroke="#e8b9a8" stroke-width=".8"/><path d="${rectP(14)}" fill="#f9f6f1"/>
                ${corners((x, y, r) => `<g transform="rotate(${r} ${x} ${y}) translate(${x} ${y})"><path d="M0 0H9V3H3V9H0Z" fill="#c9a24a"/></g>`)}` },
            matsuri: { w: 12, repeat: 'round', body: `<rect width="72" height="72" rx="4" fill="#232838"/>
                <path d="${rectP(6)}" fill="none" stroke="#8a8fa8" stroke-width=".6"/>
                ${perSide((x, y) => { const c = v => Math.min(Math.max(v, 6), 66); const red = (x + y) % 24 === 6; return `<ellipse cx="${c(x)}" cy="${c(y)}" rx="2.6" ry="3.4" fill="${red ? '#e0574a' : '#f3e6c8'}"/>`; })}
                <path d="${rectP(15)}" fill="none" stroke="#e0574a" stroke-opacity=".7" stroke-width=".6"/>` },
            washi: { w: 11, repeat: 'round', body: `<defs><pattern id="w" width="12" height="12" patternUnits="userSpaceOnUse">${[[0, 0], [12, 0], [6, 6], [0, 12], [12, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#2e4a6b"/><circle cx="${x}" cy="${y}" r="4.4" fill="none" stroke="#f4f1ea" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="#f4f1ea" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1" fill="#f4f1ea"/>`).join('')}</pattern></defs>
                <rect width="72" height="72" fill="#f4f1ea"/><path fill-rule="evenodd" d="${ring(2, 12)}" fill="url(#w)"/>
                <path d="${rectP(15.5)}" fill="none" stroke="#b5483c" stroke-width=".8"/>` },
            'post-journal': { w: 11, repeat: 'round', body: `<mask id="m"><rect width="72" height="72" fill="#fff"/>${perSide((x, y) => `<circle cx="${x}" cy="${y}" r="3.6"/>`)}</mask>
                <rect width="72" height="72" fill="#fffaf0" mask="url(#m)"/>
                <path d="${rectP(12)}" fill="none" stroke="#b7714a" stroke-width="1.2"/><path d="${rectP(16)}" fill="none" stroke="#d9b08f" stroke-width=".6"/>` },
            'sun-letter': { w: 11, repeat: 'round', body: `<defs><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#fffdf6"/>
                <path d="M-10 14L14 -10M-10 38L38 -10M22 30L30 22" stroke="#c4463f" stroke-width="5.6"/><path d="M-10 26L26 -10M10 30L30 10" stroke="#2d5f95" stroke-width="5.6"/></pattern></defs>
                <rect width="72" height="72" rx="4" fill="#fffdf6"/><path fill-rule="evenodd" d="${ring(2, 13)}" fill="url(#p)"/>
                <path d="${rectP(16.5)}" fill="none" stroke="#2d5f95" stroke-width=".8"/>` },
            flora: { w: 12, repeat: 'round', body: `${perSide((x, y) => `<circle cx="${Math.min(Math.max(x, 6), 66)}" cy="${Math.min(Math.max(y, 6), 66)}" r="6.6" fill="#b07aa6"/>`)}
                ${perSide((x, y) => `<circle cx="${Math.min(Math.max(x, 6), 66)}" cy="${Math.min(Math.max(y, 6), 66)}" r="5.4" fill="#f8eef6"/>`)}
                <rect x="6" y="6" width="60" height="60" fill="#f8eef6"/>
                <path d="${rectP(15)}" fill="none" stroke="#c99abd" stroke-width="1.2" stroke-dasharray="2 2"/>
                ${[[6, 6], [66, 6], [6, 66], [66, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#d9a441"/>`).join('')}` },
            herbarium: { w: 12, repeat: 'stretch', body: `<rect width="72" height="72" fill="#eef0e2"/>
                <path d="${rectP(16)}" fill="none" stroke="#6f8a62"/><path d="${rectP(19)}" fill="none" stroke="#6f8a62" stroke-opacity=".4" stroke-width=".6"/>
                ${[[11, 11, -45], [61, 11, 45], [11, 61, 45], [61, 61, -45]].map(([x, y, r]) => `<rect x="-14" y="-4.5" width="28" height="9" transform="translate(${x} ${y}) rotate(${r})" fill="#e3d4a6" fill-opacity=".92" stroke="#c4b07e" stroke-width=".6"/>`).join('')}` },
            picnic: { w: 14, repeat: 'round', body: `<defs><pattern id="g" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fffaf3"/><rect width="6" height="12" fill="#c8483e" fill-opacity=".5"/><rect width="12" height="6" fill="#c8483e" fill-opacity=".5"/></pattern></defs>
                <rect width="72" height="72" rx="6" fill="url(#g)"/><path d="${rectP(14)}" fill="#fbf8f3"/>
                <path d="${rectP(14)}" fill="none" stroke="#a8403a" stroke-width="1.2"/><path d="${rectP(18)}" fill="none" stroke="#a8403a" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="3 3"/>` },
            soda: { w: 12, repeat: 'round', body: `<rect width="72" height="72" rx="14" fill="#dff1ec"/>
                <rect x="5" y="5" width="62" height="62" rx="10" fill="none" stroke="#9ed3c8" stroke-width="1.2"/>
                ${[0, 24, 48].flatMap(o => bubbles.flatMap(([a, b, r]) => [[o + a, b], [o + a, N - b], [b, o + a], [N - b, o + a]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".75" stroke="#7cc7ba" stroke-width=".6"/>`))).join('')}
                <path d="M61 3Q62 9 58 12M61 3Q64 9 65 13" stroke="#4d7a3c" fill="none"/><circle cx="57.5" cy="14" r="3.2" fill="#d0475a"/><circle cx="65" cy="15" r="3.2" fill="#bd3a4e"/>` },
            island: { w: 12, repeat: 'round', body: `<path d="${edge(0, t => 3 * wave(t, 12))}" fill="#eadfbe"/>
                <path d="${edge(8, t => 2 * wave(t, 24))}" fill="none" stroke="#86aa66" stroke-width="3"/>
                <path d="${rectP(17)}" fill="none" stroke="#c2a774" stroke-width=".8"/>` },
            'cloud-cafe': { w: 12, repeat: 'round', body: `${perSide((x, y) => { const c = v => Math.min(Math.max(v, 7), 65); const r = ((x + y) % 24 === 6) ? 7 : 5.6; return `<circle cx="${c(x)}" cy="${c(y)}" r="${r + 1.4}" fill="#a8cbe4"/>`; })}
                ${perSide((x, y) => { const c = v => Math.min(Math.max(v, 7), 65); const r = ((x + y) % 24 === 6) ? 7 : 5.6; return `<circle cx="${c(x)}" cy="${c(y)}" r="${r}" fill="#fff"/>`; })}
                <rect x="7" y="7" width="58" height="58" fill="#fff"/><rect x="15.5" y="15.5" width="41" height="41" rx="5" fill="none" stroke="#cfe2f0"/>` },
            comic: { w: 11, repeat: 'round', body: `<path d="${edge(.5, t => 1.6 * noise(t, .8))}" fill="#fffdf8"/>
                <path d="${edge(3.5, t => 1.4 * noise(t, 3.1))}" fill="none" stroke="#23282c" stroke-width="2"/>
                <path d="${edge(7, t => 1.2 * noise(t, 5.3))}" fill="none" stroke="#23282c" stroke-width=".8"/>`, shadow: 'drop-shadow(4px 4px 0 #23282c)' },
            pudding: { w: 12, repeat: 'round', body: `<rect width="72" height="72" rx="10" fill="#fff4d6"/>
                <path d="M0 10Q0 0 10 0H62Q72 0 72 10V11H0Z" fill="#8f5228"/>
                ${[0, 24, 48].map(o => `<path d="M${o + 4} 10v7a3 3 0 0 0 6 0v-7zM${o + 15} 10v4a2.5 2.5 0 0 0 5 0v-4z" fill="#8f5228"/>`).join('')}
                <path d="M4 22V63Q4 68 9 68H63Q68 68 68 63V22" fill="none" stroke="#c48a4e" stroke-width="1.2"/>` }
        };
        return Object.entries(frames).map(([id, frame]) => {
            const size = frame.size ?? N;
            const slice = frame.s ?? size / 3;
            const image = svg(size, frame.body.replace(/\s*\n\s*/g, ''));
            return `:host([data-design="${id}"]) .panel { border:${frame.w}px solid transparent; border-radius:0; border-image:${image} ${slice} / ${frame.w}px ${frame.repeat}; background-clip:padding-box; box-shadow:none; filter:${frame.shadow ?? 'var(--frame-shadow)'}; }
.edition-card[data-style="${id}"] .edition-preview { border:6px solid transparent; border-radius:0; border-image:${image} ${slice} / 6px ${frame.repeat}; background-clip:padding-box; }`;
        }).join('\n');
    }


    const oldContainer = targetDoc.getElementById(WIDGET_ID);
    if (oldContainer?.disposeCocDice) oldContainer.disposeCocDice();
    else oldContainer?.remove();

    const state = {
        characters: loadCharacters(),
        currentTheme: localStorage.getItem('coc_dice_theme') || '档案',
        showBall: localStorage.getItem('coc_dice_show_ball') !== 'false',
        ballSize: Math.min(80, Math.max(32, Number(localStorage.getItem('coc_dice_ball_size')) || 48)),
        selectedCharIds: [],
        currentTab: 'roll',
        editingChar: null,
        importingCharacters: false,
        characterNotice: '',
        expression: '1d100',
        rollCount: 1,
        edition: localStorage.getItem('coc_dice_rules_edition') === '7' ? '7' : '6',
        checkDifficulty: 1,
        checkModifier: 0,
        results: {},
        combat: loadCombat()
    };
    if (legacyThemes[state.currentTheme]) state.currentTheme = legacyThemes[state.currentTheme];
    if (!Object.hasOwn(THEMES, state.currentTheme)) state.currentTheme = '档案';
    state.selectedCharIds = [state.characters[0].id];

    // ===== 调查员车卡 =====
    const baseAttributes = [
        { key: 'STR', name: '力量', dice: '3d6' }, { key: 'CON', name: '体质', dice: '3d6' },
        { key: 'POW', name: '意志', dice: '3d6' }, { key: 'DEX', name: '敏捷', dice: '3d6' },
        { key: 'APP', name: '外貌', dice: '3d6' }, { key: 'SIZ', name: '体型', dice: '2d6+6' },
        { key: 'INT', name: '智力', dice: '2d6+6' }, { key: 'EDU', name: '教育', dice: '3d6+3' }
    ];

    function isBaseAttribute(name) {
        return baseAttributes.some(attr => attr.name === name || attr.key === name);
    }

    function usesNativeAttributes(char) {
        return char?.info?.['属性刻度'] === '六版原值';
    }

    function attributeCheckTarget(char, name, value) {
        return usesNativeAttributes(char) && isBaseAttribute(name) && numericStat(value) !== null ? Number(value) * 5 : value;
    }

    function attributePoints(char, name, value) {
        // 无刻度标记的旧档案和 MVU 沿用原来的判断方式。
        const percentile = char?.info?.['属性刻度'] === '七版百分值' || char?.info?.['原始属性'] || value > 21;
        return value !== null && isBaseAttribute(name) && !usesNativeAttributes(char) && percentile ? value / 5 : value;
    }
    const coc6Skills = {
        '会计': 10, '人类学': 1, '考古学': 1, '艺术': 5, '天文学': 1, '议价': 5, '生物学': 1, '化学': 1,
        '攀爬': 40, '隐藏': 15, '手艺': 5, '信用评级': 15, '克苏鲁神话': 0, '乔装': 1, '闪避': 'DEX*2',
        '汽车驾驶': 20, '电气维修': 10, '话术': 5, '急救': 30, '地质学': 1, '躲藏': 10, '历史': 20,
        '跳跃': 25, '法律': 5, '图书馆使用': 25, '聆听': 25, '锁匠': 1, '武术': 1, '机械维修': 20,
        '医学': 5, '博物学': 10, '导航': 10, '神秘学': 5, '操作重型机械': 1, '外语': 1, '母语': 'EDU*5',
        '说服': 15, '药学': 1, '摄影': 10, '物理': 1, '驾驶': 1, '精神分析': 1, '心理学': 5, '骑术': 5,
        '潜行': 10, '侦查': 25, '游泳': 25, '投掷': 25, '追踪': 10,
        '拳击': 50, '擒抱': 25, '头锤': 10, '踢击': 25, '手枪': 20, '步枪': 25, '霰弹枪': 30, '冲锋枪': 15, '机枪': 15
    };
    const coc6Occupations = {
        '私家侦探': ['话术', '法律', '图书馆使用', '锁匠', '心理学', '侦查', '摄影', '手枪'],
        '记者': ['艺术', '历史', '图书馆使用', '母语', '说服', '心理学', '摄影', '话术'],
        '医生': ['急救', '外语', '医学', '心理学', '生物学', '药学', '信用评级', '精神分析'],
        '大学教授': ['图书馆使用', '外语', '母语', '说服', '心理学', '信用评级', '历史', '考古学'],
        '古董商': ['会计', '议价', '艺术', '历史', '图书馆使用', '外语', '侦查', '信用评级'],
        '警探': ['话术', '法律', '聆听', '心理学', '侦查', '手枪', '擒抱', '躲藏'],
        '作家': ['艺术', '历史', '图书馆使用', '博物学', '神秘学', '外语', '母语', '心理学'],
        '士兵': ['攀爬', '闪避', '急救', '躲藏', '聆听', '潜行', '步枪', '机械维修'],
        '神职人员': ['会计', '历史', '图书馆使用', '聆听', '外语', '说服', '心理学', '信用评级'],
        '运动员': ['攀爬', '闪避', '跳跃', '骑术', '游泳', '投掷', '拳击', '擒抱'],
        '艺术家': ['艺术', '手艺', '历史', '摄影', '心理学', '外语', '侦查', '话术'],
        '考古学家': ['考古学', '人类学', '历史', '图书馆使用', '导航', '外语', '侦查', '攀爬'],
        '自定义': []
    };
    const coc7Skills = {
        '会计': 5, '人类学': 1, '估价': 5, '考古学': 1, '艺术': 5, '取悦': 15, '攀爬': 20, '信用评级': 0,
        '克苏鲁神话': 0, '乔装': 5, '闪避': 'DEX/2', '汽车驾驶': 20, '电气维修': 10, '话术': 5, '格斗': 25,
        '手枪': 20, '步枪/霰弹枪': 25, '冲锋枪': 15, '机枪': 10, '急救': 30, '历史': 5, '恐吓': 15,
        '跳跃': 20, '法律': 5, '图书馆使用': 20, '聆听': 20, '锁匠': 1, '机械维修': 10, '医学': 1,
        '博物学': 10, '导航': 10, '神秘学': 5, '操作重型机械': 1, '外语': 1, '母语': 'EDU',
        '说服': 10, '驾驶': 1, '精神分析': 1, '心理学': 10, '骑术': 5, '科学': 1, '妙手': 10,
        '侦查': 25, '潜行': 20, '生存': 10, '游泳': 20, '投掷': 20, '追踪': 10
    };
    const creator = { drafts: {}, filter: 'mine', notice: '' };

    // 支持 3d6、2d6+6、3d6*5 这类写法。
    function rollFormula(formula) {
        const match = /^(.*?)(?:\s*[*×xX]\s*(\d+))?$/.exec(String(formula).trim());
        const expression = match?.[1].trim().replace(/^\((.+)\)$/, '$1');
        const parsed = expression && parseDiceExpression(expression);
        if (!parsed) return null;
        const result = rollExpression(parsed);
        const times = Number(match[2] || 1);
        const total = result.total * times;
        return { total, text: times === 1 ? describeExpression(result) : `${formula} = (${result.detail}) × ${times} = ${total}` };
    }

    function newCreatorDraft() {
        const edition = state.edition;
        const attrs = Object.fromEntries(baseAttributes.map(({ key, dice }) => {
            const formula = edition === '6' ? dice : ['SIZ', 'INT', 'EDU'].includes(key) ? '(2d6+6)*5' : '3d6*5';
            return [key, { dice: formula, value: rollFormula(formula).total }];
        }));
        if (edition === '7') attrs.Luck = { dice: '3d6*5', value: rollFormula('3d6*5').total };
        return { edition, name: '', occupation: '', age: 25, occupationPoints: null, attrs, custom: [], extraSkills: {}, alloc: {}, log: [] };
    }

    function creatorDerived(draft) {
        const v = key => draft.attrs[key].value;
        const strSiz = v('STR') + v('SIZ');
        const sanMax = Math.max(0, 99 - skillTotal(draft, '克苏鲁神话'));
        if (draft.edition === '7') {
            const build = strSiz <= 64 ? -2 : strSiz <= 84 ? -1 : strSiz <= 124 ? 0 : strSiz <= 164 ? 1
                : 2 + Math.ceil(Math.max(0, strSiz - 204) / 80);
            const db = ['-2', '-1', '0', '+1D4'][build + 2] ?? `+${build - 1}D6`;
            const move = v('STR') < v('SIZ') && v('DEX') < v('SIZ') ? 7 : v('STR') > v('SIZ') && v('DEX') > v('SIZ') ? 9 : 8;
            return {
                HP: Math.floor((v('CON') + v('SIZ')) / 10), MP: Math.floor(v('POW') / 5), SAN: Math.min(sanMax, v('POW')), SANMax: sanMax,
                luck: v('Luck'), db, build, move: move - Math.max(0, Math.floor(draft.age / 10) - 3),
                occPoints: draft.occupationPoints ?? v('EDU') * 4, intPoints: v('INT') * 2
            };
        }
        const db = strSiz <= 12 ? '-1D6' : strSiz <= 16 ? '-1D4' : strSiz <= 24 ? '0' : strSiz <= 32 ? '+1D4' : strSiz <= 40 ? '+1D6'
            : '+' + (Math.ceil((strSiz - 40) / 16) + 1) + 'D6';
        return {
            HP: Math.ceil((v('CON') + v('SIZ')) / 2), MP: v('POW'), SAN: Math.min(sanMax, v('POW') * 5), SANMax: sanMax,
            luck: Math.min(99, v('POW') * 5), idea: Math.min(99, v('INT') * 5), know: Math.min(99, v('EDU') * 5), db,
            occPoints: v('EDU') * 20, intPoints: v('INT') * 10
        };
    }

    function skillBase(draft, name) {
        const skills = draft.edition === '7' ? coc7Skills : coc6Skills;
        const base = Object.hasOwn(draft.extraSkills, name) ? draft.extraSkills[name] : skills[name];
        if (typeof base === 'number') return base;
        if (base === 'DEX/2') return Math.floor(draft.attrs.DEX.value / 2);
        const [key, times = '1'] = base.split('*');
        return Math.min(99, draft.attrs[key].value * Number(times));
    }

    function skillTotal(draft, name) {
        const alloc = draft.alloc[name] ?? {};
        return skillBase(draft, name) + (alloc.occ || 0) + (alloc.int || 0);
    }

    function creatorSpent(draft) {
        return Object.values(draft.alloc).reduce((sum, alloc) => ({ occ: sum.occ + (alloc.occ || 0), int: sum.int + (alloc.int || 0) }), { occ: 0, int: 0 });
    }

    function renderCreatorTab(container) {
        const draft = creator.drafts[state.edition] ??= newCreatorDraft();
        const seven = draft.edition === '7';
        const attributes = seven ? [...baseAttributes, { key: 'Luck', name: '幸运' }] : baseAttributes;
        const skills = seven ? coc7Skills : coc6Skills;
        const names = [...Object.keys(skills), ...Object.keys(draft.extraSkills)];
        const common = ['侦查', '聆听', '图书馆使用', '闪避', '心理学', '说服', '话术', '急救', '潜行', '躲藏', '母语', '克苏鲁神话', '信用评级', '格斗'];
        const visible = names.filter(name => creator.filter === 'all' || common.includes(name)
            || (draft.alloc[name]?.occ || draft.alloc[name]?.int) || Object.hasOwn(draft.extraSkills, name));
        container.innerHTML = `
            <div class="split">
                <h3 class="section-label">投掷调查员 · COC${draft.edition}</h3>
                <button type="button" class="btn-secondary" id="creator-close">返回</button>
            </div>
            <section class="section-card">
                <div class="field-grid">
                    <label class="form-group"><span class="form-label">姓名</span><input class="form-input" id="creator-name" maxlength="80" value="${escapeHtml(draft.name)}" placeholder="调查员姓名"></label>
                    <label class="form-group"><span class="form-label">职业</span><input class="form-input" id="creator-occupation" maxlength="40" value="${escapeHtml(draft.occupation)}" placeholder="职业名"></label>
                    ${seven ? `<label class="form-group"><span class="form-label">年龄</span><input class="form-input number" id="creator-age" type="number" min="15" max="89" value="${draft.age}"></label>` : ''}
                </div>
            </section>
            <section class="section-card">
                <div class="section-label"><span>属性</span><button type="button" class="btn-secondary" id="creator-reroll-all">全部重投</button></div>
                <div class="creator-attrs">
                    ${attributes.map(({ key, name }) => `<div class="creator-attr${seven ? ' creator-attr-percentile' : ''}">
                        <span class="creator-attr-name">${name}<small>${key}</small></span>
                        <span class="creator-dice number">${draft.attrs[key].dice}</span>
                        <input class="form-input number" type="number" min="1" max="99" data-attr="${key}" value="${draft.attrs[key].value}" aria-label="${name}">
                        <button type="button" class="btn-icon" data-reroll="${key}" title="单独投掷${name}" aria-label="单独投掷${name}">🎲</button>
                    </div>`).join('')}
                    ${draft.custom.map((attr, index) => `<div class="creator-attr creator-attr-custom">
                        <span class="creator-attr-name">${escapeHtml(attr.name)}<small>自定义</small></span>
                        <span class="creator-dice number">${escapeHtml(attr.dice)}</span>
                        <input class="form-input number" type="number" min="0" max="999" data-custom="${index}" value="${attr.value}" aria-label="${escapeHtml(attr.name)}">
                        <button type="button" class="link-btn" data-custom-remove="${index}">移除</button>
                        <button type="button" class="btn-icon" data-custom-reroll="${index}" aria-label="投掷${escapeHtml(attr.name)}">🎲</button>
                    </div>`).join('')}
                </div>
                <div class="custom-roll-box">
                    <input class="form-input" id="creator-attr-name" placeholder="新属性名">
                    <input class="form-input number" id="creator-attr-dice" placeholder="3d6" style="max-width:7em">
                    <button type="button" class="btn-secondary nowrap" id="creator-attr-add">添加属性</button>
                </div>
                <p class="hint" id="creator-roll-log">${escapeHtml(draft.log.at(-1) ?? '点 🎲 可以单独重投某项属性，也可以直接改数值。')}</p>
                ${seven ? '<p class="hint">年龄影响移动力。年龄带来的属性修正可直接填入属性栏。</p>' : ''}
            </section>
            <section class="section-card">
                <h3 class="section-label">衍生数值</h3>
                <div class="creator-derived" id="creator-derived"></div>
            </section>
            <section class="section-card">
                <div class="section-label"><span>技能点分配</span>
                    <select class="form-input" id="creator-filter" style="width:auto;min-height:29px;padding:2px 6px">
                        <option value="mine" ${creator.filter === 'mine' ? 'selected' : ''}>常用与已分配</option>
                        <option value="all" ${creator.filter === 'all' ? 'selected' : ''}>全部技能</option>
                    </select></div>
                ${seven ? `<label class="form-group"><span class="form-label">职业点总额</span>
                    <input class="form-input number" id="creator-occ-points" type="number" min="0" max="999" value="${draft.occupationPoints ?? ''}" placeholder="默认 EDU×4"></label>
                    <p class="hint">按所选职业确定职业点总额、职业技能和信用评级范围。</p>` : ''}
                <div class="creator-points" id="creator-points"></div>
                <div class="creator-skills">
                    <div class="creator-skill head"><span>技能</span><span>基础</span><span>职业</span><span>兴趣</span><span>合计</span></div>
                    ${visible.map(name => {
                        const alloc = draft.alloc[name] ?? {};
                        const locked = seven && name === '克苏鲁神话' ? 'disabled' : '';
                        return `<div class="creator-skill">
                            <span>${escapeHtml(name)}</span>
                            <span class="number" data-base="${escapeHtml(name)}">${skillBase(draft, name)}</span>
                            <input class="form-input number" type="number" min="0" max="99" data-alloc="occ" data-skill="${escapeHtml(name)}" value="${alloc.occ || ''}" aria-label="${escapeHtml(name)} 职业点" ${locked}>
                            <input class="form-input number" type="number" min="0" max="99" data-alloc="int" data-skill="${escapeHtml(name)}" value="${alloc.int || ''}" aria-label="${escapeHtml(name)} 兴趣点" ${locked}>
                            <strong class="number val" data-total="${escapeHtml(name)}">${skillTotal(draft, name)}</strong>
                        </div>`;
                    }).join('')}
                </div>
                <div class="custom-roll-box">
                    <input class="form-input" id="creator-skill-name" placeholder="新技能名">
                    <input class="form-input number" type="number" id="creator-skill-base" min="0" max="99" placeholder="基础" style="max-width:5em">
                    <button type="button" class="btn-secondary nowrap" id="creator-skill-add">添加技能</button>
                </div>
            </section>
            <section class="section-card">
                ${standalone ? '' : `<label class="hint"><input type="checkbox" id="creator-to-lore" ${loreSettings.auto ? 'checked' : ''}> 同时写入世界书条目（${escapeHtml(currentBook() || '未选择世界书')}）</label>`}
                <p class="result-error" id="creator-error" hidden></p>
                <div class="btn-action-row">
                    <button type="button" class="btn-primary" id="creator-save">保存调查员</button>
                    <button type="button" class="btn-secondary" id="creator-reset">整张重来</button>
                </div>
                <p class="hint" aria-live="polite">${escapeHtml(creator.notice)}</p>
            </section>
        `;
        const $ = selector => container.querySelector(selector);
        function refresh() {
            const d = creatorDerived(draft);
            const spent = creatorSpent(draft);
            const derived = [['HP', d.HP], ['MP', d.MP], ['SAN', `${d.SAN}/${d.SANMax}`], ['幸运', d.luck], ['伤害加值', d.db]];
            derived.push(...(seven ? [['体格', d.build], ['移动力', d.move]] : [['灵感', d.idea], ['知识', d.know]]));
            $('#creator-derived').innerHTML = derived.map(([label, value]) => `<span class="creator-chip"><small>${label}</small><b class="number">${value}</b></span>`).join('');
            const left = (total, used) => `<b class="number ${used > total ? 'over' : ''}">${total - used}</b> / ${total}`;
            const occupation = seven ? (draft.occupationPoints === null ? 'EDU×4' : '手填') : 'EDU×20';
            $('#creator-points').innerHTML = `<span>职业点（${occupation}）剩余 ${left(d.occPoints, spent.occ)}</span><span>兴趣点（INT×${seven ? 2 : 10}）剩余 ${left(d.intPoints, spent.int)}</span>`;
            container.querySelectorAll('[data-base]').forEach(cell => { cell.textContent = skillBase(draft, cell.dataset.base); });
            container.querySelectorAll('[data-total]').forEach(cell => {
                const total = skillTotal(draft, cell.dataset.total);
                cell.textContent = total;
                cell.classList.toggle('over', total > 99);
            });
        }
        refresh();
        const rerender = () => { const top = container.scrollTop; renderCreatorTab(container); container.scrollTop = top; };
        $('#creator-close').onclick = () => { state.currentTab = 'chars'; renderTabContent(true); };
        $('#creator-name').oninput = event => { draft.name = event.target.value; };
        $('#creator-occupation').oninput = event => { draft.occupation = event.target.value; };
        $('#creator-filter').onchange = event => { creator.filter = event.target.value; rerender(); };
        $('#creator-reroll-all').onclick = () => {
            for (const { key } of attributes) draft.attrs[key].value = rollFormula(draft.attrs[key].dice).total;
            draft.log.push('全部重投：' + attributes.map(({ key, name }) => `${name} ${draft.attrs[key].value}`).join(' · '));
            rerender();
        };
        container.querySelectorAll('[data-reroll]').forEach(button => button.onclick = () => {
            const attr = attributes.find(item => item.key === button.dataset.reroll);
            const result = rollFormula(draft.attrs[attr.key].dice);
            draft.attrs[attr.key].value = result.total;
            draft.log.push(`${attr.name}：${result.text}`);
            rerender();
        });
        container.querySelectorAll('[data-custom-reroll]').forEach(button => button.onclick = () => {
            const attr = draft.custom[Number(button.dataset.customReroll)];
            const result = rollFormula(attr.dice);
            attr.value = result.total;
            draft.log.push(`${attr.name}：${result.text}`);
            rerender();
        });
        container.querySelectorAll('[data-custom-remove]').forEach(button => button.onclick = () => {
            draft.custom.splice(Number(button.dataset.customRemove), 1);
            rerender();
        });
        $('#creator-attr-add').onclick = () => {
            const name = $('#creator-attr-name').value.trim();
            const dice = $('#creator-attr-dice').value.trim() || '3d6';
            const result = rollFormula(dice);
            if (!safeCharacterName(name) || !result || draft.custom.some(attr => attr.name === name)
                || isBaseAttribute(name) || ['幸运', 'Luck', '理智', 'SAN', '灵感', '知识'].includes(name)) {
                $('#creator-roll-log').textContent = '请填写不重复的属性名和有效骰式，例如 3d6 或 2d6+6。';
                return;
            }
            draft.custom.push({ name, dice, value: result.total });
            draft.log.push(`${name}：${result.text}`);
            rerender();
        };
        $('#creator-skill-add').onclick = () => {
            const name = $('#creator-skill-name').value.trim();
            const base = Math.max(0, Math.min(99, Math.trunc(Number($('#creator-skill-base').value) || 0)));
            if (!safeCharacterName(name) || Object.hasOwn(skills, name) || Object.hasOwn(draft.extraSkills, name)) return;
            draft.extraSkills[name] = base;
            rerender();
        };
        container.oninput = event => {
            const input = event.target;
            const number = Math.max(0, Math.min(999, Math.trunc(Number(input.value) || 0)));
            if (input.id === 'creator-age') draft.age = input.validity.valid && input.value ? number : 25;
            else if (input.id === 'creator-occ-points') draft.occupationPoints = input.validity.valid && input.value ? number : null;
            else if (input.dataset.attr) draft.attrs[input.dataset.attr].value = number;
            else if (input.dataset.custom) draft.custom[Number(input.dataset.custom)].value = number;
            else if (input.dataset.alloc) (draft.alloc[input.dataset.skill] ??= {})[input.dataset.alloc] = number;
            else return;
            refresh();
        };
        $('#creator-reset').onclick = () => {
            if (!targetWin.confirm('放弃当前这张卡并重新投掷？')) return;
            creator.drafts[state.edition] = newCreatorDraft();
            creator.notice = '';
            rerender();
        };
        $('#creator-save').onclick = async () => {
            if (seven && (!$('#creator-age').reportValidity() || !$('#creator-occ-points').reportValidity())) return;
            const error = $('#creator-error');
            const d = creatorDerived(draft);
            const spent = creatorSpent(draft);
            const name = draft.name.trim();
            let problem = '';
            if (!safeCharacterName(name)) problem = '请填写调查员姓名。';
            else if (state.characters.some(char => char.name === name)) problem = '本地已有同名调查员。';
            else if (attributes.some(({ key }) => draft.attrs[key].value < 1 || draft.attrs[key].value > 99)) problem = '基础属性须在 1–99 之间。';
            else if (spent.occ > d.occPoints) problem = `职业点超出 ${spent.occ - d.occPoints} 点。`;
            else if (spent.int > d.intPoints) problem = `兴趣点超出 ${spent.int - d.intPoints} 点。`;
            error.textContent = problem;
            error.hidden = !problem;
            if (problem) return;
            const attrs = Object.fromEntries(baseAttributes.map(({ key, name: label }) => [label, draft.attrs[key].value]));
            for (const attr of draft.custom) attrs[attr.name] = attr.value;
            Object.assign(attrs, { '理智': d.SAN, '幸运': d.luck }, seven ? {} : { '灵感': d.idea, '知识': d.know });
            const savedSkills = {};
            for (const skill of names) {
                const total = Math.min(99, skillTotal(draft, skill));
                if (seven || total > skillBase(draft, skill) || ['侦查', '聆听', '图书馆使用', '闪避', '心理学', '母语'].includes(skill)) {
                    savedSkills[skill] = total;
                }
            }
            const char = {
                id: 'char_' + (targetWin.crypto.randomUUID?.() ?? Date.now()), name, attrs, skills: savedSkills,
                vitals: { HP: d.HP, '最大HP': d.HP, MP: d.MP, '最大MP': d.MP, '最大SAN': d.SANMax },
                info: {
                    ...(draft.occupation.trim() ? { '职业': draft.occupation.trim() } : {}),
                    '伤害加值': d.db, '属性刻度': seven ? '七版百分值' : '六版原值',
                    ...(seven ? { '年龄': draft.age, '体格': d.build, '移动力': d.move } : {})
                }
            };
            state.characters = [...state.characters, char];
            saveCharacters();
            state.selectedCharIds = [char.id];
            delete creator.drafts[draft.edition];
            creator.notice = '';
            state.characterNotice = `「${name}」已保存到本地档案。`;
            if ($('#creator-to-lore')?.checked) {
                try {
                    const { book } = await writeLore([char], { create: true });
                    state.characterNotice += `已写入世界书「${book}」。`;
                } catch (loreError) {
                    state.characterNotice += loreError.message;
                }
            }
            state.currentTab = 'chars';
            renderTabContent(true);
        };
    }

    // ===== 世界书 =====
    const loreSettings = Object.assign({ book: '', auto: true, readAi: true, rollAi: false, rule: '' }, readStoredJson('coc_dice_lorebook') ?? {});
    const LORE_PREFIX = 'COC6调查员·';
    const LORE_RULE = 'COC6调查员·数值回写规则';
    const LORE_ROLL_RULE = 'COC6调查员·AI 投骰规则';
    const aiRulePlacement = { position: 4, role: 0, order: 999, depth: 0 };
    const aiUpdatePrompt = `【调查员数值回写】本回合里如果有角色的 HP、MP、SAN、幸运、属性或技能发生变化，在正文最后另起一行，按角色档案里的刻度写出变化后的最终数值。只列出有变化的角色和字段；没有变化时不要输出这个块。

<coc6_update>
[{"name": "角色名", "HP": 9, "SAN": 52}]
</coc6_update>

可用字段：HP、最大HP、MP、最大MP、SAN、幸运，以及 "attrs": {"属性名": 数值}、"skills": {"技能名": 数值}。数值用整数，块内不要加注释或代码围栏。`;
    const aiRollPrompt = `【请求骰盅投骰】需要实际掷骰时，在正文末尾写一个 <coc_roll> 块，等待玩家发回骰盅结果后再结算。只列出本次需要的骰子，请勿自行编写骰点。没有投骰请求时省略整个块。

<coc_roll>
[{"character":"角色全名","skill":"侦查"},{"character":"角色全名","attribute":"敏捷"},{"dice":"1d6+2","label":"伤害"}]
</coc_roll>

块里只写合法 JSON。技能或属性检定沿用当前档案中的目标值，角色名、技能名、属性名须与档案一致。自由骰式用 dice，label 可省略。仅 COC7 检定可以选填 difficulty（1 常规、2 困难、5 极难）和 modifier（-2 到 2，负数为惩罚骰，正数为奖励骰）。每条回复最多请求 12 项。`;

    function saveLoreSettings() {
        storeValue('coc_dice_lorebook', JSON.stringify(loreSettings));
    }

    function stContext() {
        try {
            return targetWin.SillyTavern?.getContext?.() ?? null;
        } catch {
            return null;
        }
    }

    function loreBooks() {
        return stContext()?.getWorldInfoNames?.() ?? [];
    }

    function currentBook() {
        const ctx = stContext();
        const names = loreBooks();
        if (names.includes(loreSettings.book)) return loreSettings.book;
        const chatBook = ctx?.chatMetadata?.world_info;
        if (chatBook && names.includes(chatBook)) return chatBook;
        const charBook = ctx?.characters?.[ctx.characterId]?.data?.extensions?.world;
        return charBook && names.includes(charBook) ? charBook : '';
    }

    function characterLoreText(char) {
        const vitals = char.vitals ?? {};
        const pair = (cur, max) => cur === undefined ? null : max === undefined ? String(cur) : `${cur}/${max}`;
        const status = [
            ['HP', pair(vitals.HP, vitals['最大HP'])], ['MP', pair(vitals.MP, vitals['最大MP'])],
            ['SAN', pair(sanValue(char) ?? undefined, vitals['最大SAN'])], ['伤害加值', char.info?.['伤害加值']],
            ['体格', char.info?.['体格']], ['移动力', char.info?.['移动力']]
        ].filter(([, value]) => value !== null && value !== undefined).map(([label, value]) => `${label} ${value}`).join(' · ');
        const list = object => Object.entries(object ?? {}).map(([key, value]) => `${key} ${value}`).join(' · ');
        return [
            `【COC${state.edition} 调查员】${char.name}${char.info?.['职业'] ? `（${char.info['职业']}）` : ''}`,
            status && `状态：${status}`,
            `属性：${list(char.attrs)}`,
            `技能：${list(char.skills)}`,
            `（${checkRulesText[state.edition]}）`,
            usesNativeAttributes(char) && '（基础属性为六版原值，普通属性检定的目标值为属性 × 5。）'
        ].filter(Boolean).join('\n');
    }

    function newLoreEntry(uid, keys, comment, constant) {
        return {
            uid, key: keys, keysecondary: [], comment, content: '', constant, vectorized: false, selective: true, selectiveLogic: 0,
            addMemo: true, order: 100, position: 0, disable: false, ignoreBudget: false, excludeRecursion: false, preventRecursion: false,
            matchPersonaDescription: false, matchCharacterDescription: false, matchCharacterPersonality: false, matchCharacterDepthPrompt: false,
            matchScenario: false, matchCreatorNotes: false, delayUntilRecursion: 0, probability: 100, useProbability: true, depth: 4,
            outletName: '', group: '', groupOverride: false, groupWeight: 100, scanDepth: null, caseSensitive: null, matchWholeWords: null,
            useGroupScoring: null, automationId: '', role: 0, sticky: null, cooldown: null, delay: null, triggers: [], displayIndex: uid
        };
    }

    let pendingLoreWrite = Promise.resolve();
    async function editLorebook(edit) {
        const ctx = stContext();
        if (typeof ctx?.loadWorldInfo !== 'function' || typeof ctx.saveWorldInfo !== 'function') throw new Error('当前环境不能读写世界书。');
        const book = currentBook();
        if (!book) throw new Error('请先在「设置 → 世界书同步」里选择世界书。');
        const write = pendingLoreWrite.then(async () => {
            const loaded = await ctx.loadWorldInfo(book);
            if (!loaded?.entries) throw new Error(`读取世界书「${book}」失败。`);
            const data = structuredClone(loaded);
            const find = comment => Object.values(data.entries).find(entry => entry?.comment === comment);
            const add = (keys, comment, constant) => {
                const uid = Math.max(-1, ...Object.keys(data.entries).map(Number).filter(Number.isInteger)) + 1;
                return (data.entries[uid] = newLoreEntry(uid, keys, comment, constant));
            };
            const changed = edit({ find, add });
            if (changed) {
                await ctx.saveWorldInfo(book, data, true);
                ctx.reloadWorldInfoEditor?.(book, false);
            }
            return { book, changed };
        });
        pendingLoreWrite = write.catch(() => {});
        return write;
    }

    function writeLore(chars, { create }) {
        return editLorebook(({ find, add }) => {
            let changed = 0;
            for (const char of chars) {
                const comment = LORE_PREFIX + char.name;
                const entry = find(comment) ?? (create ? add([char.name], comment, true) : null);
                const content = entry && characterLoreText(char);
                if (entry && entry.content !== content) {
                    entry.content = content;
                    changed++;
                }
            }
            return changed;
        });
    }

    function writeLoreRule(comment, content) {
        return editLorebook(({ find, add }) => {
            const entry = find(comment) ?? add([], comment, true);
            const changes = { ...aiRulePlacement, content };
            if (Object.entries(changes).every(([key, value]) => entry[key] === value)) return 0;
            Object.assign(entry, changes);
            return 1;
        });
    }

    let loreJob = 0;
    function scheduleLoreSync() {
        if (!loreSettings.auto || !currentBook()) return;
        targetWin.clearTimeout(loreJob);
        loreJob = targetWin.setTimeout(() => {
            writeLore(effectiveCharacters(), { create: false }).catch(error => console.warn('调查员骰盅：同步世界书失败。', error));
        }, 900);
    }

    // AI 回复里的 <coc6_update> 块：写回本地角色（MVU 角色由 MVU 自己处理）。
    const seenUpdates = new Set(readStoredJson('coc_dice_ai_updates') ?? []);
    let aiUpdateJob = 0;
    function scheduleAiUpdates() {
        if (!loreSettings.readAi) return;
        targetWin.clearTimeout(aiUpdateJob);
        aiUpdateJob = targetWin.setTimeout(applyAiUpdates, 300);
    }

    function applyAiUpdates() {
        const id = typeof getLastMessageId === 'function' ? getLastMessageId() : -1;
        const row = id >= 0 ? getChatMessages(id)[0] : null;
        if (!row || row.role !== 'assistant') return;
        const blocks = [...String(row.message).matchAll(/<coc6_update\s*>([\s\S]*?)<\/coc6_update\s*>/gi)];
        if (!blocks.length) return;
        const key = `${getAiChatId() ?? ''}:${id}:${row.swipe_id ?? 0}:${blocks.map(block => block[1]).join('').length}`;
        if (seenUpdates.has(key)) return;
        seenUpdates.add(key);
        storeValue('coc_dice_ai_updates', JSON.stringify([...seenUpdates].slice(-60)));
        const changes = [];
        const local = structuredClone(state.characters);
        for (const [, body] of blocks) {
            let list;
            try {
                list = JSON.parse(body.trim().replace(/^\x60{3}(?:json)?\s*|\x60{3}$/gi, ''));
            } catch {
                continue;
            }
            for (const update of Array.isArray(list) ? list : [list]) {
                const char = local.find(entry => entry.name === update?.name);
                if (!char) continue;
                const touched = [];
                const int = value => Number.isInteger(value) && value >= 0 && value <= 999;
                char.vitals ??= {};
                for (const field of ['HP', '最大HP', 'MP', '最大MP']) {
                    if (int(update[field])) { char.vitals[field] = update[field]; touched.push(`${field} ${update[field]}`); }
                }
                if (int(update.SAN)) { char.attrs[Object.hasOwn(char.attrs, 'SAN') ? 'SAN' : '理智'] = Math.min(99, update.SAN); touched.push(`SAN ${update.SAN}`); }
                if (int(update['幸运'])) { char.attrs['幸运'] = Math.min(99, update['幸运']); touched.push(`幸运 ${update['幸运']}`); }
                for (const type of ['attrs', 'skills']) {
                    for (const [name, value] of Object.entries(update[type] ?? {})) {
                        if (int(value) && safeCharacterName(name)) { char[type][name] = value; touched.push(`${name} ${value}`); }
                    }
                }
                if (touched.length) changes.push(`${char.name}：${touched.join('、')}`);
            }
        }
        if (!changes.length) return;
        state.characters = local;
        saveCharacters();
        const status = shadow.getElementById('panel-sync-status');
        status.textContent = '已读取 AI 回复的数值 · ' + changes.join('；');
        status.hidden = false;
        if (!panelEl.classList.contains('hidden') && !state.editingChar && state.currentTab !== 'create') renderTabContent();
    }

    function renderLoreSettings(section) {
        const books = loreBooks();
        const book = currentBook();
        const ctx = stContext();
        const available = typeof ctx?.loadWorldInfo === 'function' && typeof ctx.saveWorldInfo === 'function';
        section.innerHTML = `
            <h3 class="section-label">世界书同步</h3>
            ${available ? `<label class="form-group"><span class="form-label">写入的世界书</span>
                <select class="form-input" id="lore-book"><option value="">（未选择）</option>
                ${books.map(name => `<option ${name === book ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}</select></label>
            <div class="btn-action-row">
                <button type="button" class="btn-primary" id="btn-sync-roles">同步所有角色</button>
                <button type="button" class="btn-secondary" id="lore-create">新建并绑定到当前聊天</button>
                <button type="button" class="btn-secondary" id="lore-write-rule">写入 AI 回写规则</button>
                <button type="button" class="btn-secondary" id="lore-write-roll-rule">写入 AI 投骰规则</button>
            </div>
            <p class="hint">回写规则的注入位置为 @D 系统，顺序 999，深度 0。</p>
            <details><summary class="hint">编辑 AI 回写规则</summary>
                <textarea class="form-input lore-rule" id="lore-rule" rows="8">${escapeHtml(loreSettings.rule.trim() || aiUpdatePrompt)}</textarea>
                <div class="btn-action-row"><button type="button" class="btn-secondary" id="lore-rule-reset">恢复默认</button></div>
                <p class="hint">规则里要保留 &lt;coc6_update&gt; 块的格式，工具靠它读取数值。改完再点「写入 AI 回写规则」更新世界书。</p>
            </details>
            <label class="hint"><input type="checkbox" id="lore-auto" ${loreSettings.auto ? 'checked' : ''}> 数值变化后自动更新已写入的角色条目</label>
            <label class="hint"><input type="checkbox" id="lore-ai" ${loreSettings.readAi ? 'checked' : ''}> 读取 AI 回复里的 &lt;coc6_update&gt; 数值块，写回本地角色</label>
            <p class="hint">同步所有角色会读取当前聊天的最新 MVU 档案，并将它们与本地角色写为常驻条目「${LORE_PREFIX}角色名」。同名时使用 MVU 档案。</p>`
            : '<p class="hint">当前环境读不到酒馆的世界书接口。</p>'}
            <label class="hint"><input type="checkbox" id="lore-ai-roll" ${loreSettings.rollAi ? 'checked' : ''}> 收到 AI 的 &lt;coc_roll&gt; 请求后自动投骰</label>
            <p class="hint" id="lore-status" aria-live="polite"></p>
        `;
        section.querySelector('#lore-ai-roll').onchange = event => { loreSettings.rollAi = event.target.checked; saveLoreSettings(); };
        if (!available) return;
        const run = async (button, task) => {
            button.disabled = true;
            let message;
            try {
                message = await task();
            } catch (error) {
                message = error.message || '世界书写入失败。';
            } finally {
                button.disabled = false;
            }
            section.querySelector('#lore-status').textContent = message;
        };
        section.querySelector('#lore-book').onchange = event => {
            loreSettings.book = event.target.value;
            saveLoreSettings();
            renderLoreSettings(section);
        };
        const ruleBox = section.querySelector('#lore-rule');
        ruleBox.onchange = () => {
            loreSettings.rule = ruleBox.value.trim() === aiUpdatePrompt.trim() ? '' : ruleBox.value;
            saveLoreSettings();
        };
        section.querySelector('#lore-rule-reset').onclick = () => {
            loreSettings.rule = '';
            ruleBox.value = aiUpdatePrompt;
            saveLoreSettings();
        };
        section.querySelector('#lore-auto').onchange = event => { loreSettings.auto = event.target.checked; saveLoreSettings(); };
        section.querySelector('#lore-ai').onchange = event => { loreSettings.readAi = event.target.checked; saveLoreSettings(); };
        section.querySelector('#btn-sync-roles').onclick = event => run(event.currentTarget, async () => {
            refreshMvu(false);
            const characters = effectiveCharacters();
            const { book, changed } = await writeLore(characters, { create: true });
            return `已同步 ${characters.length} 名角色到世界书「${book}」${changed ? '' : '（内容相同）'}。`;
        });
        section.querySelector('#lore-write-rule').onclick = event => run(event.currentTarget, async () => {
            const { book: target } = await writeLoreRule(LORE_RULE, loreSettings.rule.trim() || aiUpdatePrompt);
            if (!loreSettings.readAi) {
                loreSettings.readAi = true;
                saveLoreSettings();
                section.querySelector('#lore-ai').checked = true;
            }
            return `已在「${target}」写入回写规则，并开启读取 AI 数值块。`;
        });
        section.querySelector('#lore-write-roll-rule').onclick = event => run(event.currentTarget, async () => {
            const { book: target } = await writeLoreRule(LORE_ROLL_RULE, aiRollPrompt);
            return `已在「${target}」写入 AI 投骰规则。`;
        });
        section.querySelector('#lore-create').onclick = event => run(event.currentTarget, async () => {
            const ctx = stContext();
            const name = 'COC6调查员 ' + (ctx.getCurrentChatId?.() ?? new Date().toLocaleDateString('sv-SE')).slice(0, 60);
            if (!loreBooks().includes(name)) {
                await ctx.saveWorldInfo(name, { entries: {} }, true);
                await ctx.updateWorldInfoList?.();
            }
            if (ctx.chatMetadata) {
                ctx.chatMetadata.world_info = name;
                await ctx.saveMetadata?.();
            }
            loreSettings.book = name;
            saveLoreSettings();
            renderLoreSettings(section);
            return `已新建世界书「${name}」并绑定到当前聊天。`;
        });
    }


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
    if (standalone) {
        container.dataset.standalone = '';
        mount.appendChild(container);
    } else {
        container.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:5200;';
        targetDoc.body.appendChild(container);
    }
    const shadow = container.attachShadow({ mode: 'open' });
    const styleEl = targetDoc.createElement('style');
    shadow.appendChild(styleEl);

    const BASE_CSS = `:host {
    color: var(--text-main);
    font: 13px/1.5 "Instrument Sans", "Segoe UI", "Microsoft YaHei", sans-serif;
    --line: color-mix(in srgb, var(--text-main) 15%, var(--bg-main));
    --accent: color-mix(in srgb, var(--primary) 65%, var(--text-main));
    --lift: 0 18px 65px #0b080638, 0 3px 12px #0b080627;
    --frame-shadow: drop-shadow(0 14px 24px #0b080640) drop-shadow(0 2px 5px #0b080629);
    --art: linear-gradient(110deg, #241d19, #413126);
    --head-ink: #fdf1df; --head-rule: 1px solid #9d754b; --head-min: 0px; --badge-ink: #e0ba88;
    --title-font: 650 18px/1.3 "Noto Serif SC", "SimSun", serif;
    --mark-bg: #241d19; --mark-ink: #f0cc98; --mark-border: 1px solid #af8557; --mark-radius: 12px; --mark-shadow: 0 6px 22px #0b08065e;
    --tool-bg: #ffffff0d; --tool-ink: inherit; --tool-border: 1px solid #f0cc9840; --tool-radius: 9px;
    --tabs-bg: var(--bg-card); --tabs-rule: 1px solid var(--line); --tab-radius: 8px;
    --tab-on-bg: var(--primary-light); --tab-on-ink: var(--accent); --tab-on-border: var(--line); --tab-on-shadow: none;
    --body-bg: var(--bg-main); --card-bg: var(--bg-card); --card-radius: 11px; --chip-radius: 8px;
    --btn-bg: var(--accent); --btn-ink: var(--bg-main); --btn-radius: 8px; --btn-shadow: none;
    --result-edge: 3px solid var(--accent); --glyph: none; --glyph-ink: var(--primary);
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
    width: var(--ball-size, 48px);
    height: var(--ball-size, 48px);
    padding: 0;
    border: var(--mark-border);
    border-radius: var(--mark-radius);
    background: var(--mark-bg);
    color: var(--mark-ink);
    box-shadow: var(--mark-shadow);
    pointer-events: auto;
    touch-action: none;
    user-select: none;
    cursor: grab;
}
.float-ball:hover { filter: brightness(1.08); }
.dice-mark { width: 24px; height: 24px; }
.float-ball .dice-mark { width: calc(var(--ball-size, 48px) * .5); height: calc(var(--ball-size, 48px) * .5); }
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
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--head-min);
    padding: 13px 15px;
    flex-shrink: 0;
    background: var(--art);
    border-bottom: var(--head-rule);
    color: var(--head-ink);
    cursor: grab;
    touch-action: none;
    user-select: none;
}
.dragging, .dragging .panel-header { cursor: grabbing; }
.panel-title { display: flex; align-items: center; gap: 11px; min-width: 0; }
.title-mark {
    display: grid;
    place-items: center;
    color: var(--mark-ink);
    background: var(--mark-bg);
    border: var(--mark-border);
    border-radius: var(--mark-radius);
    width: 38px;
    height: 38px;
    flex: none;
}
.title-name { font: var(--title-font); letter-spacing: .08em; }
.panel-title-badge { color: var(--badge-ink); font: 10px/1.4 "IBM Plex Mono", Consolas, monospace; letter-spacing: .13em; }
.close-btn, .panel-sync-btn {
    border: var(--tool-border);
    border-radius: var(--tool-radius);
    color: var(--tool-ink);
    background: var(--tool-bg);
}
.close-btn {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    font: 22px/1 "Segoe UI", sans-serif;
}
.close-btn:hover, .panel-sync-btn:hover { filter: brightness(1.12); }
.panel-tools { display: flex; flex: none; align-items: center; gap: 7px; }
.panel-sync-btn { min-height: 34px; padding: 4px 8px; }
.panel-sync-status { margin: 0; padding: 5px 14px; color: var(--accent); background: var(--primary-light); border-bottom: 1px solid var(--line); font-size: 12px; }
.nav-tabs {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 3px;
    flex-shrink: 0;
    padding: 7px 10px;
    background: var(--tabs-bg);
    border-bottom: var(--tabs-rule);
}
.nav-tab {
    min-width: 0;
    min-height: 35px;
    padding: 4px 2px;
    background: transparent;
    color: var(--text-muted);
    border: 1px solid transparent;
    border-radius: var(--tab-radius);
    font-weight: 650;
}
.nav-tab:hover { color: var(--text-main); background: var(--bg-hover); }
.nav-tab.active { background: var(--tab-on-bg); color: var(--tab-on-ink); border-color: var(--tab-on-border); box-shadow: var(--tab-on-shadow); }
.panel-body {
    min-height: 0;
    padding: 13px 14px 15px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: var(--body-bg);
}
.panel-body > * { flex-shrink: 0; min-width: 0; }
.section-label { display: flex; justify-content: flex-start; align-items: center; gap: 8px; color: var(--text-main); font-weight: 700; margin: 0 0 6px; }
.section-label::before { content: var(--glyph); color: var(--glyph-ink); font-weight: 400; flex: none; }
.section-label > :last-child:not(:first-child) { margin-inline-start: auto; }
.char-chips, .custom-roll-box, .btn-action-row, .char-actions {
    display: flex;
    align-items: center;
    gap: 7px;
}
.char-chips, .btn-action-row { flex-wrap: wrap; }
.char-chip, .skill-btn, .btn-secondary, .theme-card, .btn-icon, .btn-primary {
    min-height: 33px;
    border: 1px solid var(--line);
    border-radius: var(--chip-radius);
    padding: 5px 10px;
    background: var(--bg-card);
    color: var(--text-main);
}
.char-chip { border-radius: 100px; }
.char-chip:not(:disabled):hover, .skill-btn:not(:disabled):hover, .btn-secondary:not(:disabled):hover, .theme-card:hover, .btn-icon:hover { background: var(--bg-hover); }
.char-chip.selected, .theme-card.active { background: var(--primary-light); border-color: var(--accent); color: var(--accent); }
.btn-primary { background: var(--btn-bg); color: var(--btn-ink); border-color: transparent; border-radius: var(--btn-radius); box-shadow: var(--btn-shadow); font-weight: 700; white-space: nowrap; }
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
    border-radius: var(--card-radius);
    background: var(--card-bg);
}
.char-item-name { font-weight: 700; }
.char-item-info, .hint, .result-empty-tip, .form-label { color: var(--text-muted); font-size: 12px; }
.hint { margin: 0; }
.form-group { min-width: 0; display: grid; gap: 4px; align-content: start; }
.field-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.field-grid .full { grid-column: 1/-1; }
.section-card, .result-card {
    background: var(--card-bg);
    border: 1px solid var(--line);
    border-radius: var(--card-radius);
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
.result-card { border-left: var(--result-edge); }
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
.ball-size-row { display: grid; grid-template-columns: auto minmax(0, 1fr) 3.2em; align-items: center; gap: 9px; }
.ball-size-row input[type="range"] { width: 100%; accent-color: var(--accent); }
.ball-size-row output { text-align: right; color: var(--accent); }
.theme-group { display: block; }
.theme-group > summary { cursor: pointer; color: var(--accent); font-weight: 700; }
.theme-group[open] > summary { margin-bottom: 8px; }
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

.edition-preview { background: var(--art, linear-gradient(165deg, var(--edition-bg), var(--edition-card))); }
.edition-card[data-style] .edition-preview { height: 58px; }
.edition-card[data-style] .edition-preview::before, .edition-card[data-style]:not([data-style="pudding"]) .edition-preview::after { display: none; }

/* 浅色题头主题共用：题头文字跟随正文色。 */
:host(:is([data-design="post-journal"],[data-design="sun-letter"],[data-design="flora"],[data-design="herbarium"],[data-design="island"],[data-design="cloud-cafe"],[data-design="comic"],[data-design="pudding"],[data-design="logbook"],[data-design="alchemy"],[data-design="washi"],[data-design="telegram"],[data-design="picnic"],[data-design="soda"])) {
    --head-ink: var(--text-main); --badge-ink: var(--text-muted); --head-rule: 2px solid var(--primary); --head-min: 78px;
    --mark-bg: var(--bg-main); --mark-ink: var(--accent); --mark-border: 1px solid var(--line); --mark-shadow: 0 4px 14px #2a1d1033;
    --tool-bg: color-mix(in srgb, var(--bg-main) 88%, transparent); --tool-ink: var(--text-main); --tool-border: 1px solid var(--line);
}
:host(:is([data-design="archive"],[data-design="library"],[data-design="noir"],[data-design="deco"],[data-design="pixel"],[data-design="orbit"],[data-design="neon-rain"],[data-design="tarot"],[data-design="aurora"])) { --head-min: 78px; }

/* 档案 */
:host([data-design="archive"]), .edition-card[data-style="archive"] {
    --art: radial-gradient(circle at 50% 50%, transparent 0 17px, #b4473c88 18px 19.5px, transparent 20.5px 23px, #b4473c55 24px 25px, transparent 26px),
        repeating-linear-gradient(0deg, #ffffff07 0 1px, transparent 1px 6px), linear-gradient(110deg, #2a211b, #46352a);
}
:host([data-design="archive"]) { --glyph: "§"; --card-radius: 3px 10px 10px 10px; --tab-radius: 8px 8px 2px 2px;
    --body-bg: repeating-linear-gradient(0deg, #8a5a2b0a 0 1px, transparent 1px 22px), var(--bg-main); --result-edge: 4px solid #953236; }
:host([data-design="archive"]) .section-card { border-top: 3px solid #cdb084; }
:host([data-design="archive"]) .skill-btn { border-left: 3px solid #b38555ac; border-radius: 2px 6px 6px 2px; }
:host([data-design="archive"]) .section-label { border-bottom: 1px solid #be905957; padding-bottom: 4px; }

/* 密大图书馆 */
:host([data-design="library"]), .edition-card[data-style="library"] {
    --art: linear-gradient(0deg, #8a6440 0 5px, #5b3f29 5px 7px, transparent 7px),
        linear-gradient(90deg, #33251b 0 52%, #33251bcc 58%, transparent 66%),
        repeating-linear-gradient(90deg, #5a3d2a 0 9px, #4a3222 9px 15px, #6b4a32 15px 23px, #3f2a1d 23px 30px, #604230 30px 35px, #533826 35px 43px), #33251b;
}
:host([data-design="library"]) { font-family: "Noto Serif SC", "Songti SC", SimSun, serif; --head-ink: #f3e8d6; --badge-ink: #d8b77c; --head-rule: 3px solid #c4a05a;
    --mark-bg: linear-gradient(145deg, #d6b56c, #9c7a3a); --mark-ink: #2e2116; --mark-border: 1px solid #f0d89c; --mark-radius: 4px;
    --tool-border: 1px solid #c4a05a80; --tabs-bg: #e9e1d3; --tabs-rule: 2px solid #8a6440; --tab-radius: 3px 3px 0 0;
    --tab-on-bg: #5e3f2a; --tab-on-ink: #f6ead4; --tab-on-border: #5e3f2a; --tab-on-shadow: inset 0 -2px #c4a05a;
    --card-radius: 2px; --chip-radius: 2px; --btn-radius: 2px; --btn-bg: #5e3f2a; --btn-ink: #f6ead4; --btn-shadow: inset 0 -2px #3b2719;
    --glyph: "❧"; --glyph-ink: #9c7a3a; --result-edge: 4px solid #6b4a2f;
    --body-bg: linear-gradient(90deg, #6b4a2f0d 0 1px, transparent 1px) 0 0 / 100% 100%, var(--bg-main); }
:host([data-design="library"]) .section-card { border-top: 4px solid #c9b58f; box-shadow: 0 1px 0 #d9cdb6, 0 3px 0 #e8dfcf; }
:host([data-design="library"]) .skill-btn { background: #fbf8f2; border-color: #d4c7b0; box-shadow: inset 0 -1px #e5dccb; }
:host([data-design="library"]) .skill-btn .val { color: #6b4a2f; border-left: 1px dashed #c9b58f; padding-left: 6px; }
:host([data-design="library"]) .result-card { background: #fbf8f2 repeating-linear-gradient(0deg, transparent 0 21px, #a5c0d455 21px 22px); }
:host([data-design="library"]) .title-name { letter-spacing: .12em; }

/* 黑色侦探 */
:host([data-design="noir"]), .edition-card[data-style="noir"] {
    --art: radial-gradient(ellipse 45% 120% at 82% -10%, #ffffff26, transparent 70%),
        linear-gradient(90deg, transparent 0 88%, #c94a4a 88% 89.5%, transparent 89.5%),
        repeating-linear-gradient(168deg, #232326 0 9px, #38383c 9px 17px);
}
:host([data-design="noir"]) { font-family: "Courier Prime", "IBM Plex Mono", "Microsoft YaHei", monospace; --line: #ecebe724;
    --head-ink: #f2efe8; --badge-ink: #c9c5bc; --head-rule: 1px solid #c94a4a; --title-font: 800 19px/1.3 "Noto Serif SC", SimSun, serif;
    --mark-bg: #111113; --mark-ink: #f2efe8; --mark-border: 1px solid #c94a4a; --mark-radius: 50%; --mark-shadow: 0 6px 20px #000a;
    --tool-border: 1px solid #ffffff30; --tool-radius: 2px; --tabs-bg: #19191b; --tab-radius: 0;
    --tab-on-bg: transparent; --tab-on-ink: #f2efe8; --tab-on-border: transparent; --tab-on-shadow: inset 0 -2px #c94a4a;
    --card-radius: 2px; --chip-radius: 2px; --btn-radius: 2px; --btn-bg: #c94a4a; --btn-ink: #fff6f2;
    --glyph: "▍"; --glyph-ink: #c94a4a; --result-edge: 3px solid #c94a4a;
    --body-bg: radial-gradient(ellipse at 80% 0%, #ffffff0a, transparent 60%), var(--bg-main);
    --frame-shadow: drop-shadow(0 16px 26px #000000a0); }
:host([data-design="noir"]) .title-name { text-transform: uppercase; letter-spacing: .14em; }
:host([data-design="noir"]) .skill-btn { background: transparent; border-width: 0 0 1px; }
:host([data-design="noir"]) .result-card { background: #2a2a2d; }

/* 装饰艺术 */
:host([data-design="deco"]), .edition-card[data-style="deco"] {
    --art: radial-gradient(circle at 68% 100%, #c9a85a 0 9px, #1b1916 10px 13px, transparent 14px),
        radial-gradient(circle at 68% 100%, transparent 0 60px, #1b1916 61px),
        repeating-conic-gradient(from -90deg at 68% 100%, #c9a85a 0 3deg, transparent 3deg 9deg), #1b1916;
}
:host([data-design="deco"]) { font-family: "Josefin Sans", "Microsoft YaHei", sans-serif; --head-ink: #f3e7c8; --badge-ink: #c9a85a; --head-rule: 3px double #c9a85a;
    --title-font: 600 19px/1.3 "Josefin Sans", "Noto Serif SC", serif;
    --mark-bg: #1b1916; --mark-ink: #e0c27a; --mark-border: 2px solid #c9a85a; --mark-radius: 0;
    --tool-border: 1px solid #c9a85a88; --tool-radius: 0; --tabs-bg: #f1ece1; --tabs-rule: 1px solid #c9a85a; --tab-radius: 0;
    --tab-on-bg: #1b1916; --tab-on-ink: #e9cf8c; --tab-on-border: #1b1916;
    --card-radius: 0; --chip-radius: 0; --btn-radius: 0; --btn-bg: #1b1916; --btn-ink: #ecd290; --btn-shadow: inset 0 0 0 1px #c9a85a;
    --glyph: "◆"; --glyph-ink: #b08f45; --result-edge: 3px solid #b08f45; }
:host([data-design="deco"]) .title-mark { transform: rotate(45deg) scale(.86); }
:host([data-design="deco"]) .title-mark .dice-mark { transform: rotate(-45deg); }
:host([data-design="deco"]) .title-name { text-transform: uppercase; letter-spacing: .2em; }
:host([data-design="deco"]) .section-card { border-image: linear-gradient(90deg, #c9a85a, #e7dcc0 30% 70%, #c9a85a) 1; }
:host([data-design="deco"]) .skill-btn { border-color: #d8ccb0; }

/* 电报局 */
:host([data-design="telegram"]), .edition-card[data-style="telegram"] {
    --art: radial-gradient(circle at 4px 4px, #3a3527 0 1.5px, transparent 2px) 0 calc(100% - 9px) / 9px 8px repeat-x,
        linear-gradient(0deg, transparent 0 6px, #e9c64c 6px 21px, transparent 21px),
        repeating-linear-gradient(90deg, transparent 0 14px, #3a352718 14px 15px), #efeadb;
}
:host([data-design="telegram"]) { font-family: "IBM Plex Mono", "Microsoft YaHei", monospace; --head-rule: 2px solid #3a3527;
    --mark-bg: #e9c64c; --mark-ink: #28261f; --mark-border: 2px solid #28261f; --mark-radius: 2px;
    --tabs-bg: #efeadb; --tab-radius: 0; --tab-on-bg: #28261f; --tab-on-ink: #f1d871; --tab-on-border: #28261f;
    --card-radius: 0; --chip-radius: 0; --btn-radius: 0; --btn-bg: #28261f; --btn-ink: #f1d871;
    --glyph: "■"; --glyph-ink: #c9a42c; --result-edge: 6px solid #e9c64c; }
:host([data-design="telegram"]) .title-name { letter-spacing: .16em; }
:host([data-design="telegram"]) .result-card { background: #fbf9f1; border-left-style: dotted; }
:host([data-design="telegram"]) .section-label { text-transform: uppercase; letter-spacing: .06em; }

/* 航海日志 */
:host([data-design="logbook"]), .edition-card[data-style="logbook"] {
    --art: radial-gradient(circle at 66% 50%, transparent 0 22px, #2f5a73 23px 24px, transparent 25px),
        radial-gradient(circle at 66% 50%, #c4a265 0 2px, transparent 3px),
        repeating-linear-gradient(0deg, #5b84991f 0 1px, transparent 1px 15px), repeating-linear-gradient(90deg, #5b84991f 0 1px, transparent 1px 15px),
        radial-gradient(circle at 66% 50%, transparent 0 15px, #e9ece6 16px),
        conic-gradient(from 45deg at 66% 50%, #2f5a73 0 25%, #c4a265 0 50%, #2f5a73 0 75%, #c4a265 0), #e9ece6;
}
:host([data-design="logbook"]) { font-family: "Noto Serif SC", "Songti SC", SimSun, serif; --head-rule: 2px solid #2f5a73;
    --mark-bg: #2f5a73; --mark-ink: #f3ead6; --mark-border: 2px solid #c4a675; --mark-radius: 50%;
    --tabs-bg: #edf0eb; --tab-radius: 14px; --tab-on-bg: #2f5a73; --tab-on-ink: #f3ead6; --tab-on-border: #2f5a73;
    --card-radius: 6px; --btn-radius: 14px; --btn-bg: #2f5a73; --btn-ink: #f3ead6;
    --glyph: "⚓"; --glyph-ink: #2f5a73; --result-edge: 3px solid #c4a675;
    --body-bg: repeating-linear-gradient(0deg, #2f5a730a 0 1px, transparent 1px 24px), var(--bg-main); }
:host([data-design="logbook"]) .section-label { border-bottom: 1px solid #c4a67588; padding-bottom: 3px; }
:host([data-design="logbook"]) .skill-btn { border-style: solid none; border-radius: 0; background: transparent; }

/* 炼金手稿 */
:host([data-design="alchemy"]), .edition-card[data-style="alchemy"] {
    --art: radial-gradient(circle at 66% 50%, #7a3b2e 0 2px, transparent 3px),
        radial-gradient(circle at 66% 50%, transparent 0 9px, #7a3b2e 10px 11px, transparent 12px 19px, #3f6b5e 20px 21.2px, transparent 22px 26px, #7a3b2e88 27px 27.8px, transparent 28.5px),
        linear-gradient(90deg, transparent 0 74%, #c9a85a55 74% 74.4%, transparent 74.4%),
        radial-gradient(ellipse at 20% 0%, #fff8e6, transparent 70%), #e8dfc8;
}
:host([data-design="alchemy"]) { font-family: "Cormorant Garamond", "Noto Serif SC", SimSun, serif; --head-rule: 1px solid #7a3b2e;
    --mark-bg: #3f6b5e; --mark-ink: #f1e6cd; --mark-border: 1px solid #c9a85a; --mark-radius: 50% 50% 4px 4px;
    --tabs-bg: #efe8d6; --tab-radius: 12px 12px 0 0; --tab-on-bg: #f6f2e8; --tab-on-ink: #7a3b2e; --tab-on-border: #c9b994; --tab-on-shadow: inset 0 2px #7a3b2e;
    --card-radius: 10px 10px 2px 2px; --btn-radius: 10px 10px 2px 2px; --btn-bg: #3f6b5e; --btn-ink: #f6f0e0;
    --glyph: "☉"; --glyph-ink: #7a3b2e; --result-edge: 3px double #7a3b2e; }
:host([data-design="alchemy"]) .result-header { font-variant: small-caps; letter-spacing: .06em; }
:host([data-design="alchemy"]) .skill-btn { border-color: #d6ccb4; }

/* 和纸 · 青海波 */
:host([data-design="washi"]), .edition-card[data-style="washi"] {
    --art: linear-gradient(90deg, #f4f1ea 0 46%, #f4f1eaee 56%, #f4f1ea00 72%),
        radial-gradient(circle at 50% 100%, #2e4a6b 0 3px, #f4f1ea 3px 4.5px, #2e4a6b 4.5px 6.5px, #f4f1ea 6.5px 8px, #2e4a6b 8px 10.5px, transparent 11px) 0 0 / 22px 11px,
        radial-gradient(circle at 50% 100%, #2e4a6b 0 3px, #f4f1ea 3px 4.5px, #2e4a6b 4.5px 6.5px, #f4f1ea 6.5px 8px, #2e4a6b 8px 10.5px, transparent 11px) 11px 5.5px / 22px 11px, #f4f1ea;
}
:host([data-design="washi"]) { font-family: "Noto Serif JP", "Noto Serif SC", SimSun, serif; --head-rule: 2px solid #2e4a6b;
    --mark-bg: #b5483c; --mark-ink: #fbefe6; --mark-border: 1px solid #8d3329; --mark-radius: 3px;
    --tabs-bg: #efece4; --tab-radius: 0; --tab-on-bg: #2e4a6b; --tab-on-ink: #f4f1ea; --tab-on-border: #2e4a6b;
    --card-radius: 2px; --chip-radius: 2px; --btn-radius: 2px; --btn-bg: #2e4a6b; --btn-ink: #f7f5f0;
    --glyph: "●"; --glyph-ink: #b5483c; --result-edge: 3px solid #2e4a6b;
    --body-bg: radial-gradient(circle at 20% 30%, #d5cdb820 0 1px, transparent 1.5px) 0 0 / 7px 9px, var(--bg-main); }
:host([data-design="washi"]) .title-name { letter-spacing: .22em; }
:host([data-design="washi"]) .section-label::before { font-size: 8px; }

/* 极光雪原 */
:host([data-design="aurora"]), .edition-card[data-style="aurora"] {
    --art: radial-gradient(circle at 20% 30%, #ffffffcc 0 .8px, transparent 1.4px) 0 0 / 31px 23px,
        linear-gradient(100deg, transparent 22%, #5fe0b055 40%, #7ec8ff44 55%, #b28cff55 68%, transparent 84%),
        radial-gradient(ellipse 70% 120% at 72% -20%, #4fd6a855, transparent 70%), linear-gradient(180deg, #0f1820, #1b2733);
}
:host([data-design="aurora"]) { --line: #a9c3d22e; --head-ink: #eef6f8; --badge-ink: #9fd8c8; --head-rule: 1px solid #8fd6c466;
    --mark-bg: linear-gradient(160deg, #1f3a43, #2c2a4e); --mark-ink: #c8fff0; --mark-border: 1px solid #8fd6c4; --mark-radius: 14px 4px;
    --tool-border: 1px solid #8fd6c455; --tabs-bg: #18212b; --tab-radius: 4px;
    --tab-on-bg: linear-gradient(100deg, #2d5a52, #3d3a6a); --tab-on-ink: #eafff8; --tab-on-border: transparent;
    --card-radius: 8px 2px; --btn-radius: 8px 2px; --btn-bg: linear-gradient(100deg, #8fd6c4, #a6b8f5); --btn-ink: #13202a;
    --glyph: "✻"; --glyph-ink: #8fd6c4; --result-edge: 3px solid #8fd6c4; }
:host([data-design="aurora"]) .result-card { background: #1f2a35; }

/* 野餐格纹 */
:host([data-design="picnic"]), .edition-card[data-style="picnic"] {
    --art: repeating-linear-gradient(90deg, #c8483e5c 0 10px, transparent 10px 20px), repeating-linear-gradient(0deg, #c8483e5c 0 10px, transparent 10px 20px), #fbf4ec;
}
:host([data-design="picnic"]) { font-family: "Nunito", "Microsoft YaHei", sans-serif; --head-rule: 3px solid #a8403a;
    --mark-bg: #a8403a; --mark-ink: #fff6ee; --mark-border: 2px solid #fff6ee; --mark-radius: 50%;
    --tabs-bg: #f7f1e8; --tab-radius: 99px; --tab-on-bg: #a8403a; --tab-on-ink: #fff6ee; --tab-on-border: #a8403a;
    --card-radius: 12px; --chip-radius: 10px; --btn-radius: 99px; --btn-bg: #a8403a; --btn-ink: #fff8f2;
    --glyph: "✿"; --glyph-ink: #a8403a; --result-edge: 3px dashed #a8403a; }
:host([data-design="picnic"]) .panel-title { background: #fffaf2; padding: 6px 12px 6px 6px; border-radius: 12px; box-shadow: 0 2px 0 #a8403a33; }
:host([data-design="picnic"]) .section-card { border-style: dashed; }

/* 苏打汽水 */
:host([data-design="soda"]), .edition-card[data-style="soda"] {
    --art: radial-gradient(circle at 60% 30%, #ffffffb0 0 3px, transparent 4px), radial-gradient(circle at 68% 66%, #ffffff99 0 5px, transparent 6px),
        radial-gradient(circle at 51% 72%, #ffffff88 0 2px, transparent 3px), radial-gradient(circle at 74% 24%, #ffffff88 0 2.5px, transparent 3.5px),
        radial-gradient(circle at 56% 48%, #ffffff66 0 1.5px, transparent 2.5px), linear-gradient(160deg, #cdeee6, #86d3c6 62%, #62c0b4);
}
:host([data-design="soda"]) { font-family: "Quicksand", "Nunito", "Microsoft YaHei", sans-serif; --head-rule: 2px solid #2f7f75;
    --mark-bg: #fff; --mark-ink: #c8475a; --mark-border: 2px solid #7cc7ba; --mark-radius: 50%;
    --tabs-bg: #eef7f5; --tab-radius: 99px; --tab-on-bg: #2f7f75; --tab-on-ink: #f2fffb; --tab-on-border: #2f7f75;
    --card-radius: 16px; --chip-radius: 99px; --btn-radius: 99px; --btn-bg: #2f7f75; --btn-ink: #f3fffc; --btn-shadow: inset 0 -3px #1f5d55;
    --glyph: "◍"; --glyph-ink: #c8475a; --result-edge: 3px solid #7cc7ba; }
:host([data-design="soda"]) .skill-btn { border-radius: 14px; }

/* 奶油邮戳 */
:host([data-design="post-journal"]), .edition-card[data-style="post-journal"] {
    --art: radial-gradient(circle at 60% 55%, transparent 0 16px, #a758376b 17px 18px, transparent 19px 21px, #a7583779 22px 23px, transparent 24px),
        repeating-linear-gradient(-12deg, transparent 0 5px, #a7583755 5px 6px, transparent 6px 11px) 66% 50% / 25% 9px no-repeat,
        repeating-linear-gradient(0deg, #c6915d25 0 1px, transparent 1px 14px), #f6ead3;
}
:host([data-design="post-journal"]) { font-family: "Source Sans 3", "Microsoft YaHei", sans-serif; --line: #9b6d494e; --head-rule: 3px solid #bc845c;
    --mark-border: 2px dashed #9e5b40; --mark-radius: 1px; --tabs-bg: #f7eedb; --tabs-rule: 1px dashed #ba8e6a; --tab-radius: 3px 3px 0 0;
    --tab-on-bg: #ac6548; --tab-on-ink: #fff9ec; --tab-on-border: #ac6548; --card-radius: 3px; --btn-radius: 2px; --btn-bg: #964c32; --btn-ink: #fff8ec;
    --glyph: "✉"; --glyph-ink: #ac6548;
    --body-bg: repeating-linear-gradient(0deg, #ad85500f 0 1px, transparent 1px 17px), repeating-linear-gradient(90deg, #ad85500f 0 1px, transparent 1px 17px), var(--bg-main); }
:host([data-design="post-journal"]) .title-mark { transform: rotate(-5deg); }
:host([data-design="post-journal"]) :is(.skill-btn,.section-card,.result-card) { border-style: dashed; }
:host([data-design="post-journal"]) .section-card { box-shadow: 3px 3px 0 #e9d6bb; }
:host([data-design="post-journal"]) .section-label { border-bottom: 2px dotted #b48359; padding-bottom: 3px; }

/* 晴空来信 */
:host([data-design="sun-letter"]), .edition-card[data-style="sun-letter"] {
    --art: radial-gradient(circle at 66% 40%, #f6c445 0 13px, #f6c44555 14px 18px, transparent 19px),
        linear-gradient(151deg, transparent 0 78%, #e6d6a0 78% 79.5%, transparent 79.5%),
        linear-gradient(209deg, transparent 0 76%, #e2d29a 76% 77%, transparent 77%), linear-gradient(180deg, #fff8dc, #f6f1df);
}
:host([data-design="sun-letter"]) { --head-rule: 2px solid #245889; --title-font: 800 18px/1.3 "Instrument Sans", "Microsoft YaHei", sans-serif;
    --mark-bg: #245889; --mark-ink: #fff3bf; --mark-border: 1px solid #245889; --mark-radius: 16px 16px 3px 3px;
    --tabs-bg: #fbfaf3; --tab-radius: 9px 9px 2px 2px; --tab-on-bg: #2b5988; --tab-on-ink: #fff8d6; --tab-on-border: #2b5988;
    --card-radius: 7px 15px 7px 7px; --btn-bg: #245889; --btn-ink: #fffbe8; --glyph: "✈"; --glyph-ink: #c4463f; --result-edge: 3px solid #245889; }
:host([data-design="sun-letter"]) .skill-btn .val { border-radius: 99px; background: #e3eaf2; padding: 1px 5px; }
:host([data-design="sun-letter"]) .result-card { border-top: 4px solid #f0cd66; }

/* 花海 */
:host([data-design="flora"]), .edition-card[data-style="flora"] {
    --art: radial-gradient(circle at 63% 38%, #c9a14a 0 5px, transparent 6px),
        radial-gradient(circle at 63% 17%, #d59ac7 0 12px, transparent 13px), radial-gradient(circle at 72% 36%, #bb8ebb 0 12px, transparent 13px),
        radial-gradient(circle at 63% 60%, #dba5cf 0 12px, transparent 13px), radial-gradient(circle at 54% 36%, #cda2ce 0 12px, transparent 13px),
        radial-gradient(circle at 62% 75%, #e7c9e0 0 7px, transparent 8px), linear-gradient(170deg, #f8eef6, #f0e3ef);
}
:host([data-design="flora"]) { --head-rule: 2px solid #a96c9b; --mark-radius: 17px 13px 17px 13px; --mark-bg: #f8eef6; --mark-ink: #803d79;
    --tabs-bg: #f8f1f7; --tab-radius: 48% 48% 12px 12px; --tab-on-bg: #ebd3e6; --tab-on-ink: #6d2f66; --tab-on-border: #d6b0ce;
    --card-radius: 12px 3px 12px 3px; --chip-radius: 12px 3px 12px 3px; --btn-radius: 12px 3px 12px 3px; --btn-bg: #803d79; --btn-ink: #fff4fb;
    --glyph: "❀"; --glyph-ink: #a96c9b; }

/* 银河 */
:host([data-design="orbit"]), .edition-card[data-style="orbit"] {
    --art: radial-gradient(circle at 59% 45%, #eee1ac 0 3px, transparent 4px), radial-gradient(circle at 70% 25%, #a998f6 0 1.5px, transparent 2.5px),
        radial-gradient(circle at 68% 32%, #eee8ff 0 1px, transparent 2px), radial-gradient(circle at 65% 78%, #b6a9ff 0 1px, transparent 2px),
        repeating-radial-gradient(ellipse at 59% 45%, transparent 0 15px, #8c7ed05c 16px 17px, transparent 18px 29px), linear-gradient(120deg, #1d1a3e, #2b2558);
}
:host([data-design="orbit"]) { --line: #a298e040; --head-ink: #f0efff; --badge-ink: #bdb3f5; --head-rule: 1px solid #8c7ed0;
    --mark-bg: #232247; --mark-ink: #eee1ac; --mark-border: 1px solid #887acd; --mark-radius: 50%; --mark-shadow: 0 0 0 3px #a899e72e, 0 6px 20px #0008;
    --tabs-bg: #1c1b33; --tab-radius: 20px; --tab-on-bg: #c3b7ff; --tab-on-ink: #1f1b41; --tab-on-border: transparent;
    --card-radius: 10px 2px; --btn-radius: 20px; --btn-bg: #b3a7fa; --btn-ink: #1b1838; --glyph: "✦"; --glyph-ink: #eee1ac;
    --body-bg: radial-gradient(circle at 76% 10%, #3a3566 0 1px, transparent 2px) 0 0 / 21px 22px, var(--bg-main); }
:host([data-design="orbit"]) .roll-series .number { color: #e6d4a4; }

/* 森林标本 */
:host([data-design="herbarium"]), .edition-card[data-style="herbarium"] {
    --art: radial-gradient(ellipse 24px 9px at 63% 33%, #789365 99%, transparent), radial-gradient(ellipse 27px 9px at 68% 52%, #9aaf7d 99%, transparent),
        radial-gradient(ellipse 21px 8px at 60% 68%, #587451 99%, transparent), linear-gradient(100deg, transparent 0 79%, #6a5a3f 79% 79.6%, transparent 79.6%),
        linear-gradient(170deg, #eef1e2, #e0e8cf);
}
:host([data-design="herbarium"]) { font-family: "Source Sans 3", "Microsoft YaHei", sans-serif; --head-rule: 3px solid #567552;
    --mark-bg: #4c694a; --mark-ink: #f4f6e6; --mark-border: 1px solid #36513a; --mark-radius: 0 14px 0 14px;
    --tabs-bg: #eef0e3; --tab-radius: 0 12px 0 0; --tab-on-bg: #4c694a; --tab-on-ink: #f7f8e9; --tab-on-border: #4c694a;
    --card-radius: 2px; --btn-radius: 2px 12px 2px 2px; --btn-bg: #426145; --btn-ink: #f6f8ec; --glyph: "❦"; --glyph-ink: #6f8a62; }
:host([data-design="herbarium"]) .skill-btn { border-radius: 1px; border-left: 3px solid #7e9668; }
:host([data-design="herbarium"]) .section-card { position: relative; }
:host([data-design="herbarium"]) .section-card::after { content: ""; position: absolute; right: 8px; bottom: 8px; width: 34px; height: 12px; border: 1px solid #b4bd9e; background: #f8f8ef; pointer-events: none; }

/* 雨夜霓虹 */
:host([data-design="neon-rain"]), .edition-card[data-style="neon-rain"] {
    --art: repeating-linear-gradient(110deg, transparent 0 13px, #8fc3c033 13px 14px, transparent 14px 27px),
        radial-gradient(ellipse 30% 80% at 66% 50%, #ff9f9a40, transparent 70%),
        linear-gradient(90deg, transparent 0 84%, #ff9f9a 84% 84.8%, transparent 84.8% 88%, #8ff0e0 88% 88.6%, transparent 88.6%), linear-gradient(180deg, #13212a, #1d3036);
}
:host([data-design="neon-rain"]) { --line: #8bb6b745; font-family: "IBM Plex Mono", "Microsoft YaHei", monospace; --head-ink: #ffe3df; --badge-ink: #8ff0e0; --head-rule: 1px solid #ff9f9a;
    --mark-bg: #172327; --mark-ink: #ffb9b3; --mark-border: 1px solid #ff9f9a; --mark-radius: 6px; --mark-shadow: 0 0 14px #ff9f9a66;
    --tool-border: 1px solid #8ff0e055; --tabs-bg: #18262a; --tab-radius: 2px;
    --tab-on-bg: #3c2f37; --tab-on-ink: #ffd5d0; --tab-on-border: transparent; --tab-on-shadow: inset 0 -2px #ff9f9a, 0 4px 10px -6px #ff9f9a;
    --card-radius: 3px; --btn-radius: 3px; --btn-bg: #ffaaa1; --btn-ink: #272128; --btn-shadow: 0 0 12px #ff9f9a55; --glyph: "//"; --glyph-ink: #8ff0e0; }
:host([data-design="neon-rain"]) .title-name { text-shadow: 0 0 10px #ff9f9a88; }

/* 塔罗牌 */
:host([data-design="tarot"]), .edition-card[data-style="tarot"] {
    --art: radial-gradient(circle at 58% 52%, #efc57c 0 3px, transparent 4px),
        radial-gradient(circle at 58% 52%, transparent 0 15px, #ddb373 16px 17px, transparent 18px 22px, #ddb373 23px 24px, transparent 25px),
        repeating-conic-gradient(from 0deg at 58% 52%, #ddb37322 0 4deg, transparent 4deg 15deg),
        linear-gradient(90deg, #352639 0 64%, #4c3850 64% 100%);
}
:host([data-design="tarot"]) { font-family: "Cormorant Garamond", "Noto Serif SC", SimSun, serif; --line: #b2926650; --head-ink: #fbecd0; --badge-ink: #ddb373; --head-rule: 3px double #ac845c;
    --mark-bg: #2a2230; --mark-ink: #efc57c; --mark-border: 3px double #cba06d; --mark-radius: 4px;
    --tool-border: 1px solid #cba06d77; --tabs-bg: #2f2735; --tab-radius: 35% 35% 3px 3px; --tab-on-bg: #6b4a5c; --tab-on-ink: #fff0cb; --tab-on-border: #a4866588;
    --card-radius: 4px; --btn-radius: 3px; --btn-bg: #e5bf86; --btn-ink: #2a2230; --glyph: "✧"; --glyph-ink: #e5bf86; }
:host([data-design="tarot"]) :is(.skill-btn,.section-card,.result-card) { border: 3px double #a486656b; }
:host([data-design="tarot"]) .result-header { text-align: center; letter-spacing: .08em; }

/* 像素街机 */
:host([data-design="pixel"]), .edition-card[data-style="pixel"] {
    --art: linear-gradient(90deg, transparent 0 80%, #f6d765 80% 82%, transparent 82% 84%, #ff99a6 84% 86%, transparent 86% 88%, #8fd4ff 88% 90%, transparent 90%) 0 70% / 100% 8px no-repeat,
        repeating-linear-gradient(90deg, #8e73b52c 0 1px, transparent 1px 12px), repeating-linear-gradient(0deg, #8e73b52c 0 1px, transparent 1px 12px), #2c2338;
}
:host([data-design="pixel"]) { font-family: "IBM Plex Mono", "Microsoft YaHei", monospace; --line: #b09acd55; --head-ink: #fdf3fa; --badge-ink: #f6d765; --head-rule: 3px solid #b09bd8;
    --title-font: 900 18px/1.3 "Courier Prime", "Microsoft YaHei", monospace;
    --mark-bg: #2a2236; --mark-ink: #f8dd71; --mark-border: 2px solid #f8dd71; --mark-radius: 0; --mark-shadow: 3px 3px #161021;
    --tool-radius: 0; --tool-border: 2px solid #b09bd8; --tabs-bg: #261f31; --tabs-rule: 2px solid #a68dc3; --tab-radius: 0;
    --tab-on-bg: #f6d765; --tab-on-ink: #2d1f3a; --tab-on-border: #f6d765;
    --card-radius: 0; --chip-radius: 0; --btn-radius: 0; --btn-bg: #f6d765; --btn-ink: #2d1f3a; --btn-shadow: 2px 3px #15111d; --glyph: "▶"; --glyph-ink: #f6d765; }
:host([data-design="pixel"]) .skill-btn { border-color: #5f4d78; box-shadow: 2px 2px #17111f; }
:host([data-design="pixel"]) .roll-series .number { color: #f6d765; }

/* 动森 · 岛屿日常 */
:host([data-design="island"]), .edition-card[data-style="island"] {
    --art: radial-gradient(ellipse 26px 16px at 62% 56%, #89ad69 95%, transparent 98%), radial-gradient(circle at 62% 30%, #6f9555 0 6px, transparent 7px),
        radial-gradient(ellipse 40px 14px at 60% 88%, #e0c48f 95%, transparent 98%), linear-gradient(180deg, #e7f1e2 0 60%, #cfe6e2 60%);
}
:host([data-design="island"]) { --line: #8b9d6a55; font-family: "Nunito", "Microsoft YaHei", sans-serif; --head-rule: 3px solid #c39f66;
    --mark-bg: #72925a; --mark-ink: #fff9dc; --mark-border: 1px solid #5d7a49; --mark-radius: 55% 26% 50% 30%;
    --tabs-bg: #f5f0dc; --tab-radius: 10px 10px 2px 2px; --tab-on-bg: #c5d69f; --tab-on-ink: #29391f; --tab-on-border: #a7bc80;
    --card-radius: 4px 13px; --chip-radius: 4px 13px; --btn-radius: 12px; --btn-bg: #557248; --btn-ink: #fffbe8; --glyph: "❀"; --glyph-ink: #d29a4a; }
:host([data-design="island"]) .skill-btn { background: #fbf8ea; }
:host([data-design="island"]) .section-label { border-bottom: 2px dotted #769069; padding-bottom: 3px; }

/* 玉桂狗 · 云朵咖啡 */
:host([data-design="cloud-cafe"]), .edition-card[data-style="cloud-cafe"] {
    --art: radial-gradient(circle at 59% 48%, #fcfdff 0 15px, transparent 16px), radial-gradient(circle at 65% 58%, #fcfdff 0 21px, transparent 22px),
        radial-gradient(circle at 69% 49%, #fcfdff 0 11px, transparent 12px), radial-gradient(circle at 64% 30%, #ffffffaa 0 7px, transparent 8px), linear-gradient(180deg, #d7ecfa, #e8f4fb);
}
:host([data-design="cloud-cafe"]) { --line: #7ca8c440; font-family: "Quicksand", "Microsoft YaHei", sans-serif; --head-rule: 2px dashed #a3c6df;
    --mark-radius: 50% 46% 44% 48%; --mark-border: 2px solid #abcbe3; --mark-ink: #457eaa;
    --tabs-bg: #f3f8fc; --tab-radius: 20px; --tab-on-bg: #d3e9f8; --tab-on-ink: #285576; --tab-on-border: #b3d3ea;
    --card-radius: 16px; --chip-radius: 18px; --btn-radius: 20px; --btn-bg: #457eaa; --btn-ink: #f6fbff; --glyph: "☁"; --glyph-ink: #8fb9d9; }
:host([data-design="cloud-cafe"]) .skill-btn .val { color: #305b81; padding-inline: 6px; background: #e2eef8; border-radius: 22px; }
:host([data-design="cloud-cafe"]) .result-card { background: #fbfdff; border: 2px dashed #b3d0e4; }

/* 自嘲熊 · 涂鸦信纸 */
:host([data-design="comic"]), .edition-card[data-style="comic"] {
    --art: radial-gradient(ellipse 24px 14px at 64% 50%, #fffdf8 0 90%, #23282c 92% 100%, transparent 102%), linear-gradient(106deg, #fffaf1 0 70%, #f2d4bd 70%);
}
:host([data-design="comic"]) { --line: #282a2d55; font-family: "Nunito", "Microsoft YaHei", sans-serif; --head-rule: 2px solid #252b30;
    --title-font: 900 19px/1.3 "Barlow", "Microsoft YaHei", sans-serif;
    --mark-border: 2px solid #20272b; --mark-radius: 5px; --mark-ink: #272729; --mark-shadow: 3px 3px 0 #23282c;
    --tool-border: 2px solid #252b30; --tool-radius: 6px; --tabs-bg: #fffaf1; --tabs-rule: 2px solid #252b30;
    --tab-on-bg: #f5d4bc; --tab-on-ink: #272729; --tab-on-border: #272729; --tab-on-shadow: 2px 2px #272729;
    --card-radius: 6px; --btn-radius: 6px; --btn-bg: #2f3337; --btn-ink: #fff8ec; --btn-shadow: 2px 2px #d39572; --glyph: "★"; --glyph-ink: #d39572; }
:host([data-design="comic"]) .title-mark { transform: rotate(-4deg); }
:host([data-design="comic"]) :is(.skill-btn,.section-card,.result-card) { border: 1.5px solid #30383c; }
:host([data-design="comic"]) .result-card { border-radius: 12px 12px 12px 2px; box-shadow: 3px 3px #282c2e; }

/* 布丁狗 · 焦糖布丁 */
:host([data-design="pudding"]), .edition-card[data-style="pudding"] {
    --art: radial-gradient(circle at 68% 30%, #ffffff88 0 3px, transparent 4px),
        repeating-linear-gradient(90deg, #d4994a1a 0 1px, transparent 1px 12px), linear-gradient(90deg, #fae7ac 0 74%, #f3d280 74%);
}
.edition-card[data-style="pudding"] .edition-preview::after { right: 8%; bottom: 5px; width: 48px; height: 37px; background: var(--pudding-sticker) center/contain no-repeat; }
:host([data-design="pudding"]) { --line: #ae783f48; font-family: "Nunito", "Microsoft YaHei", sans-serif; --head-rule: 4px solid #a86938;
    --mark-bg: var(--pudding-sticker) center/87% auto no-repeat, #fff1b8; --mark-border: 1px solid #b68245; --mark-radius: 10px 10px 6px 6px; --mark-ink: #603521;
    --tool-bg: #fff5d4; --tool-border: 1px solid #ad7441; --tabs-bg: #fbf2d6; --tab-radius: 7px 7px 3px 3px;
    --tab-on-bg: #99582c; --tab-on-ink: #fff5d6; --tab-on-border: #99582c;
    --card-radius: 10px 10px 4px 4px; --btn-radius: 10px; --btn-bg: #8b4b26; --btn-ink: #fff6d8; --glyph: "●"; --glyph-ink: #c88a3e; --result-edge: 3px solid #b5773f; }
:host([data-design="pudding"]) :is(.title-mark,.float-ball) .dice-mark { visibility: hidden; }
:host([data-design="pudding"]) .result-card { border-top: 4px solid #b5773f; }

/* 樱吹雪 */
:host([data-design="sakura"]), .edition-card[data-style="sakura"] {
    --art: radial-gradient(ellipse 5px 3.5px at 58% 28%, #f2b3c3 95%, transparent), radial-gradient(ellipse 4px 3px at 66% 62%, #f6c6d2 95%, transparent),
        radial-gradient(ellipse 5px 3.5px at 72% 36%, #eba6b8 95%, transparent), radial-gradient(ellipse 3.5px 2.5px at 52% 70%, #f6c6d2 95%, transparent),
        radial-gradient(circle at 64% 150%, #f5d5dd 0 36px, transparent 37px), linear-gradient(180deg, #fdf5f6, #f7e8eb);
}
:host([data-design="sakura"]) { --head-ink: var(--text-main); --badge-ink: var(--text-muted); --tool-bg: #ffffffcc; --tool-ink: var(--text-main); --tool-border: 1px solid var(--line); font-family: "Noto Serif JP", "Noto Serif SC", SimSun, serif; --head-rule: 2px solid #d89aa8;
    --mark-bg: #fbeff2; --mark-ink: #a84a63; --mark-border: 1px solid #e3a9b7; --mark-radius: 50%;
    --tabs-bg: #faf3f4; --tab-radius: 12px 12px 3px 3px; --tab-on-bg: #f1d7de; --tab-on-ink: #8a3a50; --tab-on-border: #e3b4c0;
    --card-radius: 10px 3px; --btn-radius: 12px; --btn-bg: #a84a63; --btn-ink: #fff6f8; --glyph: "✿"; --glyph-ink: #e39aae; --result-edge: 3px solid #e3a9b7; }

/* 枯山水 */
:host([data-design="zen"]), .edition-card[data-style="zen"] {
    --art: radial-gradient(ellipse 15px 10px at 64% 55%, #6d6f68 0 92%, transparent 98%), radial-gradient(ellipse 7px 5px at 72% 40%, #84867e 0 92%, transparent 98%),
        repeating-radial-gradient(ellipse at 64% 55%, transparent 0 18px, #c3beaf 18px 19px, transparent 19px 23px),
        repeating-linear-gradient(0deg, #ebe8df 0 4px, #d6d2c5 4px 5px);
}
:host([data-design="zen"]) { --head-ink: var(--text-main); --badge-ink: var(--text-muted); --tool-bg: #ffffffcc; --tool-ink: var(--text-main); --tool-border: 1px solid var(--line); font-family: "Noto Serif JP", "Noto Serif SC", SimSun, serif; --head-rule: 3px solid #6b5d4f;
    --mark-bg: #5e605a; --mark-ink: #f1efe8; --mark-border: 1px solid #45473f; --mark-radius: 46% 54% 50% 50% / 58% 52% 48% 42%;
    --tabs-bg: #eeece6; --tab-radius: 0; --tab-on-bg: transparent; --tab-on-ink: #2a2c28; --tab-on-border: transparent; --tab-on-shadow: inset 0 -2px #4f5a4c;
    --card-radius: 2px; --chip-radius: 2px; --btn-radius: 2px; --btn-bg: #4f5a4c; --btn-ink: #f4f3ef; --glyph: "〜"; --glyph-ink: #8f927f; --result-edge: 3px solid #6b5d4f;
    --body-bg: repeating-linear-gradient(0deg, #4f5a4c08 0 1px, transparent 1px 7px), var(--bg-main); }

/* 朱漆鸟居 */
:host([data-design="torii"]), .edition-card[data-style="torii"] {
    --art: linear-gradient(180deg, #2b2421 0 4px, #b23a2a 4px 11px, transparent 11px),
        linear-gradient(90deg, transparent 0 56%, #b23a2a 56% 59%, transparent 59% 70%, #b23a2a 70% 73%, transparent 73%),
        radial-gradient(ellipse 70% 90% at 64% 120%, #f0d9cf, transparent 70%), #f7f1e8;
}
:host([data-design="torii"]) { --head-ink: var(--text-main); --badge-ink: var(--text-muted); --tool-bg: #ffffffcc; --tool-ink: var(--text-main); --tool-border: 1px solid var(--line); font-family: "Noto Serif JP", "Noto Serif SC", SimSun, serif; --head-rule: 3px solid #b23a2a;
    --mark-bg: #b23a2a; --mark-ink: #fbefe4; --mark-border: 1px solid #2b2421; --mark-radius: 2px;
    --tabs-bg: #f3ede4; --tab-radius: 0; --tab-on-bg: #b23a2a; --tab-on-ink: #fff4ea; --tab-on-border: #b23a2a; --tab-on-shadow: inset 0 3px #2b2421;
    --card-radius: 0; --chip-radius: 0; --btn-radius: 0; --btn-bg: #b23a2a; --btn-ink: #fff6ee; --btn-shadow: inset 0 3px #2b2421;
    --glyph: "⛩"; --glyph-ink: #b23a2a; --result-edge: 4px solid #b23a2a; }
:host([data-design="torii"]) .section-label { border-bottom: 1px solid #d9b3a8; padding-bottom: 3px; }

/* 夏祭灯笼 */
:host([data-design="matsuri"]), .edition-card[data-style="matsuri"] {
    --art: radial-gradient(ellipse 7px 9px at 56% 52%, #e0574a 0 92%, transparent 98%), radial-gradient(ellipse 7px 9px at 63% 62%, #f3e6c8 0 92%, transparent 98%),
        radial-gradient(ellipse 7px 9px at 70% 52%, #e0574a 0 92%, transparent 98%), radial-gradient(ellipse 30% 70% at 63% 60%, #e0574a33, transparent 70%),
        linear-gradient(172deg, transparent 0 38%, #8a8fa877 38% 39.5%, transparent 39.5%), linear-gradient(180deg, #171b27, #262c40);
}
:host([data-design="matsuri"]) { --line: #b5b1a830; --head-ink: #f5ecdc; --badge-ink: #e0574a; --head-rule: 2px solid #e0574a;
    --mark-bg: #e0574a; --mark-ink: #fff3e6; --mark-border: 1px solid #f3e6c8; --mark-radius: 45%/50%; --mark-shadow: 0 0 16px #e0574a66;
    --tool-border: 1px solid #f3e6c855; --tabs-bg: #1e2231; --tab-radius: 4px; --tab-on-bg: #3a2f38; --tab-on-ink: #ffd8cf; --tab-on-border: transparent; --tab-on-shadow: inset 0 -2px #e0574a;
    --card-radius: 6px; --btn-radius: 99px; --btn-bg: #e0574a; --btn-ink: #fff6ee; --glyph: "◉"; --glyph-ink: #e0574a; --result-edge: 3px solid #e0574a; }

/* 车卡与 HP */
.creator-attrs { display: grid; gap: 5px; }
.creator-attr { display: grid; grid-template-columns: 4.4em 4.2em minmax(3.4em, 1fr) 33px; align-items: center; gap: 6px; }
.creator-attr-custom { grid-template-columns: 4.4em 4.2em minmax(3.4em, 1fr) auto 33px; }
.creator-attr-percentile { grid-template-columns: 4.4em 6.2em minmax(3.4em, 1fr) 33px; }
.rules-edition { font-size: .7em; font-weight: 600; }
.creator-attr-name small { display: block; font-size: 10px; color: var(--text-muted); }
.creator-dice { font-size: 11px; color: var(--text-muted); }
.creator-attr .form-input { min-height: 30px; padding: 2px 5px; text-align: center; }
.creator-derived { display: flex; flex-wrap: wrap; gap: 6px; }
.creator-chip { display: grid; min-width: 4.2em; padding: 4px 9px; border: 1px solid var(--line); border-radius: var(--chip-radius); background: var(--bg-main); text-align: center; }
.creator-chip small { color: var(--text-muted); font-size: 10.5px; }
.creator-chip b { color: var(--accent); }
.creator-points { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12px; }
.creator-points b { color: var(--accent); }
.panel-body .over { color: var(--danger); }
.creator-skills { display: grid; gap: 3px; }
.creator-skill { display: grid; grid-template-columns: minmax(0, 1fr) 38px 52px 52px 34px; align-items: center; gap: 5px; }
.creator-skill > :not(:first-child) { text-align: center; }
.creator-skill .number { justify-self: stretch; }
.nowrap { white-space: nowrap; flex: none; }
.lore-rule { min-height: 9em; margin-top: 6px; resize: vertical; font-size: 12px; line-height: 1.5; }
.custom-roll-box #creator-attr-name, .custom-roll-box #creator-skill-name { flex: 1 1 6em; min-width: 0; }
.creator-skill.head { color: var(--text-muted); font-size: 11px; }
.creator-skill .form-input { min-height: 28px; padding: 2px 4px; text-align: center; }
.creator-skill.occ > span:nth-child(2) { font-weight: 700; }
.char-actions { flex-wrap: wrap; justify-content: flex-end; }
.hp-line { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 12px; }
.hp-line .btn-icon { min-width: 24px; min-height: 22px; padding: 0; }
.hp-bar { width: 64px; height: 6px; border-radius: 3px; background: linear-gradient(90deg, var(--danger) var(--hp), var(--bg-hover) var(--hp)); }
:host .panel .creator-btn { display: grid; place-items: center; padding: 0; border-color: transparent; background: transparent; box-shadow: none; color: inherit; }
:host .panel .creator-btn svg { width: 19px; height: 19px; display: block; }

/* 所有主题：紧凑题头，标题单行；导航文字不换行。 */
:host .panel .panel-header { min-height: 0; padding: 7px 10px 7px 12px; align-items: center; }
:host .panel .panel-title { align-self: center; gap: 8px; }
:host .panel .title-mark { width: 30px; height: 30px; }
:host .panel .title-mark .dice-mark { width: 18px; height: 18px; }
:host .panel .title-name { font-size: 16px; line-height: 1.25; letter-spacing: .06em; white-space: nowrap; }
:host .panel .panel-title-badge { display: none; }
:host .panel .close-btn { width: 30px; height: 30px; font-size: 19px; }
:host .panel .panel-sync-btn { min-height: 30px; padding: 2px 7px; font-size: 12px; white-space: nowrap; }
:host .panel .nav-tabs { padding: 5px 6px; gap: 2px; }
:host .panel .nav-tab { min-height: 31px; padding: 3px 0; font-size: 12.5px; letter-spacing: 0; white-space: nowrap; }
:host([data-design="handheld"]) .panel .panel-header { padding-bottom: 15px; }
:host([data-design="handheld"]) .panel .title-mark .dice-mark { width: 12px; height: 12px; }
@media (max-width: 380px) {
    :host .panel .title-name { font-size: 15px; letter-spacing: .02em; }
    :host .panel .nav-tab { font-size: 11.5px; }
    :host .panel .nav-tabs { padding-inline: 4px; }
}

/* 红白游戏机：不对称圆角机身 */
:host([data-design="handheld"]) .panel { border-radius: 14px 14px 46px 14px; }
:host([data-design="handheld"]) .panel-body { border-radius: 4px 4px 38px 6px; }
:host([data-design="handheld"]) .float-ball { border-radius: 10px 10px 22px 10px; }

/* 旧主题的题头和预览补充 */
:host([data-design="garden"]) .section-label::before { content: "◈"; color: #8b3d3b; }
:host([data-design="ink"]) .section-label::before { content: "〇"; color: #82382c; font-size: 10px; }
:host([data-design="sonar"]) .section-label::before { content: "◎"; color: #91dece; }
:host([data-design="gazette"]) .section-label::before { content: "¶"; color: #843e2d; }
:host([data-design="gazette"]) .panel-header { background: repeating-linear-gradient(90deg, transparent 0 60px, #59453922 60px 61px), #efe2c4; }

:host { --pudding-sticker:url("data:image/png;base64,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"); }
`;
    const FRAME_CSS = buildFrameCss();

    const PAGE_CSS = `
:host([data-standalone]) { display: block; font-size: 1rem; }
:host([data-standalone]) .panel { position: relative; width: 100%; max-height: none; }
:host([data-standalone]) .panel-header { padding-inline: clamp(12px, 3vw, 28px); cursor: default; touch-action: auto; }
:host([data-standalone]) .panel .title-name { font-size: clamp(20px, 3vw, 32px); }
:host([data-standalone]) .panel .creator-btn { width: auto; padding: 0 9px; font: inherit; font-size: .875rem; white-space: nowrap; }
:host([data-standalone]) .panel .nav-tab { min-height: 42px; font-size: .9rem; }
:host([data-standalone]) .panel-body { padding: clamp(12px, 3vw, 26px); min-height: 20rem; overflow: visible; }
:host([data-standalone]) :is(.form-label, .hint, .char-item-info) { font-size: .875rem; }
:host([data-standalone]) :is(.form-input, .input-field, select) { font-size: 1rem; }
:host([data-standalone]) .skill-btn .val { flex: none; white-space: nowrap; }
:host([data-standalone]) .edition-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 135px), 1fr)); }
@media (min-width: 700px) {
    :host([data-standalone]) .grid-btn-container { grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr)); }
}
@media (max-width: 440px) {
    :host([data-standalone]) .panel .nav-tabs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    :host([data-standalone]) .title-mark { width: 30px; height: 30px; }
}
`;

    function updateThemeStyle() {
        container.dataset.design = themeDesigns[state.currentTheme]?.id ?? '';
        container.style.setProperty('--ball-size', state.ballSize + 'px');
        const palette = Object.entries(THEMES[state.currentTheme]).map(([key, value]) => `${key}: ${value};`).join('\n');
        styleEl.textContent = `:host {${palette}}\n` + BASE_CSS + '\n' + FRAME_CSS + (standalone ? PAGE_CSS : '');
    }
    updateThemeStyle();


    const diceIcon = `<svg class="dice-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z M12 2 7 15l14 2 M12 2l5 13L3 17 M7 15h10l-5 7Z"/></svg>`;
    const ballEl = targetDoc.createElement('button');
    ballEl.type = 'button';
    ballEl.className = 'float-ball';
    ballEl.title = '点击打开骰盅，按住拖动';
    ballEl.setAttribute('aria-label', '显隐调查员骰盅');
    ballEl.innerHTML = diceIcon;
    if (!standalone) shadow.appendChild(ballEl);

    const panelEl = targetDoc.createElement('section');
    panelEl.className = 'panel hidden';
    panelEl.classList.toggle('dark', themeIsDark(state.currentTheme));
    panelEl.setAttribute('aria-label', '调查员骰盅');
    panelEl.innerHTML = `
        <header class="panel-header" id="drag-header"${standalone ? '' : ' title="可拖动面板"'}>
            <div class="panel-title">
                <span class="title-mark">${diceIcon}</span>
                <div class="title-name">调查员骰盅 <span class="rules-edition" id="rules-edition-label">COC${state.edition}</span></div>
            </div>
            <div class="panel-tools">
                ${standalone
                    ? '<button type="button" class="panel-sync-btn creator-btn" id="btn-open-creator">投掷调查员</button>'
                    : `<button type="button" class="close-btn creator-btn" id="btn-open-creator" title="投掷新调查员" aria-label="投掷新调查员"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg></button>
                <button type="button" class="close-btn" id="btn-close-panel" title="收起面板" aria-label="收起面板">×</button>`}
            </div>
        </header>
        <p id="panel-sync-status" class="panel-sync-status" aria-live="polite" hidden></p>
        <nav class="nav-tabs" aria-label="骰盅功能">
            ${[['roll', '投骰'], ['opposed', '对抗'], ['combat', '战斗轮'], ['san', '理智'], ['chars', '角色'], ['settings', '设置']]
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
        if (standalone) return;
        place(ballEl, positions.get(ballEl) ?? {
            left: targetWin.innerWidth - ballEl.offsetWidth - 14, top: targetWin.innerHeight * .6
        });
        const savedPanel = positions.get(panelEl);
        const viewportHeight = targetWin.innerHeight;
        const composerBounds = targetDoc.getElementById('send_form')?.getBoundingClientRect();
        const bottom = !savedPanel && composerBounds?.height > 0 && composerBounds.top > viewportHeight * .45
            ? Math.min(composerBounds.top - 8, viewportHeight - 8) : viewportHeight - 8;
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
        for (const id of ['st-coc6-wand-item', 'st-coc6-composer-launcher']) {
            targetDoc.getElementById(id)?.setAttribute('aria-expanded', String(open));
        }
        if (open) {
            refreshMvu(false);
            renderTabContent();
        }
    }

    function togglePanel() {
        setPanelOpen(panelEl.classList.contains('hidden'));
    }

    let sizeObserver;
    if (!standalone) {
        enableDrag(ballEl, ballEl, togglePanel);
        enableDrag(panelEl, shadow.getElementById('drag-header'));
        shadow.getElementById('btn-close-panel').onclick = () => setPanelOpen(false);
        sizeObserver = new targetWin.ResizeObserver(() => {
            if (!panelEl.classList.contains('dragging')) placeWidgets();
        });
        sizeObserver.observe(panelEl);
        targetWin.addEventListener('resize', placeWidgets, { signal: listeners.signal });
        updateBallVisibility();
        setPanelOpen(false);
    }
    shadow.getElementById('btn-open-creator').onclick = () => {
        state.currentTab = 'create';
        state.editingChar = null;
        state.importingCharacters = false;
        if (panelEl.classList.contains('hidden')) setPanelOpen(true);
        renderTabContent(true);
    };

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
            if (key === 'coc_dice_characters') scheduleLoreSync();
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

    const checkRulesText = {
        '6': '六版阻力表。现有房规为 1–5 大成功、96–100 大失败，目标值一半以内为困难成功。',
        '7': '七版对抗比较成功等级。常规、困难、极难的目标分别是全值、二分之一和五分之一。01 大成功，目标低于 50 时 96–100 大失败，否则仅 100 大失败。'
    };

    function isFumble(roll, target) {
        return roll === 100 || (target < 50 && roll >= 96);
    }

    function percentileModifierOptions(selected) {
        return [[0, '无'], [1, '奖励 1 颗'], [2, '奖励 2 颗'], [-1, '惩罚 1 颗'], [-2, '惩罚 2 颗']]
            .map(([value, label]) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`).join('');
    }

    function rollCheck(value, { difficulty = 1, modifier = 0 } = {}) {
        const seven = state.edition === '7';
        const base = statValue(value, 50);
        const target = Math.floor(base / difficulty);
        const candidates = modifier === 0 ? [rollDie(100)] : (() => {
            const units = rollDie(10) - 1;
            return Array.from({ length: Math.abs(modifier) + 1 }, () => 10 * (rollDie(10) - 1) + units || 100);
        })();
        const roll = modifier < 0 ? Math.max(...candidates) : Math.min(...candidates);
        const dice = modifier === 0 ? '' : `（${modifier > 0 ? '奖励' : '惩罚'}骰 ${candidates.join(' / ')}）`;
        let rank = 0;
        if (seven ? isFumble(roll, target) : roll >= 96) rank = -1;
        else if (base > 0 && roll <= (seven ? 1 : 5)) rank = 5;
        else if (roll > target) rank = 0;
        else if (seven && roll <= Math.floor(base / 5)) rank = 4;
        else if (roll <= Math.floor(base / 2)) rank = 3;
        else rank = 2;
        const [level, badgeClass] = {
            '-1': ['大失败', 'badge-fumble'], 0: ['失败', 'badge-fail'], 2: [seven ? '常规成功' : '成功', 'badge-success'],
            3: ['困难成功', 'badge-hard'], 4: ['极难成功', 'badge-hard'], 5: ['大成功', 'badge-crit']
        }[rank];
        return { roll, target, level, badgeClass, rank, success: rank > 0, dice };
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

    function rollExpression(parsed, maximize = false) {
        let total = 0;
        const detail = parsed.terms.map((term, index) => {
            const die = () => maximize ? (term.sign > 0 ? term.sides : 1) : rollDie(term.sides);
            const dice = term.count ? Array.from({ length: term.count }, die) : null;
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
            settings: renderSettingsTab,
            create: renderCreatorTab
        };
        render[state.currentTab](content);
        if (resetScroll) content.scrollTop = 0;
        placeWidgets();
    }

    // AI 请求只借用现有骰式和检定，结果由玩家决定何时填入。
    const savedAiRolls = readStoredJson('coc_dice_ai_rolls');
    const aiRollCache = new Map(Array.isArray(savedAiRolls)
        ? savedAiRolls.filter(pair => Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string')
        : []);
    let aiRollResult = null;
    let aiRollNotice = '';

    function latestAiReply() {
        const last = getLastMessageId?.();
        if (!Number.isInteger(last) || last < 0 || typeof getChatMessages !== 'function') return null;
        for (let end = last; end >= 0; end -= 80) {
            const start = Math.max(0, end - 79);
            const reply = getChatMessages(`${start}-${end}`, { role: 'assistant' }).filter(row => row.role === 'assistant').at(-1);
            if (reply) return reply;
        }
        return null;
    }

    function prepareAiRoll(request, characters) {
        if (!request || typeof request !== 'object' || Array.isArray(request)) throw new Error('每项骰子请求须为 JSON 对象。');
        const { dice, label, character, skill, attribute, difficulty = 1, modifier = 0 } = request;
        if (typeof dice === 'string' && skill === undefined && attribute === undefined && dice.length <= 100) {
            const parsed = parseDiceExpression(dice);
            if (!parsed) throw new Error('AI 回复中有无效的骰式。');
            const heading = typeof label === 'string' ? label.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
            return () => `${heading ? heading + ' · ' : ''}${describeExpression(rollExpression(parsed))}`;
        }
        const skillCheck = typeof skill === 'string' && attribute === undefined;
        const attrCheck = typeof attribute === 'string' && skill === undefined;
        if (dice !== undefined || (!skillCheck && !attrCheck) || typeof character !== 'string') {
            throw new Error('请填写骰式，或指定一名角色和一项技能或属性。');
        }
        if (![1, 2, 5].includes(difficulty) || !Number.isInteger(modifier) || Math.abs(modifier) > 2
            || (state.edition === '6' && (difficulty !== 1 || modifier !== 0))) {
            throw new Error('AI 请求的难度或奖惩骰不适用于当前规则。');
        }
        const char = characters.find(entry => entry.name === character.trim());
        if (!char) throw new Error(`角色档案里找不到「${character.trim().slice(0, 80)}」。`);
        const name = (skillCheck ? skill : attribute).trim();
        const base = attrCheck ? baseAttributes.find(attr => attr.name === name || attr.key === name.toUpperCase()) : undefined;
        const stats = skillCheck ? char.skills : char.attrs;
        const key = [name, base?.name, base?.key].find(candidate => candidate && Object.hasOwn(stats, candidate));
        const value = key ? numericStat(stats[key]) : null;
        if (value === null) throw new Error(`「${char.name}」未录入「${name.slice(0, 80)}」。`);
        const target = skillCheck ? value : attributeCheckTarget(char, key, value);
        return () => `${char.name} · ${key} · ${describeCheck(rollCheck(target, { difficulty, modifier }))}`;
    }

    function readAiRoll(reply, manual = false) {
        const chat = getAiChatId();
        const id = reply?.message_id;
        const message = reply?.message;
        const bodies = typeof message === 'string'
            ? [...message.matchAll(/<coc_roll\s*>([\s\S]*?)<\/coc_roll\s*>/gi)].map(([, body]) => body.trim())
            : [];
        if (!chat || !Number.isInteger(id) || !bodies.length) {
            if (manual) {
                aiRollResult = null;
                aiRollNotice = reply ? '最新 AI 回复里没有完整的投骰请求。' : '当前聊天没有可读取的 AI 回复。';
                renderAiRollResult();
            }
            return;
        }
        const swipe = reply.swipe_id ?? 0;
        try {
            if (bodies.reduce((total, body) => total + body.length, 0) > 4096) throw new Error('AI 投骰请求过长。');
            const requests = bodies.flatMap(body => {
                try {
                    const parsed = JSON.parse(body.replace(/^\x60{3}(?:json)?\s*|\x60{3}$/gi, ''));
                    return Array.isArray(parsed) ? parsed : [parsed];
                } catch {
                    throw new Error('AI 投骰块里的 JSON 格式无效。');
                }
            });
            if (requests.length < 1 || requests.length > 12) throw new Error('一条 AI 回复可请求 1–12 项投骰。');
            const cacheKey = JSON.stringify([chat, id, swipe, requests]);
            let text = aiRollCache.get(cacheKey);
            if (text !== undefined && !manual) return;
            if (text === undefined) {
                refreshMvu(false);
                const characters = effectiveCharacters();
                const rolls = requests.map(request => prepareAiRoll(request, characters));
                text = [`【AI 请求投骰 · 第 ${id} 楼】`, ...rolls.map(roll => roll())].join('\n');
                aiRollCache.set(cacheKey, text);
                if (aiRollCache.size > 40) aiRollCache.delete(aiRollCache.keys().next().value);
                storeValue('coc_dice_ai_rolls', JSON.stringify([...aiRollCache]));
            }
            aiRollResult = { chat, id, swipe, message, text };
            aiRollNotice = '';
        } catch (error) {
            aiRollResult = null;
            aiRollNotice = error.message;
        }
        renderAiRollResult();
    }

    function renderAiRollResult() {
        const area = shadow.getElementById('ai-roll-results');
        if (!area) return;
        const result = aiRollResult?.chat === getAiChatId() ? aiRollResult : null;
        area.replaceChildren();
        if (aiRollNotice) {
            const notice = targetDoc.createElement('p');
            notice.className = 'hint';
            notice.textContent = aiRollNotice;
            area.append(notice);
        }
        if (!result) return;
        const text = targetDoc.createElement('p');
        text.className = 'result-text';
        text.textContent = result.text;
        const fill = targetDoc.createElement('button');
        fill.type = 'button';
        fill.className = 'btn-primary';
        fill.id = 'ai-roll-fill';
        fill.textContent = '填入输入框';
        fill.onclick = () => {
            const current = getAiFloor(result.id);
            if (getAiChatId() !== result.chat || current?.message !== result.message || (current?.swipe_id ?? 0) !== result.swipe) {
                aiRollResult = null;
                aiRollNotice = '聊天或 AI 回复已变化，请重新读取。';
                renderAiRollResult();
            } else if (!appendChatResult(result.text)) {
                const notice = targetDoc.createElement('p');
                notice.className = 'result-error';
                notice.textContent = '找不到酒馆聊天输入框。';
                area.querySelector('.result-error')?.remove();
                area.append(notice);
            }
        };
        area.append(text, fill);
    }

    function renderRollTab(container) {
        const seven = state.edition === '7';
        const characters = effectiveCharacters();
        const selection = new Set(state.selectedCharIds.filter(id => characters.some(char => char.id === id)));
        const primary = characters.find(char => selection.has(char.id)) ?? characters[0];
        if (!selection.size) selection.add(primary.id);
        const chips = characters.map(char => `<button type="button" class="char-chip ${selection.has(char.id) ? 'selected' : ''}"
            aria-pressed="${selection.has(char.id)}" data-char-id="${escapeHtml(char.id)}" title="${char.mvu ? '当前楼层 MVU' : '本地档案'}">${escapeHtml(char.name)}</button>`).join('');
        function buttons(values, type) {
            return Object.entries(values).map(([name, value]) => {
                let displayed = value;
                if (type === 'attrs') {
                    if (seven) displayed = attributeCheckTarget(primary, name, value);
                    else if (primary.info?.['属性刻度'] === '七版百分值') displayed = Math.round(attributePoints(primary, name, value));
                }
                return `<button type="button" class="skill-btn" data-type="${type}" data-name="${escapeHtml(name)}">
                    <span>${escapeHtml(name)}</span><span class="val">${statValue(displayed, 50)}</span>
                </button>`;
            }).join('');
        }
        container.innerHTML = `
            ${standalone ? '' : `<section class="section-card">
                <div class="split"><h3 class="section-label">AI 投骰</h3>
                    <button type="button" class="btn-secondary" id="ai-roll-read">读取最新 AI 回复</button></div>
                <div id="ai-roll-results" class="entry-form" aria-live="polite"></div>
            </section>`}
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
            ${seven ? `<div class="field-grid">
                <label class="form-group"><span class="form-label">属性与技能难度</span>
                    <select class="form-input" id="check-difficulty">
                        <option value="1">常规</option><option value="2" ${state.checkDifficulty === 2 ? 'selected' : ''}>困难</option>
                        <option value="5" ${state.checkDifficulty === 5 ? 'selected' : ''}>极难</option>
                    </select></label>
                <label class="form-group"><span class="form-label">奖励／惩罚骰</span>
                    <select class="form-input" id="check-modifier">${percentileModifierOptions(state.checkModifier)}</select></label>
            </div>` : ''}
            <section><h3 class="section-label">基础属性</h3><div class="grid-btn-container">${buttons(primary.attrs, 'attrs')}</div></section>
            <section><h3 class="section-label">调查技能</h3><div class="grid-btn-container">${buttons(primary.skills, 'skills')}</div></section>
            <div id="roll-result-area" aria-live="polite"></div>
        `;
        if (!standalone) {
            container.querySelector('#ai-roll-read').onclick = () => readAiRoll(latestAiReply(), true);
            renderAiRollResult();
        }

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
        if (seven) {
            container.querySelector('#check-difficulty').onchange = event => { state.checkDifficulty = Number(event.target.value); };
            container.querySelector('#check-modifier').onchange = event => { state.checkModifier = Number(event.target.value); };
        }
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
                const checkOptions = seven ? { difficulty: state.checkDifficulty, modifier: state.checkModifier } : undefined;
                const selected = characters.filter(char => selection.has(char.id));
                const groups = Array.from({ length: count }, () => selected.map(char => {
                    const stat = Object.hasOwn(char[type], name) ? char[type][name] : undefined;
                    const value = type === 'attrs' ? attributeCheckTarget(char, name, stat) : stat;
                    return char.mvu && numericStat(value) === null
                        ? { name: char.name, level: '未录入', badgeClass: '' }
                        : { name: char.name, ...rollCheck(value, checkOptions) };
                }));
                const title = count === 1 ? name : `${name} · ${count} 次`;
                const text = [`【COC${state.edition} 检定】${title}`, ...groups.flatMap((lines, index) => [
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

    function appendChatResult(text) {
        const input = targetDoc.getElementById('send_textarea');
        if (!input) return false;
        input.value += (input.value && !input.value.endsWith('\n') ? '\n' : '') + text;
        input.dispatchEvent(new targetWin.Event('input', { bubbles: true }));
        setPanelOpen(false);
        if (targetDoc.activeElement === input) input.blur();
        return true;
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
                        <span class="badge-res ${line.badgeClass}">${line.level}</span>
                        ${line.dice ? `<small class="hint">${line.dice}</small>` : ''}</div></div>`).join('')}
                </div>`).join('');
        }
        area.innerHTML = `<section class="result-card">
            <div class="result-header">${escapeHtml(result.title)}</div>
            ${details}
            <div class="btn-action-row">
                ${san && san.before !== san.after ? `<button type="button" class="btn-primary" id="btn-apply-san" ${applyEnabled ? '' : 'disabled'}>${san.applied ? '已扣减 SAN' : '扣减 SAN'}</button>` : ''}
                ${standalone ? '' : `<button type="button" class="${san ? 'btn-secondary' : 'btn-primary'}" id="btn-fill-input">填入输入框</button>`}
                <button type="button" class="${standalone && !san ? 'btn-primary' : 'btn-secondary'}" id="btn-copy-result">复制结果</button>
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
        if (!standalone) {
            area.querySelector('#btn-fill-input').onclick = () => {
                if (!appendChatResult(result.text)) {
                    status.textContent = '找不到酒馆聊天输入框，请先打开聊天或复制结果。';
                    status.hidden = false;
                }
            };
        }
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
            if (standalone) area.scrollIntoView({ block: 'nearest' });
            else container.scrollTop = container.scrollHeight;
        }
    }


    const opposedDrafts = {
        '6': { mode: 'resistance', nameA: '', nameB: '', valueA: '10', valueB: '10' },
        '7': { mode: 'attributes', nameA: '', nameB: '', valueA: '50', valueB: '50', modifierA: '0', modifierB: '0' }
    };
    const battleDrafts = {
        '6': { attackName: '攻击', attack: '50', defenseType: 'none', defense: '25', damage: '' },
        '7': { attackName: '攻击', attack: '50', defenseType: 'none', defense: '25', damage: '', defenseDamage: '' }
    };

    function renderOpposedTab(container) {
        const seven = state.edition === '7';
        const opposedDraft = opposedDrafts[state.edition];
        const skillMode = opposedDraft.mode === 'skills';
        const presets = effectiveCharacters().flatMap(char => Object.entries(skillMode ? char.skills : char.attrs)
            .filter(([, value]) => Number.isFinite(Number(value)))
            .map(([name, value]) => {
                const points = skillMode ? value : seven ? attributeCheckTarget(char, name, value) : Math.round(attributePoints(char, name, value));
                return { char: char.name, name, value: statValue(points) };
            }));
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
                <label class="form-group"><span class="form-label">${skillMode ? '技能目标值 (%)' : seven ? '属性目标值 (%)' : '属性值'}</span>
                    <input class="form-input" name="value${suffix}" type="number" min="0" max="999" required value="${escapeHtml(opposedDraft['value' + suffix])}">
                </label>
                ${seven ? `<label class="form-group"><span class="form-label">奖励／惩罚骰</span>
                    <select class="form-input" name="modifier${suffix}">${percentileModifierOptions(Number(opposedDraft['modifier' + suffix]))}</select></label>` : ''}
            </section>`;
        }

        container.innerHTML = `
            <form id="opposed-form" class="entry-form">
                <div class="field-grid">
                    <label class="form-group full"><span class="form-label">检定方式</span>
                        <select class="form-input" name="mode">
                            ${seven ? '<option value="attributes">七版属性对抗</option>' : '<option value="resistance">六版阻力表</option>'}
                            <option value="skills" ${skillMode ? 'selected' : ''}>${seven ? '七版技能对抗' : '技能对掷（房规）'}</option>
                        </select>
                    </label>
                </div>
                <div class="field-grid">${side('A', '主动方')}${side('B', '被动方')}</div>
                <p class="hint">${seven ? '双方比较成功等级。同级成功时比较目标值，目标值相同则加骰，点数较低者胜出。双方失败则无人胜出。' : skillMode
                    ? '双方各掷一次，比较成功等级。同级成功时比较技能值，再比骰点（越低越好）。双方失败则无人胜出。'
                    : '填写六版属性原值。主动方掷 1D100，成功率为 50% ＋ 5 ×（主动属性 − 被动属性）。'}</p>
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
            if (seven || skillMode) {
                const first = rollCheck(a.value, { modifier: Number(form.elements.modifierA?.value ?? 0) });
                const second = rollCheck(b.value, { modifier: Number(form.elements.modifierB?.value ?? 0) });
                const bothFailed = !first.success && !second.success;
                let comparison = first.rank - second.rank || first.target - second.target;
                let tiebreak = '';
                if (!bothFailed && comparison === 0) {
                    if (seven) {
                        const extraA = rollDie(100);
                        const extraB = rollDie(100);
                        comparison = extraB - extraA;
                        tiebreak = `\n平局加骰 · ${a.name} ${extraA} / ${b.name} ${extraB}`;
                    } else {
                        comparison = second.roll - first.roll;
                    }
                }
                const verdict = bothFailed ? '双方检定失败' : comparison === 0 ? '平局' : `${comparison > 0 ? a.name : b.name}胜出`;
                const title = seven ? (skillMode ? '七版技能对抗' : '七版属性对抗') : '技能对掷';
                showSingleResult(`【${title}】${verdict}\n${a.name} · ${describeCheck(first)}\n${b.name} · ${describeCheck(second)}${tiebreak}`, container, title);
                return;
            }
            const chance = Math.max(0, Math.min(100, 50 + (a.value - b.value) * 5));
            const roll = chance > 0 && chance < 100 ? rollDie(100) : null;
            const success = roll === null ? chance === 100 : roll <= chance;
            showSingleResult(`【阻力表对抗】${a.name} ${a.value} vs ${b.name} ${b.value}\n成功率 ${chance}% · ${roll === null ? '自动' : `1D100 = ${roll} · `}${success ? '主动方成功' : '主动方失败'}`, container, '阻力表对抗');
        };
        renderResult(container);
    }

    function describeCheck(result) {
        return `1D100 = ${result.roll} / ${result.target}【${result.level}】${result.dice}`;
    }

    function characterDex(char) {
        const value = numericStat(char?.attrs['敏捷'] ?? char?.attrs.DEX);
        return attributePoints(char, '敏捷', value);
    }

    function displayedDex(points) {
        return points === null ? '' : Math.round(points * (state.edition === '7' ? 5 : 1));
    }

    function orderedCombatants() {
        const live = new Map(effectiveCharacters().filter(char => char.mvu).map(char => [char.id, char]));
        return state.combat.roster.map(entry => {
            const current = characterDex(live.get(entry.characterId));
            return current === null ? entry : { ...entry, dex: current };
        }).sort((a, b) => displayedDex(b.dex) - displayedDex(a.dex));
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
        const seven = state.edition === '7';
        const battleDraft = battleDrafts[state.edition];
        const scrollTop = container.scrollTop;
        const previousForm = container.querySelector('#combat-roster-form');
        const rosterDraft = previousForm ? new FormData(previousForm) : null;
        const combat = state.combat;
        const order = orderedCombatants();
        const current = order.find(entry => entry.id === combat.current);
        const hasDefense = battleDraft.defenseType !== 'none';
        const hasCounter = battleDraft.defenseType === 'fightBack';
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
                <p class="hint">按 DEX 从高到低，同值按加入顺序。</p>
                <ol class="roster">
                    ${order.map(entry => `<li class="roster-row ${entry.id === combat.current ? 'current' : ''}" ${entry.id === combat.current ? 'aria-current="true"' : ''}>
                        <span class="roster-name">${escapeHtml(entry.name)}</span><span class="number">DEX ${displayedDex(entry.dex)}</span>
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
                        <label class="form-group"><span class="form-label">敏捷 DEX${seven ? ' (%)' : ' 原值'}</span><input class="form-input" name="dex" type="number" min="0" max="999" required></label>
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
                            ${seven ? `<option value="fightBack" ${hasCounter ? 'selected' : ''}>反击</option>`
                                : `<option value="parry" ${battleDraft.defenseType === 'parry' ? 'selected' : ''}>招架</option>`}
                        </select></label>
                        <label class="form-group" id="defense-field" ${hasDefense ? '' : 'hidden'}><span class="form-label">防御目标值 (%)</span><input class="form-input" name="defense" type="number" min="0" max="999" ${hasDefense ? 'required' : 'disabled'} value="${escapeHtml(battleDraft.defense)}"></label>
                        <label class="form-group full"><span class="form-label">命中伤害（可留空）</span><input class="form-input" name="damage" value="${escapeHtml(battleDraft.damage)}" placeholder="如 1d6+1d4+2"></label>
                        ${seven ? `<label class="form-group full" id="counter-damage-field" ${hasCounter ? '' : 'hidden'}>
                            <span class="form-label">反击伤害（可留空）</span><input class="form-input" name="defenseDamage" value="${escapeHtml(battleDraft.defenseDamage)}" ${hasCounter ? '' : 'disabled'}></label>` : ''}
                    </div>
                    <p class="hint">${seven ? '近战比较成功等级：同级时闪避方胜，反击时攻击方胜。极难伤害由主持人按武器和伤害加值裁定。'
                        : '攻击和防御分别检定。招架减伤、特殊命中及行动次数由主持人裁定。'}</p>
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
            rosterForm.elements.dex.value = displayedDex(characterDex(char));
        };
        rosterForm.onsubmit = event => {
            event.preventDefault();
            const name = rosterForm.elements.combatName.value.trim();
            if (!name) {
                rosterForm.elements.combatName.setCustomValidity('请输入参战者名字。');
                rosterForm.elements.combatName.reportValidity();
                return;
            }
            const shownDex = rosterForm.elements.dex.valueAsNumber;
            const dex = shownDex / (seven ? 5 : 1);
            const characterId = rosterForm.elements.character.value;
            const chosen = effectiveCharacters().find(char => char.id === characterId);
            const bound = chosen?.mvu && chosen.name === name && displayedDex(characterDex(chosen)) === shownDex;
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
            const kind = form.elements.defenseType.value;
            const enabled = kind !== 'none';
            container.querySelector('#defense-field').hidden = !enabled;
            form.elements.defense.disabled = !enabled;
            form.elements.defense.required = enabled;
            if (seven) {
                container.querySelector('#counter-damage-field').hidden = kind !== 'fightBack';
                form.elements.defenseDamage.disabled = kind !== 'fightBack';
            }
        };
        form.onsubmit = event => {
            event.preventDefault();
            for (const input of [form.elements.damage, form.elements.defenseDamage]) {
                if (input && !input.disabled && input.value.trim() && !parseDiceExpression(input.value)) {
                    input.setCustomValidity('请输入有效的伤害算式，如 1d6+1d4+2。');
                    input.reportValidity();
                    return;
                }
            }
            const who = current ? `第 ${combat.round} 轮 · ${current.name} · ` : '';
            const attack = rollCheck(form.elements.attack.valueAsNumber);
            const kind = form.elements.defenseType.value;
            const lines = [`【战斗检定】${who}${form.elements.attackName.value.trim() || '攻击'}`, `攻击 · ${describeCheck(attack)}`];
            let damage = '';
            if (seven && kind !== 'none') {
                const defense = rollCheck(form.elements.defense.valueAsNumber);
                lines.push(`${kind === 'dodge' ? '闪避' : '反击'} · ${describeCheck(defense)}`);
                if (kind === 'dodge' && defense.success && defense.rank >= attack.rank) {
                    lines.push('闪避成功');
                } else if (kind === 'fightBack' && defense.success && defense.rank > attack.rank) {
                    lines.push('反击命中');
                    damage = form.elements.defenseDamage.value.trim();
                } else if (attack.success) {
                    lines.push('攻击命中');
                    damage = form.elements.damage.value.trim();
                } else {
                    lines.push('攻击未命中');
                }
            } else if (!attack.success) {
                lines.push('攻击未命中');
            } else {
                const defense = kind === 'none' ? null : rollCheck(form.elements.defense.valueAsNumber);
                const label = kind === 'dodge' ? '闪避' : '招架';
                if (defense) lines.push(`${label} · ${describeCheck(defense)}`);
                if (kind === 'dodge' && defense.success) {
                    lines.push('闪避成功');
                } else {
                    lines.push(kind === 'parry' && defense.success
                        ? '招架成功，按武器或防具裁定减伤'
                        : '攻击命中');
                    damage = form.elements.damage.value.trim();
                }
            }
            if (damage) lines.push(`基础伤害 · ${describeExpression(evaluateDiceExpression(damage))}`);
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
                    ${standalone ? '' : '<button type="button" class="btn-secondary" id="ai-import-open">从 AI 楼层导入</button>'}
                    <button type="button" class="btn-primary" id="btn-add-new-char">新增调查员</button>
                </div>
            </div>
            <p class="hint">${snapshot ? `MVU 第 ${snapshot.floor.id} 楼。新建角色会写入当前聊天的角色表。` : '当前使用本地角色档案。'}</p>
            <p class="hint" id="character-notice" aria-live="polite" ${state.characterNotice ? '' : 'hidden'}>${escapeHtml(state.characterNotice)}</p>
            <div>${characters.map(char => `<div class="char-list-item">
                <div>
                    <div class="char-item-name">${escapeHtml(char.name)}</div>
                    <div class="char-item-info">${char.mvu ? 'MVU' : '本地'} · SAN ${sanValue(char) ?? '—'}${char.vitals?.['最大SAN'] !== undefined ? '/' + char.vitals['最大SAN'] : ''} · DEX ${numericStat(char.attrs['敏捷'] ?? char.attrs.DEX) ?? '—'}${char.info?.['职业'] ? ' · ' + escapeHtml(char.info['职业']) : ''}</div>
                    ${numericStat(char.vitals?.HP) !== null ? `<div class="hp-line"><span class="hp-bar" style="--hp:${Math.max(0, Math.min(100, char.vitals.HP / (char.vitals['最大HP'] || char.vitals.HP || 1) * 100))}%"></span>
                        <button type="button" class="btn-icon" data-hp="${escapeHtml(char.id)}" data-delta="-1" aria-label="${escapeHtml(char.name)} HP 减 1">−</button>
                        <span class="number">HP ${char.vitals.HP}${char.vitals['最大HP'] !== undefined ? '/' + char.vitals['最大HP'] : ''}</span>
                        <button type="button" class="btn-icon" data-hp="${escapeHtml(char.id)}" data-delta="1" aria-label="${escapeHtml(char.name)} HP 加 1">+</button></div>` : ''}
                </div>
                <div class="char-actions">
                    ${standalone ? '' : `<button type="button" class="btn-secondary" data-lore="${escapeHtml(char.id)}" title="写入或更新世界书条目">世界书</button>`}
                    <button type="button" class="btn-secondary" data-edit="${escapeHtml(char.id)}">编辑</button>
                    ${!char.mvu && snapshot ? `<button type="button" class="btn-secondary" data-promote="${escapeHtml(char.id)}">写入 MVU</button>` : ''}
                    ${!char.mvu ? `<button type="button" class="btn-icon del" data-delete="${escapeHtml(char.id)}" aria-label="删除 ${escapeHtml(char.name)}" ${state.characters.length === 1 ? 'disabled' : ''}>×</button>` : ''}
                </div>
            </div>`).join('')}</div>
        `;
        container.querySelector('#ai-import-open')?.addEventListener('click', () => {
            state.importingCharacters = true;
            renderTabContent(true);
        });
        container.querySelector('#btn-add-new-char').onclick = () => {
            const current = refreshMvu(false);
            const seven = state.edition === '7';
            const base = current || seven ? 50 : 10;
            state.editingChar = {
                id: 'char_' + Date.now(),
                name: '新调查员',
                floor: current?.floor,
                attrs: { '力量': base, '敏捷': base, '意志': base, '体质': base, '外貌': base, '体型': base, '智力': base, '教育': base, '理智': 50, '幸运': 50 },
                skills: { '侦查': 25, '聆听': seven ? 20 : 25, '图书馆使用': seven ? 20 : 25, '说服': seven ? 10 : 15, '心理学': 10, '闪避': 25, '格斗': 25 },
                info: current ? undefined : { '属性刻度': seven ? '七版百分值' : '六版原值' }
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
        container.querySelectorAll('[data-lore]').forEach(button => {
            button.onclick = async () => {
                const char = characters.find(item => item.id === button.dataset.lore);
                button.disabled = true;
                try {
                    const { book } = await writeLore([char], { create: true });
                    state.characterNotice = `「${char.name}」已写入世界书「${book}」。`;
                } catch (error) {
                    state.characterNotice = error.message || '写入世界书失败。';
                }
                if (state.currentTab === 'chars') renderTabContent();
            };
        });
        container.querySelectorAll('[data-hp]').forEach(button => {
            button.onclick = async () => {
                const char = characters.find(item => item.id === button.dataset.hp);
                const delta = Number(button.dataset.delta);
                const before = numericStat(char.vitals?.HP);
                button.disabled = true;
                try {
                    if (char.mvu) {
                        await writeMvuField(snapshot.floor, char.name, mvuFields.find(item => item.key === 'HP'), before, delta);
                    } else {
                        const local = state.characters.find(item => item.id === char.id);
                        const max = numericStat(local.vitals['最大HP']) ?? 999;
                        local.vitals.HP = Math.max(0, Math.min(max, before + delta));
                        saveCharacters();
                    }
                    state.characterNotice = '';
                } catch (error) {
                    state.characterNotice = error.message || 'HP 修改失败。';
                    refreshMvu(false);
                }
                if (state.currentTab === 'chars') renderTabContent();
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
                ${char.info?.['属性刻度'] ? `<p class="hint">档案属性刻度 · ${escapeHtml(char.info['属性刻度'])}</p>` : ''}
                <div class="form-grid">${stats(char.attrs, 'attrs')}</div>
                <div class="custom-roll-box">
                    <input class="form-input" name="attrName" aria-label="新属性名称" placeholder="新属性名称">
                    <button type="button" class="btn-secondary" id="btn-add-custom-attr">添加属性</button>
                </div>
                <h3 class="section-label">生命与魔力</h3>
                <div class="form-grid">${['HP', '最大HP', 'MP', '最大MP', '最大SAN'].map(name => `<label class="form-group"><span class="form-label">${name}</span>
                    <input type="number" class="form-input" data-stat-type="vitals" data-stat-name="${name}" min="0" max="999" value="${numericStat(char.vitals?.[name]) ?? ''}" placeholder="—"></label>`).join('')}</div>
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
            if (input.dataset.statType === 'vitals') {
                char.vitals ??= {};
                if (input.value === '') delete char.vitals[input.dataset.statName];
                else if (input.validity.valid) char.vitals[input.dataset.statName] = input.valueAsNumber;
                return;
            }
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
        container.querySelector('#btn-add-custom-attr').onclick = () => {
            const name = form.elements.attrName.value.trim();
            if (!safeCharacterName(name) || Object.hasOwn(char.attrs, name) || !form.reportValidity()) return;
            Object.defineProperty(char.attrs, name, { value: 50, enumerable: true, configurable: true, writable: true });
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
                    const { id, name, attrs, skills, vitals, info } = char;
                    const updated = [...state.characters];
                    const profile = { id, name, attrs, skills, ...(vitals ? { vitals } : {}), ...(info ? { info } : {}) };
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
                <label class="form-group"><span class="form-label">规则版本</span>
                    <select class="form-input" id="rules-edition">
                        <option value="6">COC6 · 六版</option>
                        <option value="7" ${state.edition === '7' ? 'selected' : ''}>COC7 · 七版</option>
                    </select>
                </label>
                <p class="hint" id="rules-description" aria-live="polite">${checkRulesText[state.edition]}</p>
            </section>
            ${themeGroups.map(([group, label]) => `<details class="section-card theme-group">
                <summary>${label}</summary>
                <div class="edition-grid">${themeDesignCards(group)}</div>
            </details>`).join('')}
            ${standalone ? '' : `<section class="section-card">
                <h3 class="section-label">悬浮球与位置</h3>
                <p class="hint">拖动悬浮球或面板标题栏即可移动，位置会自动记住。输入框左侧魔棒菜单里的「跑团骰盅」也能打开面板。</p>
                <label class="ball-size-row"><span>悬浮球大小</span>
                    <input type="range" id="ball-size" min="32" max="80" step="2" value="${state.ballSize}">
                    <output id="ball-size-value" class="number">${state.ballSize}px</output>
                </label>
                <div class="btn-action-row">
                    <button type="button" class="btn-secondary" id="btn-toggle-ball">${state.showBall ? '隐藏悬浮球' : '显示悬浮球'}</button>
                    <button type="button" class="btn-secondary" id="btn-reset-position">重置位置</button>
                </div>
            </section>
            <section class="section-card" id="lore-settings"></section>`}
            <section class="section-card">
                <h3 class="section-label">本地角色备份</h3>
                <div class="btn-action-row">
                    <button type="button" class="btn-secondary" id="btn-export-data">导出角色 JSON</button>
                    <button type="button" class="btn-secondary" id="btn-import-data">导入角色 JSON</button>
                    <input type="file" id="file-import-input" accept=".json,application/json" hidden>
                </div>
                <p class="hint">导入会把文件里的角色追加到当前档案。同名角色会加上编号。</p>
                <p class="hint" aria-live="polite" id="import-status"></p>
            </section>
        `;
        container.querySelector('#rules-edition').onchange = event => {
            state.edition = event.target.value;
            storeValue('coc_dice_rules_edition', state.edition);
            state.results = {};
            shadow.getElementById('rules-edition-label').textContent = `COC${state.edition}`;
            container.querySelector('#rules-description').textContent = checkRulesText[state.edition];
            if (!standalone) scheduleLoreSync();
        };
        const themeButtons = container.querySelectorAll('[data-theme]');
        themeButtons.forEach(button => {
            button.onclick = () => {
                state.currentTheme = button.dataset.theme;
                storeValue('coc_dice_theme', state.currentTheme);
                panelEl.classList.toggle('dark', themeIsDark(state.currentTheme));
                updateThemeStyle();
                themeButtons.forEach(card => {
                    const active = card === button;
                    card.classList.toggle('active', active);
                    card.setAttribute('aria-pressed', String(active));
                });
            };
        });
        if (!standalone) {
            renderLoreSettings(container.querySelector('#lore-settings'));
            const ballSize = container.querySelector('#ball-size');
            ballSize.oninput = () => {
                state.ballSize = Number(ballSize.value);
                container.querySelector('#ball-size-value').textContent = state.ballSize + 'px';
                updateThemeStyle();
                placeWidgets();
            };
            ballSize.onchange = () => storeValue('coc_dice_ball_size', String(state.ballSize));
            container.querySelector('#btn-toggle-ball').onclick = event => {
                state.showBall = !state.showBall;
                storeValue('coc_dice_show_ball', String(state.showBall));
                updateBallVisibility();
                event.currentTarget.textContent = state.showBall ? '隐藏悬浮球' : '显示悬浮球';
            };
            container.querySelector('#btn-reset-position').onclick = () => {
                positions.clear();
                for (const key of positionKeys.values()) storeValue(key, 'null');
                placeWidgets();
            };
        }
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
            refreshMvu(false);
            const existing = [...state.characters, ...effectiveCharacters().filter(char => char.mvu)];
            const ids = new Set(existing.map(char => char.id));
            const names = new Set(existing.map(char => char.name));
            const added = characters.map(char => {
                let { id, name } = char;
                for (let index = 2; ids.has(id); index++) id = `${char.id}_${index}`;
                for (let index = 2; names.has(name); index++) {
                    const suffix = `（${index}）`;
                    name = char.name.slice(0, 80 - suffix.length) + suffix;
                }
                ids.add(id);
                names.add(name);
                return { ...char, id, name };
            });
            const updated = [...state.characters, ...added];
            if (!storeValue('coc_dice_characters', JSON.stringify(updated))) {
                status.textContent = '导入失败，无法写入本地存储。';
                return;
            }
            state.characters = updated;
            status.textContent = `已追加 ${added.length} 名角色，本地档案共 ${updated.length} 名。`;
        };
    }


    const aiCharacterPrompt = `按剧情给出的资料生成调查员或 NPC 的角色数据。正文之后另起一段，严格按下面的标记和 JSON 结构输出。替换示例名字、数值和技能，可在数组里放多个角色。数值用整数，只填已知或由主持人授权设定的数值。不要在块内加注释、Markdown 代码围栏或尾逗号。

<coc6_characters>
[
  {
    "name": "伊芙琳·格雷",
    "attrs": {"力量": 45, "敏捷": 65, "体质": 50, "理智": 60, "幸运": 55},
    "skills": {"侦查": 70, "聆听": 55, "闪避": 32},
    "HP": 11, "最大HP": 11, "MP": 13, "最大MP": 13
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
                const vitals = Object.fromEntries(['HP', '最大HP', 'MP', '最大MP'].filter(key => Number.isInteger(entry[key]) && entry[key] >= 0).map(key => [key, entry[key]]));
                characters.push({ name, attrs, skills, ...(Object.keys(vitals).length ? { vitals } : {}) });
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
        if (changed && redraw && !panelEl.classList.contains('hidden')) {
            const busyEditing = state.currentTab === 'chars' && (state.editingChar || state.importingCharacters);
            if (!busyEditing && state.currentTab !== 'settings' && state.currentTab !== 'create') renderTabContent();
        }
        if (changed && snapshot) scheduleLoreSync();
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
        const vitals = Object.fromEntries([['HP', 'HP'], ['最大HP', '_最大HP'], ['MP', 'MP'], ['最大MP', '_最大MP']]
            .filter(([, key]) => numericStat(role[key]) !== null).map(([label, key]) => [label, numericStat(role[key])]));
        return { id: 'mvu:' + name, name, attrs, skills: Object.fromEntries(numbers(role.技能)), vitals, mvu: true };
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
                throw new Error(`「${char.name}」的数据已变化，请刷新角色列表后重新操作。`);
            }
            const previous = Object.hasOwn(roles, char.name) ? roles[char.name] : {};
            const attrs = { ...previous.属性 };
            const skills = mergeSkills ? { ...previous.技能, ...char.skills } : { ...char.skills };
            const role = { ...previous, 属性: attrs, 技能: skills };
            for (const [label, key] of [['HP', 'HP'], ['最大HP', '_最大HP'], ['MP', 'MP'], ['最大MP', '_最大MP']]) {
                if (Object.hasOwn(previous, key) && Number.isInteger(char.vitals?.[label])) role[key] = char.vitals[label];
            }
            for (const [key, value] of Object.entries(char.attrs)) {
                if (key === '理智' || key === 'SAN') {
                    role.SAN = Math.max(0, Math.min(99, value));
                    applyDerivedMvuState(char.name, role, 'SAN');
                } else if (key === '幸运' || key === 'Luck') {
                    role.Luck = Math.max(0, Math.min(99, value));
                } else {
                    const code = Object.keys(attributesFromMvu).find(name => attributesFromMvu[name] === key);
                    const attr = code && !Object.hasOwn(attrs, key) ? code : key;
                    Object.defineProperty(attrs, attr, { value: attributeCheckTarget(char, key, value), enumerable: true, writable: true, configurable: true });
                }
            }
            Object.defineProperty(roles, char.name, { value: role, enumerable: true, writable: true, configurable: true });
        }
        await replaceMvuSnapshot(latest, updated);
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
        if (!Object.hasOwn(latest.roles, name)) throw new Error('当前角色已不存在，请刷新角色列表。');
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
                    aiRollResult = null;
                    aiRollNotice = '';
                    renderAiRollResult();
                    refreshMvu();
                    schedule();
                });
            }
            for (const key of ['MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_DELETED',
                'MESSAGE_SWIPE_DELETED', 'GENERATION_ENDED']) {
                listen(tavern_events[key]);
            }
            for (const key of ['MESSAGE_RECEIVED', 'GENERATION_ENDED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED']) {
                listen(tavern_events[key], scheduleAiUpdates);
            }
            if (typeof tavern_events.MESSAGE_RECEIVED === 'string') {
                listen(tavern_events.MESSAGE_RECEIVED, id => {
                    if (loreSettings.rollAi) readAiRoll(getAiFloor(id == null ? getLastMessageId?.() : Number(id)));
                });
            } else {
                listen(tavern_events.GENERATION_ENDED, () => {
                    if (loreSettings.rollAi) readAiRoll(getAiFloor(getLastMessageId?.()));
                });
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
        const seven = state.edition === '7';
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
                    <p class="hint">骰点 ≤ 当前 SAN 即成功。损失可填固定值或骰式，例如 0 / 1d6。${seven ? '大失败时取失败损失的最大值。' : ''}</p>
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
            const fumble = seven && isFumble(die, before);
            const success = !fumble && die <= before && before > 0;
            const lossFormula = success ? form.elements.onSuccess.value : form.elements.onFailure.value;
            const lossRoll = rollExpression(parseDiceExpression(lossFormula), fumble);
            const loss = Math.max(0, lossRoll.total);
            const after = Math.max(0, before - loss);
            const detail = /d/i.test(lossRoll.expression) ? `（${describeExpression(lossRoll)}）` : '';
            const outcome = success ? '成功' : fumble ? '大失败' : '失败';
            const text = `【SAN 检定】${char.name} · 1D100 = ${die} / ${before}【${outcome}】\n理智损失 ${loss}${detail} · SAN ${before} → ${after}`;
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
        // 入口放在输入框左侧的魔棒（扩展）菜单；找不到菜单时才退回输入框上方。
        const item = targetDoc.createElement('div');
        item.id = 'st-coc6-wand-item';
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.title = '打开或收起调查员骰盅';
        item.innerHTML = '<div class="fa-solid fa-dice-d20 extensionsMenuExtensionButton"></div><span>跑团骰盅</span>';
        item.setAttribute('aria-expanded', String(!panelEl.classList.contains('hidden')));
        item.addEventListener('click', togglePanel, { signal: listeners.signal });

        const launcher = targetDoc.createElement('button');
        launcher.id = 'st-coc6-composer-launcher';
        launcher.type = 'button';
        launcher.className = 'menu_button interactable';
        launcher.textContent = '跑团';
        launcher.title = '打开或收起调查员骰盅';
        launcher.style.cssText = 'width:auto;min-height:28px;padding:3px 10px;white-space:nowrap;font:inherit;';
        launcher.addEventListener('click', togglePanel, { signal: listeners.signal });
        const fallbackRow = targetDoc.createElement('div');
        fallbackRow.id = 'st-coc6-composer-row';
        fallbackRow.style.cssText = 'display:flex;justify-content:center;align-items:center;flex:0 0 100%;order:1;padding:2px 4px;';
        fallbackRow.append(launcher);
        let frame = 0;

        function placeLauncher() {
            frame = 0;
            const menu = targetDoc.getElementById('extensionsMenu');
            if (menu) {
                if (item.parentElement !== menu) menu.append(item);
                fallbackRow.remove();
                return;
            }
            item.remove();
            const composer = targetDoc.getElementById('send_form');
            if (composer && fallbackRow.parentElement !== composer) {
                const inputRow = composer.querySelector(':scope > #nonQRFormItems, :scope > #send_textarea');
                composer.insertBefore(fallbackRow, inputRow ?? composer.firstChild);
            }
        }

        const observer = new targetWin.MutationObserver(() => {
            if (frame) return;
            const menu = targetDoc.getElementById('extensionsMenu');
            if (menu ? item.parentElement === menu : fallbackRow.isConnected) return;
            frame = targetWin.requestAnimationFrame(placeLauncher);
        });
        observer.observe(targetDoc.body, { childList: true, subtree: true });
        placeLauncher();

        return () => {
            if (frame) targetWin.cancelAnimationFrame(frame);
            observer.disconnect();
            item.remove();
            fallbackRow.remove();
        };
    }


    const removeLauncher = standalone ? null : mountComposerLauncher();
    if (typeof getScriptButtons === 'function' && typeof replaceScriptButtons === 'function') {
        const buttons = getScriptButtons();
        const retained = buttons.filter(button => button.name !== '显隐跑团面板' && button.name !== '跑团');
        if (retained.length !== buttons.length) replaceScriptButtons(retained);
    }
    container.disposeCocDice = () => {
        listeners.abort();
        sizeObserver?.disconnect();
        targetWin.clearTimeout(mvuState.job);
        for (const subscription of mvuState.subscriptions) subscription?.stop?.();
        removeLauncher?.();
        window.removeEventListener('pagehide', container.disposeCocDice);
        container.remove();
    };
    if (standalone) setPanelOpen(true);
    else {
        window.addEventListener('pagehide', container.disposeCocDice, { once: true });
        bindMvuSync();
    }
}

if (!window.parent[Symbol.for("tavern-coc6-toolkit/native-extension")]) mountDice({
    get Mvu() { return typeof Mvu === 'undefined' ? undefined : Mvu; },
    getChatMessages: typeof getChatMessages === 'undefined' ? undefined : getChatMessages,
    getLastMessageId: typeof getLastMessageId === 'undefined' ? undefined : getLastMessageId,
    eventOn: typeof eventOn === 'undefined' ? undefined : eventOn,
    waitGlobalInitialized: typeof waitGlobalInitialized === 'undefined' ? undefined : waitGlobalInitialized,
    tavern_events: typeof tavern_events === 'undefined' ? undefined : tavern_events,
    SillyTavern: typeof SillyTavern === 'undefined' ? undefined : SillyTavern,
    getScriptButtons: typeof getScriptButtons === 'undefined' ? undefined : getScriptButtons,
    replaceScriptButtons: typeof replaceScriptButtons === 'undefined' ? undefined : replaceScriptButtons,
});
