// Float Animation Effect with Lazy Load
class FloatAnimation {
    constructor() {
        this.sections = [];
        this.observer = null;
        this.init();
    }
    
    init() {
        // Tìm tất cả các section cần animation
        this.sections = document.querySelectorAll('.float-section');
        
        if (this.sections.length === 0) return;
        
        // Thiết lập Intersection Observer
        this.setupObserver();
        
        // Thêm class ban đầu cho tất cả sections
        this.sections.forEach((section, index) => {
            section.classList.add('float-hidden');
            
            // Thêm data attribute để xác định hướng float
            const direction = index % 2 === 0 ? 'left' : 'right';
            section.setAttribute('data-float-direction', direction);
        });
    }
    
    setupObserver() {
        const options = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Float in khi section xuất hiện
                    this.floatIn(entry.target);
                } else {
                    // Float out khi section biến mất
                    this.floatOut(entry.target);
                }
            });
        }, options);
        
        // Observe tất cả sections
        this.sections.forEach(section => {
            this.observer.observe(section);
        });
    }
    
    floatIn(section) {
        const direction = section.getAttribute('data-float-direction');
        section.classList.remove('float-hidden');
        section.classList.add('float-visible', `float-from-${direction}`);
        
        // Xóa class animation sau khi hoàn thành
        setTimeout(() => {
            section.classList.remove(`float-from-${direction}`);
        }, 800);
    }
    
    floatOut(section) {
        const direction = section.getAttribute('data-float-direction');
        section.classList.remove('float-visible');
        section.classList.add('float-hidden', `float-to-${direction}`);
        
        // Xóa class animation sau khi hoàn thành
        setTimeout(() => {
            section.classList.remove(`float-to-${direction}`);
        }, 800);
    }
    
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}

// Khởi tạo hiệu ứng khi trang load xong
document.addEventListener('DOMContentLoaded', () => {
    window.floatAnimation = new FloatAnimation();
});

// Export để có thể sử dụng từ bên ngoài
window.FloatAnimation = FloatAnimation;
