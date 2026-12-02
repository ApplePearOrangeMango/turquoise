/* ============================================
   MEDIA PAGE - Interactive Nebula & Canvas Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Scroll reveal
    const animatedElements = document.querySelectorAll('.fade-in-up');
    
    function revealOnScroll() {
        const triggerBottom = window.innerHeight * 0.85;
        
        animatedElements.forEach(el => {
            if (el.getBoundingClientRect().top < triggerBottom) {
                el.classList.add('visible');
            }
        });
    }

    revealOnScroll();
    window.addEventListener('scroll', () => { requestAnimationFrame(revealOnScroll); });
    
    // Nebula Canvas Animation
    const canvas = document.getElementById('nebula-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let time = 0;
    
    function resize() {
        width = canvas.width = window.innerWidth * 0.9;
        height = canvas.height = window.innerHeight * 0.7;
        initParticles();
    }

    // Particle class with energy fields (hover to expand)
    class NebulaParticle {
        constructor(x, y) {
            this.x = x || Math.random() * width;
            this.y = y || Math.random() * height;
            this.vx = (Math.random() - 0.5) * 1;
            this.vy = (Math.random() - 0.5) * 1;
            this.baseSize = Math.random() * 8 + 6;
            this.size = this.baseSize;
            this.color = Math.random() > 0.7 ? '#38f013' : '#0984e3'; // green or blue
            this.life = Math.random() * 2000 + 500;
            this.maxLife = this.life;
        }

        update(expansionFactor) {
            const targetSize = expansionFactor > 1 ? this.baseSize * expansionFactor : this.baseSize;
            this.size += (targetSize - this.size) * 0.1;
            
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            this.life--;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, Math.max(2, this.size), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color === '#38f013' ? '56,240,19' : '9,132,227'}, ${Math.min(1, (this.maxLife - this.life) / 1000)})`;
            ctx.fill();

            // Energy field glow effect
            if (expansionFactor > 1) {
                const gradient = ctx.createRadialGradient(this.x, this.y, this.size * 0.8, this.x, this.y, this.size * expansionFactor);
                gradient.addColorStop(0, `rgba(${this.color === '#38f013' ? '56,240,19' : '9,132,227'}, 0.4)`);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.fill();
            }
        }

        isDead() { return this.life <= 0 || this.size < 2; }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < 150; i++) {
            particles.push(new NebulaParticle());
        }
    }

    let explosionMode = false;
    let expansionFactor = 1;

    // Mouse hover effect on particles
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        particles.forEach(p => {
            const dx = p.x - mouseX;
            const dy = p.y - mouseY;
            if (dx * dx + dy * dy < 200) {
                expansionFactor = 1.8; // Expand on hover
            } else {
                expansionFactor = Math.max(1, this.expansionFactor * 0.95);
            }
        });
    });

    canvas.addEventListener('click', () => {
        for (let i = 0; i < 20; i++) {
            particles.push(new NebulaParticle());
            if (particles.length > 300) particles.shift();
        }
    });

    function animate() {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.15)'; // Trail effect
        ctx.fillRect(0, 0, width, height);

        particles.forEach(p => {
            p.update(expansionFactor);
            p.draw();
        });

        // Remove dead particles and keep count stable
        for (let i = particles.length - 1; i >= 0; i--) {
            if (particles[i].isDead()) particles.splice(i, 1);
            else if (explosionMode) {
                p.vx += (Math.random() - 0.5) * 3;
                p.vy += (Math.random() - 0.5) * 3;
            }
        }

        // Add new particles over time
        if (particles.length < 120 && Math.random() < 0.4) {
            particles.push(new NebulaParticle());
        }

        expansionFactor = Math.max(1, expansionFactor - 0.05);
        requestAnimationFrame(animate);
    }

    animate();
    window.addEventListener('resize', resize);

    // Control buttons
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            
            switch(action) {
                case 'explode':
                    explosionMode = true;
                    setTimeout(() => { explosionMode = false; }, 1500);
                    break;
                case 'implode':
                    explosionMode = -1; // Negative velocity
                    setTimeout(() => { explosionMode = 0; }, 1500);
                    break;
                case 'reverse':
                    particles.forEach(p => {
                        p.vx *= -1;
                        p.vy *= -1;
                    });
                    break;
            }
        });
    });

    // Reveal on load
    initParticles();
});