
import { mountDice, mountMobileTools } from './extension/widgets.js';

const installation = Symbol.for('tavern-coc6-toolkit/native-extension');
const panelMarker = 'tt-coc6-toolkit-tools';
const modernMenuClass = 'list-group-item flex-container flexGap5 interactable';

function buildRuntime() {
    const context = () => window.SillyTavern?.getContext?.() ?? {};
    const callbacks = new Map();
    const registered = new Map();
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

    function registerButton(button) {
        registered.set(button.name, button);
        updateLauncher();
    }

    function updateLauncher() {
        const magicWand = document.getElementById('extensionsMenu');
        if (!magicWand) return;
        let group = document.getElementById(panelMarker);
        if (!group) {
            group = document.createElement('div');
            group.id = panelMarker;
            magicWand.append(group);
        }
        for (const { name, visible } of registered.values()) {
            let control = [...group.children].find(button => button.dataset.label === name);
            if (!control) {
                control = document.createElement('button');
                control.type = 'button';
                control.className = modernMenuClass;
                control.dataset.label = name;
                control.textContent = name;
                control.addEventListener('click', () => callbacks.get(name)?.(), { signal: controller.signal });
                group.append(control);
            }
            control.hidden = !visible;
        }
    }

    const observer = new MutationObserver(() => {
        if (!document.getElementById(panelMarker)) updateLauncher();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    function eventOn(event, handler) {
        if (event && event.toolkitButton) {
            callbacks.set(event.toolkitButton, handler);
            return { stop: () => callbacks.delete(event.toolkitButton) };
        }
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
        getButtonEvent: name => ({ toolkitButton: name }),
        appendInexistentScriptButtons: buttons => buttons.forEach(registerButton),
        eventOn,
        waitGlobalInitialized
    };
    function dispose() {
        controller.abort();
        observer.disconnect();
        document.getElementById(panelMarker)?.remove();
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
        document.getElementById('tt-mobile-compat')?.dispose?.();
        runtime.dispose();
        delete window[installation];
        window.removeEventListener('pagehide', stop);
    };
    window[installation] = stop;
    window.addEventListener('pagehide', stop, { once: true });
    try {
        mountDice(runtime.api);
        mountMobileTools(runtime.api);
    } catch (error) {
        stop();
        console.error('[调查员骰盅] 扩展启动失败。', error);
    }
}

activate();
