/* ============================================
   HOME PAGE - Canvas Starfield Animation & Scroll Reveal
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Scroll reveal on page load + scroll
    const animatedElements = document.querySelectorAll('.fade-in-up');
    
    function revealOnScroll() {
        const triggerBottom = window.innerHeight * 0.85;
        
        animatedElements.forEach(el => {
            if (el.getBoundingClientRect().top < triggerBottom) {
                el.classList.add('visible');
            }
        });
    }

    revealOnScroll(); // Check on load
    window.addEventListener('scroll', () => { requestAnimationFrame(revealOnScroll); });

    // Starfield Canvas Animation
    const canvas = document.getElementById('starfield-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let stars = [];
    const starCount = 180;

    function resize() {
        const container = canvas.parentElement;
        width = canvas.width = container.clientWidth;
        height = canvas.height = container.clientHeight;
        
        // Recreate stars on resize
        stars = [];
        for (let i = 0; i < starCount; i++) {
            createStar();
        }
    }

    class Star {
        constructor() {
            this.reset(true);
        }

        reset(initial = false) {
            this.x = Math.random() * width;
            this.y = initial ? Math.random() * height : height + 10;
            this.z = Math.random() * width + 50; // Depth (further stars move slower)
            this.color = `hsla(${Math.random() * 60 + 200}, 80%, 70%, ${Math.random() * 0.4 + 0.3})`;
        }

        update(time) {
            // Move star towards viewer (decreasing z)
            this.z -= 15;
            
            if (this.z <= 0) {
                this.reset();
            } else {
                // Map 3D position to 2D screen coordinates
                const scale = width / this.z;
                this.screenX = this.x * scale + (width - width * 0.5); // Center horizontally
                this.screenY = this.y * scale + (height - height * 0.5); // Center vertically
                
                // Draw star with size based on depth
                const alpha = Math.min(1, (1 - this.z / width) * 0.8);
                ctx.beginPath();
                ctx.arc(this.screenX, this.screenY, Math.max(0.5, scale * 1.2), 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.globalAlpha = alpha;
                ctx.fill();

                // Connect nearby stars with faint lines
                for (let j = 0; j < stars.length; j++) {
                    if (i !== j) {
                        const other = stars[j];
                        const dx = this.screenX - other.screenX;
                        const dy = this.screenY - other.screenY;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < 60 && alpha > 0.5) {
                            ctx.beginPath();
                            ctx.moveTo(this.screenX, this.screenY);
                            ctx.lineTo(other.screenX, other.screenY);
                            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.15 - dist / 800})`;
                            ctx.stroke();
                        }
                    }
                }
            }
        }

        draw() { /* Already drawn in update */ }
    }

    function createStar(initial = false) {
        const star = new Star();
        if (initial && Math.random() > 0.3) star.reset();
        return star;
    }

    // Initialize stars
    for (let i = 0; i < starCount; i++) {
        createStar(true);
    }

    let time = 0;
    function animate() {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.2)'; // Trails effect
        ctx.fillRect(0, 0, width, height);

        stars.forEach(star => star.update(time));

        time += 1;
        requestAnimationFrame(animate);
    }

    animate();
    window.addEventListener('resize', resize);

    // Click to create burst of new stars
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        for (let i = 0; i < 12; i++) {
            // Create a temporary "exploded" star at click position
            stars.push({
                x: mouseX,
                y: mouseY,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1.0,
                color: `hsl(${Math.random() * 60 + 200}, 100%, 70%)`
            });
        }

        // Remove exploded stars quickly
        setTimeout(() => {
            for (let i = stars.length - 1; i >= 0; i--) {
                if (stars[i].life <= 0) stars.splice(i, 1);
                else stars[i].life -= 0.15;
            }
        }, 16); // Approximate frame later cleanup
    });
});