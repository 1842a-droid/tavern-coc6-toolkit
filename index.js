
import { mountDice } from './extension/widgets.js';

const installation = Symbol.for('tavern-coc6-toolkit/native-extension');

function buildRuntime() {
    const context = () => window.SillyTavern?.getContext?.() ?? {};
    const controller = new AbortController();

    function getChatMessages(range, options = {}) {
        if (typeof window.TavernHelper?.getChatMessages === 'function') {
            return window.TavernHelper.getChatMessages(range, options);
        }
        const chat = context().chat ?? [];
        const match = /^(\d+)(?:-(\d+))?$/.exec(String(range));
        if (!match) return [];
        const start = Number(match[1]);
        const end = Math.min(Number(match[2] ?? match[1]), chat.length - 1);
        const messages = [];
        for (let id = start; id <= end; id++) {
            const row = chat[id];
            if (!row) continue;
            const role = row.is_user ? 'user' : row.is_system ? 'system' : 'assistant';
            if (options.role && options.role !== 'all' && role !== options.role) continue;
            const swipe_id = row.swipe_id ?? 0;
            const swipes_data = row.variables ?? [{}];
            messages.push({ message_id: id, role, swipe_id, message: row.mes ?? '', swipes_data });
        }
        return messages;
    }

    function eventOn(event, handler) {
        const bus = context().eventSource;
        if (typeof bus?.on !== 'function' || typeof event !== 'string') return null;
        bus.on(event, handler);
        return { stop: () => bus.removeListener(event, handler) };
    }

    async function waitGlobalInitialized(name) {
        if (window[name]) return;
        if (typeof window.TavernHelper?.waitGlobalInitialized === 'function') {
            await window.TavernHelper.waitGlobalInitialized(name);
            return;
        }
        const bus = context().eventSource;
        if (!bus?.once) return;
        await new Promise(resolve => {
            const event = 'global_' + name + '_initialized';
            const stop = () => {
                bus.removeListener(event, stop);
                resolve();
            };
            bus.once(event, stop);
            controller.signal.addEventListener('abort', stop, { once: true });
        });
    }

    const api = {
        get Mvu() { return window.Mvu; },
        get tavern_events() { return context().eventTypes ?? context().event_types ?? {}; },
        SillyTavern: { getCurrentChatId: () => context().getCurrentChatId?.() },
        getChatMessages,
        getLastMessageId: () => window.TavernHelper?.getLastMessageId?.() ?? (context().chat?.length ?? 0) - 1,
        eventOn,
        waitGlobalInitialized
    };
    function dispose() {
        controller.abort();
    }
    return { api, dispose };
}

function activate() {
    if (!document.body) {
        document.addEventListener('DOMContentLoaded', activate, { once: true });
        return;
    }
    if (window[installation]) return;
    const runtime = buildRuntime();
    const stop = () => {
        document.getElementById('st-coc6-dice-widget')?.disposeCocDice?.();
        runtime.dispose();
        delete window[installation];
        window.removeEventListener('pagehide', stop);
    };
    window[installation] = stop;
    window.addEventListener('pagehide', stop, { once: true });
    try {
        mountDice(runtime.api);
    } catch (error) {
        stop();
        console.error('[调查员骰盅] 扩展启动失败。', error);
    }
}

activate();
