/**
 * 核心加载动画管理器
 * 用于管理DOM元素的加载状态、显示/隐藏动画和错误提示
 */
class ElementLoader {
    /**
     * @param {HTMLElement} element - 目标容器元素
     * @param {Object} options - 配置项
     * @param {string} options.color - 动画颜色 (默认: '#FFD700')
     * @param {number|string} options.size - 动画尺寸 (默认: '40px')
     * @param {string} options.overlayColor - 遮罩背景色 (默认: 'rgba(0,0,0,0.2)')
     * @param {Function} options.onStart - 开始加载回调
     * @param {Function} options.onFinish - 完成加载回调
     * @param {Function} options.onError - 加载错误回调
     */
    constructor(element, options = {}) {
        if (!element) throw new Error('ElementLoader: Target element is required');
        
        this.element = element;
        this.options = {
            color: '#FFD700', // 党建金
            size: '40px',
            overlayColor: 'rgba(0,0,0,0.1)',
            ...options
        };
        
        this.isLoading = false;
        this._loaderEl = null;
        this._errorEl = null;
        
        // 确保容器有定位上下文
        if (getComputedStyle(this.element).position === 'static') {
            this.element.classList.add('has-loader');
        }
    }

    /**
     * 启动加载动画
     * @param {string} [message] - 可选的加载中文本
     */
    start(message = '') {
        if (this.isLoading) return;
        this.isLoading = true;
        
        this._clearError();
        this._createLoader(message);
        
        // 触发开始回调
        if (typeof this.options.onStart === 'function') {
            this.options.onStart();
        }
        
        // 显示动画
        requestAnimationFrame(() => {
            if (this._loaderEl) {
                this._loaderEl.classList.remove('loader-hidden');
            }
        });
    }

    /**
     * 停止加载动画
     */
    stop() {
        if (!this.isLoading) return;
        this.isLoading = false;
        
        if (this._loaderEl) {
            this._loaderEl.classList.add('loader-hidden');
            // 等待CSS过渡结束再移除DOM
            setTimeout(() => {
                if (this._loaderEl && this._loaderEl.parentNode) {
                    this._loaderEl.parentNode.removeChild(this._loaderEl);
                }
                this._loaderEl = null;
            }, 300);
        }
        
        // 触发完成回调
        if (typeof this.options.onFinish === 'function') {
            this.options.onFinish();
        }
    }

    /**
     * 显示错误状态
     * @param {string} errorMessage - 错误信息
     */
    error(errorMessage = '加载失败') {
        this.stop(); // 先停止旋转动画
        
        this._createErrorState(errorMessage);
        
        // 触发错误回调
        if (typeof this.options.onError === 'function') {
            this.options.onError(errorMessage);
        }
    }

    /**
     * 私有方法：创建加载DOM结构
     */
    _createLoader(message) {
        if (this._loaderEl) return;
        
        const overlay = document.createElement('div');
        overlay.className = 'loader-overlay loader-hidden';
        overlay.style.backgroundColor = this.options.overlayColor;
        
        const spinner = document.createElement('div');
        spinner.className = 'loader-spinner';
        
        // 动态样式
        const size = typeof this.options.size === 'number' ? `${this.options.size}px` : this.options.size;
        spinner.style.width = size;
        spinner.style.height = size;
        spinner.style.borderWidth = `calc(${size} / 8)`; // 动态边框宽度
        spinner.style.borderTopColor = this.options.color;
        spinner.style.borderRightColor = this.options.color; // 双色旋转效果
        
        overlay.appendChild(spinner);
        
        if (message) {
            const text = document.createElement('div');
            text.style.marginTop = '10px';
            text.style.color = '#fff';
            text.style.fontSize = '12px';
            text.textContent = message;
            overlay.appendChild(text);
            overlay.style.flexDirection = 'column';
        }
        
        this.element.appendChild(overlay);
        this._loaderEl = overlay;
    }

    /**
     * 私有方法：创建错误状态DOM
     */
    _createErrorState(msg) {
        if (this._errorEl) this._clearError();
        
        const overlay = document.createElement('div');
        overlay.className = 'loader-overlay';
        overlay.style.backgroundColor = 'rgba(0,0,0,0.4)'; // 错误时加深遮罩
        
        const errorContainer = document.createElement('div');
        errorContainer.className = 'loader-error';
        
        // SVG 警告图标
        errorContainer.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>${msg}</span>
        `;
        
        // 点击重试功能 (简单的重新加载页面或触发回调)
        errorContainer.style.cursor = 'pointer';
        errorContainer.title = '点击重试';
        errorContainer.onclick = () => {
            this._clearError();
            if (typeof this.options.onRetry === 'function') {
                this.options.onRetry();
            } else {
                // 默认重试行为：重新加载
                this.start();
                // 模拟重新加载过程
                setTimeout(() => this.stop(), 1000);
            }
        };
        
        overlay.appendChild(errorContainer);
        this.element.appendChild(overlay);
        this._errorEl = overlay;
    }

    _clearError() {
        if (this._errorEl && this._errorEl.parentNode) {
            this._errorEl.parentNode.removeChild(this._errorEl);
        }
        this._errorEl = null;
    }
}

// 暴露给全局
window.ElementLoader = ElementLoader;
