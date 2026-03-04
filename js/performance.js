class PerformanceMonitor {
    constructor() {
        this.fps = 60;
        this.lastTime = 0;
        this.frameCount = 0;
        this.targetFPS = this.detectTargetFPS();
        this.isLowPerformance = false;
        this.listeners = [];
    }
    
    detectTargetFPS() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        return isMobile ? 30 : 60;
    }
    
    // 注册性能变化监听器
    onPerformanceChange(callback) {
        this.listeners.push(callback);
    }
    
    monitor(currentTime) {
        if (this.lastTime === 0) {
            this.lastTime = currentTime;
            return;
        }
        
        const delta = currentTime - this.lastTime;
        
        // 每秒更新一次FPS
        if (delta >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / delta);
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            this.checkPerformance();
            // console.log(`Current FPS: ${this.fps}`);
        }
        
        this.frameCount++;
    }
    
    checkPerformance() {
        // 如果连续帧率低于目标帧率的70%，则认为性能不足
        if (this.fps < this.targetFPS * 0.7 && !this.isLowPerformance) {
            this.isLowPerformance = true;
            this.notifyListeners('low');
        } else if (this.fps >= this.targetFPS * 0.9 && this.isLowPerformance) {
            this.isLowPerformance = false;
            this.notifyListeners('normal');
        }
    }
    
    notifyListeners(status) {
        this.listeners.forEach(callback => callback(status));
    }
}

// 导出全局实例
window.performanceMonitor = new PerformanceMonitor();