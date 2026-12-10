class GardenMagic {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.frame = 0;
    this.lastTime = 0;
    this.active = false;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.colors = ['#ffd0e1', '#ef8db8', '#fff0c4', '#d9b8f7'];
    this.resize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = this.width * dpr;
      canvas.height = this.height * dpr;
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stopFrame();
      else this.startFrame();
    });
    this.motion.addEventListener('change', () => {
      this.clear();
      this.startFrame();
    });
    this.resize();
  }
  startFrame() {
    if (!this.frame && !document.hidden && this.ctx && !this.motion.matches && (this.active || this.particles.length)) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(time => this.draw(time));
    }
  }
  stopFrame() { cancelAnimationFrame(this.frame); this.frame = 0; }
  clear() { this.stopFrame(); this.particles = []; this.ctx?.clearRect(0, 0, this.width, this.height); }
  setActive(active) { this.active = active; this.clear(); this.startFrame(); }
  add(x, y, type = 'petal', shower = false) {
    if (this.particles.length >= 180) this.particles.shift();
    this.particles.push({x, y, type, vx: (Math.random() - .5) * (shower ? 80 : 150), vy: shower ? 25 + Math.random() * 65 : -40 - Math.random() * 110,
      size: type === 'spark' ? 1 + Math.random() * 2 : 4 + Math.random() * 6,
      color: this.colors[Math.floor(Math.random() * this.colors.length)], angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * 3, age: 0, life: shower ? 7 + Math.random() * 3 : 1.3 + Math.random() * 1.2});
  }
  burst(x, y, type = 'petal', count = 18) {
    if (this.motion.matches) return;
    for (let i = 0; i < count; i++) this.add(x, y, i % 3 ? type : 'spark');
    this.startFrame();
  }
  shower() {
    if (this.motion.matches) return;
    for (let i = 0; i < 65; i++) this.add(Math.random() * this.width, -Math.random() * this.height * .6, 'petal', true);
    this.startFrame();
  }
  draw(time) {
    this.frame = 0;
    const dt = Math.min((time - this.lastTime) / 1000, .04);
    this.lastTime = time;
    const c = this.ctx;
    c.clearRect(0, 0, this.width, this.height);
    if (this.active && Math.random() < dt * 5) {
      this.add(Math.random() * this.width, this.height + 10, 'spark', true);
      const p = this.particles.at(-1); p.vy = -30 - Math.random() * 35; p.life = 16;
    }
    this.particles = this.particles.filter(p => p.age < p.life && p.y < this.height + 40);
    for (const p of this.particles) {
      p.age += dt; p.x += (p.vx + Math.sin(p.age * 2) * 10) * dt; p.y += p.vy * dt;
      if (p.type !== 'spark') p.vy += 25 * dt;
      p.angle += p.spin * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
      c.globalAlpha = Math.min(p.age * 5, 1, (p.life - p.age) * 1.5) * .8;
      c.fillStyle = p.color;
      c.beginPath();
      if (p.type === 'heart') {
        const s = p.size;
        c.moveTo(0, s); c.bezierCurveTo(-s * 2, -s * .3, -s, -s * 1.6, 0, -s * .6); c.bezierCurveTo(s, -s * 1.6, s * 2, -s * .3, 0, s);
      } else if (p.type === 'spark') {
        c.shadowColor = p.color; c.shadowBlur = 12;
        c.arc(0, 0, p.size, 0, Math.PI * 2);
      } else {
        c.ellipse(0, 0, p.size, p.size * .48, Math.sin(p.age), 0, Math.PI * 2);
      }
      c.fill(); c.restore();
    }
    if (this.active || this.particles.length) this.frame = requestAnimationFrame(t => this.draw(t));
  }
}
