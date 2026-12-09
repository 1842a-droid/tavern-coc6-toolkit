const mount = document.getElementById('dice-app');
const status = document.getElementById('app-status');

try {
    const { mountDice } = await import('../extension/widgets.js');
    mountDice({}, { mount });
    status.remove();
} catch (error) {
    mount.querySelector('#st-coc6-dice-widget')?.remove();
    status.textContent = '骰盅加载失败，请刷新页面后再试。';
    console.error('调查员骰盅启动失败。', error);
}
