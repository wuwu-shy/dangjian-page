class CanvasAnimationManager {
    constructor() {
        this.canvas = document.getElementById('background-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.mouse = { x: null, y: null, radius: 100 };
        this.isRunning = false;
        
        // Configuration
        this.config = {
            particleCount: this.width < 768 ? 40 : 100,
            color: 'rgba(255, 255, 255, 0.3)',
            connectParticles: true,
            connectionDistance: 120
        };

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Mouse interaction
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        });
        
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        // Listen to performance changes
        if (window.performanceMonitor) {
            window.performanceMonitor.onPerformanceChange((status) => {
                if (status === 'low') {
                    this.reduceComplexity();
                }
            });
        }
    }

    resizeCanvas() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        // Re-initialize particles on resize
        if (this.isRunning) {
            this.config.particleCount = this.width < 768 ? 40 : 100;
            this.createParticles();
        }
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.config.particleCount; i++) {
            const size = Math.random() * 3 + 1;
            const x = Math.random() * (this.width - size * 2) + size * 2;
            const y = Math.random() * (this.height - size * 2) + size * 2;
            const directionX = (Math.random() * 1) - 0.5;
            const directionY = (Math.random() * 1) - 0.5;
            
            this.particles.push({
                x, y, size, directionX, directionY,
                baseX: x, baseY: y, density: (Math.random() * 30) + 1
            });
        }
    }

    reduceComplexity() {
        // Reduce particle count for performance
        if (this.particles.length > 20) {
            this.particles.splice(0, Math.floor(this.particles.length / 2));
            this.config.connectParticles = false; // Disable lines
        }
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.createParticles();
            this.animate();
        }
    }

    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    animate() {
        if (!this.isRunning) return;

        this.ctx.clearRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];
            
            // Movement
            p.x += p.directionX;
            p.y += p.directionY;
            
            // Boundary check
            if (p.x > this.width || p.x < 0) p.directionX = -p.directionX;
            if (p.y > this.height || p.y < 0) p.directionY = -p.directionY;
            
            // Mouse interaction
            if (this.mouse.x != null) {
                let dx = this.mouse.x - p.x;
                let dy = this.mouse.y - p.y;
                let distance = Math.sqrt(dx*dx + dy*dy);
                
                if (distance < this.mouse.radius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    const directionX = forceDirectionX * force * p.density;
                    const directionY = forceDirectionY * force * p.density;
                    
                    p.x -= directionX;
                    p.y -= directionY;
                }
            }
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = this.config.color;
            this.ctx.fill();
        }
        
        // Draw connections (optional, based on config)
        if (this.config.connectParticles) {
            this.connect();
        }
        
        // Performance monitor tick
        if (window.performanceMonitor) {
            window.performanceMonitor.monitor(performance.now());
        }

        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }

    connect() {
        let opacityValue = 1;
        for (let a = 0; a < this.particles.length; a++) {
            for (let b = a; b < this.particles.length; b++) {
                let distance = ((this.particles[a].x - this.particles[b].x) * (this.particles[a].x - this.particles[b].x))
                             + ((this.particles[a].y - this.particles[b].y) * (this.particles[a].y - this.particles[b].y));
                
                if (distance < (this.config.connectionDistance * this.config.connectionDistance)) {
                    opacityValue = 1 - (distance / (this.config.connectionDistance * this.config.connectionDistance));
                    this.ctx.strokeStyle = 'rgba(255, 255, 255,' + opacityValue * 0.2 + ')'; // very subtle lines
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
                    this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
                    this.ctx.stroke();
                }
            }
        }
    }
}