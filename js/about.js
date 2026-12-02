/* ============================================
   ABOUT PAGE - Scroll Animations & Canvas
   ============================================ */

// Scroll reveal on page load + scroll
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in-up');
    
    function revealOnScroll() {
        const triggerBottom = window.innerHeight * 0.85;
        
        animatedElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;
            
            if (elTop < triggerBottom) {
                el.classList.add('visible');
            }
        });
    }

    revealOnScroll(); // Check on load
    window.addEventListener('scroll', () => {
        requestAnimationFrame(revealOnScroll);
    });
});

// Canvas constellation animation in background
const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Create constellation effect (dots connected by lines)
const particles = [];
const particleCount = Math.min(100, Math.floor((canvas.width * canvas.height) / 25000));

for (let i = 0; i < particleCount; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 1
    });
}

function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw particles and connections
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        // Update position
        p.x += p.vx;
        p.y += p.vy;
        
        // Bounce off edges
        if (p.x - p.radius < 0 || p.x + p.radius > canvas.width) p.vx *= -1;
        if (p.y - p.radius < 0 || p.y + p.radius > canvas.height) p.vy *= -1;
        
        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(9, 132, 227, 0.8)';
        ctx.fill();
        
        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(9, 132, 227, ${0.15 - distance / 1000})`;
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animateCanvas);
}

animateCanvas();