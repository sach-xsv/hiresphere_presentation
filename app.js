// HireSphere Presentation App JavaScript

class PresentationApp {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 10;
        this.timerDuration = 30 * 60; // 30 minutes in seconds
        this.timeRemaining = this.timerDuration;
        this.timerInterval = null;
        this.isTimerRunning = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateSlideCounter();
        this.updateProgress();
        this.updateTimer();
        this.setActiveNavItem();
    }
    
    bindEvents() {
        // Slide navigation buttons
        document.getElementById('nextSlide').addEventListener('click', () => this.nextSlide());
        document.getElementById('prevSlide').addEventListener('click', () => this.prevSlide());
        
        // Sidebar navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach((item, index) => {
            item.addEventListener('click', () => this.goToSlide(index));
        });
        
        // Timer controls
        document.getElementById('startTimer').addEventListener('click', () => this.toggleTimer());
        document.getElementById('resetTimer').addEventListener('click', () => this.resetTimer());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // Prevent context menu to avoid accidental right-clicks during presentation
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    handleKeydown(e) {
        switch(e.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
                e.preventDefault();
                this.nextSlide();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.prevSlide();
                break;
            case 'Home':
                e.preventDefault();
                this.goToSlide(0);
                break;
            case 'End':
                e.preventDefault();
                this.goToSlide(this.totalSlides - 1);
                break;
            case 'Escape':
                e.preventDefault();
                this.toggleFullscreen();
                break;
            case 't':
            case 'T':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.toggleTimer();
                }
                break;
            case 'r':
            case 'R':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.resetTimer();
                }
                break;
        }
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.goToSlide(this.currentSlide + 1);
        }
    }
    
    prevSlide() {
        if (this.currentSlide > 0) {
            this.goToSlide(this.currentSlide - 1);
        }
    }
    
    goToSlide(slideIndex) {
        if (slideIndex < 0 || slideIndex >= this.totalSlides) return;
        
        // Remove active class from current slide
        const currentSlideEl = document.getElementById(`slide-${this.currentSlide}`);
        if (currentSlideEl) {
            currentSlideEl.classList.remove('active');
            // Add transition class based on direction
            if (slideIndex > this.currentSlide) {
                currentSlideEl.classList.add('prev');
            } else {
                currentSlideEl.classList.add('next');
            }
            
            // Remove transition classes after animation
            setTimeout(() => {
                currentSlideEl.classList.remove('prev', 'next');
            }, 300);
        }
        
        // Update current slide index
        this.currentSlide = slideIndex;
        
        // Add active class to new slide
        const newSlideEl = document.getElementById(`slide-${this.currentSlide}`);
        if (newSlideEl) {
            newSlideEl.classList.add('active');
        }
        
        // Update UI elements
        this.updateSlideCounter();
        this.updateProgress();
        this.setActiveNavItem();
        this.updateNavigationButtons();
    }
    
    updateSlideCounter() {
        const currentSlideEl = document.getElementById('currentSlide');
        const totalSlidesEl = document.getElementById('totalSlides');
        
        if (currentSlideEl) {
            currentSlideEl.textContent = this.currentSlide + 1;
        }
        if (totalSlidesEl) {
            totalSlidesEl.textContent = this.totalSlides;
        }
    }
    
    updateProgress() {
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            const progressPercent = ((this.currentSlide + 1) / this.totalSlides) * 100;
            progressFill.style.width = `${progressPercent}%`;
        }
    }
    
    setActiveNavItem() {
        // Remove active class from all nav items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));
        
        // Add active class to current nav item
        const currentNavItem = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        if (currentNavItem) {
            currentNavItem.classList.add('active');
        }
    }
    
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevSlide');
        const nextBtn = document.getElementById('nextSlide');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentSlide === 0;
            prevBtn.style.opacity = this.currentSlide === 0 ? '0.5' : '1';
        }
        
        if (nextBtn) {
            if (this.currentSlide === this.totalSlides - 1) {
                nextBtn.textContent = 'End';
                nextBtn.disabled = false;
            } else {
                nextBtn.textContent = 'Next →';
                nextBtn.disabled = false;
            }
        }
    }
    
    toggleTimer() {
        const startBtn = document.getElementById('startTimer');
        
        if (this.isTimerRunning) {
            this.pauseTimer();
            startBtn.textContent = 'Start Timer';
        } else {
            this.startTimer();
            startBtn.textContent = 'Pause Timer';
        }
    }
    
    startTimer() {
        if (this.timerInterval) return;
        
        this.isTimerRunning = true;
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimer();
            
            // Timer finished
            if (this.timeRemaining <= 0) {
                this.onTimerFinished();
            }
            
            // Warning at 5 minutes remaining
            if (this.timeRemaining === 5 * 60) {
                this.showTimerWarning('5 minutes remaining!');
            }
            
            // Warning at 1 minute remaining
            if (this.timeRemaining === 60) {
                this.showTimerWarning('1 minute remaining!');
            }
        }, 1000);
    }
    
    pauseTimer() {
        this.isTimerRunning = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    resetTimer() {
        this.pauseTimer();
        this.timeRemaining = this.timerDuration;
        this.updateTimer();
        
        const startBtn = document.getElementById('startTimer');
        startBtn.textContent = 'Start Timer';
        
        // Clear any timer warnings
        this.clearTimerWarning();
    }
    
    updateTimer() {
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            const minutes = Math.floor(this.timeRemaining / 60);
            const seconds = this.timeRemaining % 60;
            timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            // Update timer color based on remaining time
            if (this.timeRemaining <= 60) {
                timerEl.style.color = 'var(--color-error)';
            } else if (this.timeRemaining <= 5 * 60) {
                timerEl.style.color = 'var(--color-warning)';
            } else {
                timerEl.style.color = 'var(--color-primary)';
            }
        }
    }
    
    onTimerFinished() {
        this.pauseTimer();
        this.showNotification('Presentation time completed!', 'success');
        
        // Optional: Auto-advance to conclusion slide if not already there
        if (this.currentSlide !== this.totalSlides - 1) {
            setTimeout(() => {
                this.goToSlide(this.totalSlides - 1);
            }, 2000);
        }
    }
    
    showTimerWarning(message) {
        this.showNotification(message, 'warning');
    }
    
    clearTimerWarning() {
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
    }
    
    showNotification(message, type = 'info') {
        // Remove existing notifications
        this.clearTimerWarning();
        
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add styles for notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--color-surface);
            border: 1px solid var(--color-border);
            border-radius: var(--radius-base);
            padding: var(--space-16);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            max-width: 300px;
            animation: slideInRight 0.3s ease-out;
        `;
        
        if (type === 'warning') {
            notification.style.borderColor = 'var(--color-warning)';
            notification.style.background = 'var(--color-bg-6)';
        } else if (type === 'error') {
            notification.style.borderColor = 'var(--color-error)';
            notification.style.background = 'var(--color-bg-4)';
        } else if (type === 'success') {
            notification.style.borderColor = 'var(--color-success)';
            notification.style.background = 'var(--color-bg-3)';
        }
        
        document.body.appendChild(notification);
        
        // Close button functionality
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    // Utility method to get time spent on current slide
    getCurrentSlideTime() {
        if (!this.slideStartTime) return 0;
        return (Date.now() - this.slideStartTime) / 1000;
    }
    
    // Track slide timing for presentation analytics
    trackSlideTransition() {
        const now = Date.now();
        if (this.slideStartTime) {
            const timeSpent = (now - this.slideStartTime) / 1000;
            console.log(`Slide ${this.currentSlide} viewed for ${timeSpent.toFixed(1)} seconds`);
        }
        this.slideStartTime = now;
    }
    
    // Enhanced slide navigation with timing
    goToSlideWithTracking(slideIndex) {
        this.trackSlideTransition();
        this.goToSlide(slideIndex);
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-12);
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        color: var(--color-text-secondary);
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .notification-close:hover {
        color: var(--color-text);
    }
    
    /* Smooth transitions for slides */
    .slide {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    /* Enhanced hover effects */
    .nav-item:hover .slide-number {
        transform: scale(1.1);
    }
    
    .slide-controls .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    /* Focus states for accessibility */
    .nav-item:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
    }
    
    /* Loading state for images */
    img {
        transition: opacity 0.3s ease;
    }
    
    img:not([src]) {
        opacity: 0;
    }
    
    /* Print styles for presentation handouts */
    @media print {
        .sidebar,
        .slide-controls,
        .progress-bar {
            display: none !important;
        }
        
        .main-content {
            width: 100% !important;
        }
        
        .slide {
            position: static !important;
            opacity: 1 !important;
            transform: none !important;
            page-break-after: always;
        }
        
        .slide:last-child {
            page-break-after: auto;
        }
    }
`;

document.head.appendChild(style);

// Initialize the presentation app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.presentationApp = new PresentationApp();
    
    // Add helpful keyboard shortcuts info
    console.log(`
    🎯 HireSphere Presentation Controls:
    ▶️  Arrow Right / Spacebar: Next slide
    ◀️  Arrow Left: Previous slide  
    🏠 Home: First slide
    🔚 End: Last slide
    ⏱️  Ctrl/Cmd + T: Start/Pause timer
    🔄 Ctrl/Cmd + R: Reset timer
    🔍 Escape: Toggle fullscreen
    `);
});

// Handle image loading errors gracefully
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        console.warn('Image failed to load:', e.target.src);
        e.target.style.display = 'none';
    }
}, true);

// Handle window resize for responsive behavior
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Recalculate layouts if needed
        const event = new CustomEvent('presentationResize');
        document.dispatchEvent(event);
    }, 250);
});

// Export for potential external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PresentationApp;
}