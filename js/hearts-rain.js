// Hearts Rain Effect
class HeartsRain {
    constructor() {
        this.hearts = [];
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        this.isActive = false;
        
        this.init();
    }
    
    init() {
        // Tạo canvas
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 9999;
            opacity: 0.6;
        `;
        
        this.ctx = this.canvas.getContext('2d');
        document.body.appendChild(this.canvas);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Bắt đầu hiệu ứng
        this.start();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createHeart() {
        const heart = {
            x: Math.random() * this.canvas.width,
            y: -20,
            size: Math.random() * 15 + 10,
            speed: Math.random() * 2 + 1,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.1,
            opacity: Math.random() * 0.5 + 0.3,
            color: this.getRandomHeartColor()
        };
        
        this.hearts.push(heart);
    }
    
    getRandomHeartColor() {
        const colors = [
            '#ff6b6b', // Đỏ nhạt
            '#ff8e8e', // Hồng nhạt
            '#ffb3b3', // Hồng rất nhạt
            '#ff4757', // Đỏ tươi
            '#ff3838', // Đỏ đậm
            '#ff6348', // Cam đỏ
            '#ff5252', // Đỏ Material
            '#e74c3c'  // Đỏ đậm
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    drawHeart(ctx, x, y, size, rotation, color, opacity) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.scale(size / 20, size / 20);
        ctx.globalAlpha = opacity;
        
        ctx.fillStyle = color;
        ctx.beginPath();
        
        // Vẽ hình trái tim
        ctx.moveTo(0, -8);
        ctx.bezierCurveTo(-8, -16, -16, -8, -16, 0);
        ctx.bezierCurveTo(-16, 8, -8, 16, 0, 20);
        ctx.bezierCurveTo(8, 16, 16, 8, 16, 0);
        ctx.bezierCurveTo(16, -8, 8, -16, 0, -8);
        
        ctx.fill();
        ctx.restore();
    }
    
    update() {
        // Tạo trái tim mới với tần suất thấp hơn để tối ưu performance
        if (Math.random() < 0.05) {
            this.createHeart();
        }
        
        // Giới hạn số lượng trái tim để tránh lag
        if (this.hearts.length > 50) {
            this.hearts.splice(0, 10);
        }
        
        // Cập nhật vị trí các trái tim
        for (let i = this.hearts.length - 1; i >= 0; i--) {
            const heart = this.hearts[i];
            
            heart.y += heart.speed;
            heart.rotation += heart.rotationSpeed;
            
            // Xóa trái tim khi ra khỏi màn hình
            if (heart.y > this.canvas.height + 50) {
                this.hearts.splice(i, 1);
            }
        }
    }
    
    draw() {
        // Xóa canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Vẽ tất cả trái tim
        this.hearts.forEach(heart => {
            this.drawHeart(
                this.ctx,
                heart.x,
                heart.y,
                heart.size,
                heart.rotation,
                heart.color,
                heart.opacity
            );
        });
    }
    
    animate() {
        if (!this.isActive) return;
        
        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    start() {
        this.isActive = true;
        this.animate();
    }
    
    stop() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    destroy() {
        this.stop();
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// Khởi tạo hiệu ứng khi trang load xong
document.addEventListener('DOMContentLoaded', () => {
    // Tạo hiệu ứng mưa trái tim
    window.heartsRain = new HeartsRain();
    
    // Tối ưu hóa performance khi scroll
    let isScrolling = false;
    let scrollTimeout;
    
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            isScrolling = true;
            // Giảm opacity khi scroll để tạo hiệu ứng mượt mà
            if (window.heartsRain && window.heartsRain.canvas) {
                window.heartsRain.canvas.style.opacity = '0.3';
            }
        }
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            isScrolling = false;
            // Khôi phục opacity khi dừng scroll
            if (window.heartsRain && window.heartsRain.canvas) {
                window.heartsRain.canvas.style.opacity = '0.6';
            }
        }, 150);
    });
});

// Export để có thể sử dụng từ bên ngoài
window.HeartsRain = HeartsRain;
