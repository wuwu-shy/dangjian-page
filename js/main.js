document.addEventListener('DOMContentLoaded', () => {
    // 初始化组件
    const canvasAnimations = new CanvasAnimationManager();
    const toggleCheckbox = document.getElementById('animation-toggle-checkbox');
    const switchLabel = document.querySelector('.switch-label');
    
    // 确保元素存在
    if (!toggleCheckbox) return;

    let isAnimationsEnabled = true;

    // 检查系统无障碍设置
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    function setAnimationsState(enabled) {
        isAnimationsEnabled = enabled;
        if (toggleCheckbox) toggleCheckbox.checked = enabled; // 同步复选框状态
        
        if (enabled) {
            document.body.classList.add('animations-enabled');
            canvasAnimations.start();
            if (switchLabel) switchLabel.textContent = '动效开启';
        } else {
            document.body.classList.remove('animations-enabled');
            canvasAnimations.stop();
            if (switchLabel) switchLabel.textContent = '动效关闭';
        }
    }

    // 初始化状态
    if (prefersReducedMotion.matches) {
        setAnimationsState(false);
    } else {
        setAnimationsState(true);
    }

    // 监听系统设置变化
    prefersReducedMotion.addEventListener('change', (e) => {
        setAnimationsState(!e.matches);
    });

    // 切换按钮点击事件 (监听 change 而不是 click)
    toggleCheckbox.addEventListener('change', (e) => {
        setAnimationsState(e.target.checked);
    });
});