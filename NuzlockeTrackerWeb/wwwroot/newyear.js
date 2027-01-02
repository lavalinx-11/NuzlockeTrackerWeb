// New Year fireworks: rockets rise, burst, then sparks slow down, fall and fade.
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    const ctx = canvas.getContext('2d');
    const colours = [45, 320, 190, 130, 10, 270];
    let rockets = [], sparks = [], wait = 0, last = 0;
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    addEventListener('resize', resize);
    resize();

    function burst(r) {
        for (let i = 0; i < 90; i++) {
            const angle = Math.random() * Math.PI * 2;
            // cube root fills the sphere evenly, so it looks round rather than a flat ring
            const speed = 4.5 * Math.cbrt(Math.random());
            sparks.push({ x: r.x, y: r.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, hue: r.hue, life: 1 });
        }
    }

    function line(p, colour, width) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3);
        ctx.stroke();
    }

    function frame(now) {
        requestAnimationFrame(frame);
        // Blazor page changes can drop elements it didn't render
        if (!canvas.isConnected) document.body.appendChild(canvas);
        const step = Math.min((now - last) / 16.7, 3);
        last = now;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if ((wait -= step) <= 0) {
            const height = canvas.height * (0.45 + Math.random() * 0.35);
            rockets.push({ x: canvas.width * (0.1 + Math.random() * 0.8), y: canvas.height, vx: 0,
                vy: -Math.sqrt(2 * 0.12 * height), hue: colours[Math.floor(Math.random() * colours.length)] });
            wait = 30 + Math.random() * 50;
        }
        rockets = rockets.filter(r => {
            r.y += r.vy * step;
            r.vy += 0.12 * step;
            line(r, 'rgba(255,220,160,.8)', 2);
            if (r.vy < -1) return true;
            burst(r);
            return false;
        });
        sparks = sparks.filter(s => {
            s.vx *= 0.975 ** step;
            s.vy = s.vy * 0.975 ** step + 0.05 * step;
            s.x += s.vx * step;
            s.y += s.vy * step;
            s.life -= 0.012 * step;
            if (s.life <= 0) return false;
            line(s, `hsla(${s.hue},100%,${55 + s.life * 30}%,${s.life})`, 2);
            return true;
        });
    }
    requestAnimationFrame(frame);
})();
