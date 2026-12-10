class FlowerGarden {
  constructor(container, magic) {
    this.container = container;
    this.magic = magic;
    this.palette = 'blush';
    this.drag = null;
    this.flowers = [];
    this.palettes = {
      blush: {pink:['#963359','#ed87b1','#ffe0ec'],rose:['#7e244f','#d95891','#ffbcd6'],cream:['#c3a151','#f7e5bc','#fffdf0']},
      lavender: {pink:['#63418f','#b18ae1','#eee2ff'],rose:['#4f356f','#9366bf','#d8b7f7'],cream:['#9a76b0','#ebd5ef','#fff3fc']},
      sunset: {pink:['#b14848','#f59986','#ffe0c6'],rose:['#9c3650','#ee776f','#ffc3aa'],cream:['#c58735','#f9cb7a','#fff2cd']}
    };
    container.addEventListener('pointerdown', e => this.pointerDown(e));
    container.addEventListener('pointermove', e => this.pointerMove(e));
    container.addEventListener('pointerup', e => this.pointerEnd(e));
    container.addEventListener('pointercancel', () => this.cancelDrag());
    container.addEventListener('lostpointercapture', () => this.cancelDrag());
    container.addEventListener('keydown', e => this.keyDown(e));
  }
  lily(color) {
    let html = '';
    for (let i = 0; i < 6; i++) {
      html += `<g transform="rotate(${i * 60})"><g class="petal-open" style="--petal:${i * .07}s"><path d="M0 5C-16-10-34-32-26-53C-20-69-5-71 0-87C9-68 30-66 30-44C29-21 12-4 0 5Z" fill="url(#${color})" stroke="var(--${color}-tip)" stroke-width=".6"/><path d="M0 0Q-9-35 0-80M-2-10Q-20-30-20-51M2-9Q19-29 19-50M-2-19L-13-34M1-32L12-47" fill="none" stroke="var(--${color}-base)" opacity=".32" stroke-width=".65"/><path d="M1-78Q10-62 18-58" fill="none" stroke="#fff" stroke-width="1.3" opacity=".45"/><g fill="var(--${color}-base)" opacity=".65"><circle cx="-7" cy="-20" r="1.2"/><circle cx="6" cy="-28" r="1.3"/><circle cx="-10" cy="-34" r="1"/><circle cx="2" cy="-39" r=".8"/></g><ellipse cx="-13" cy="-48" rx="2.1" ry="3" fill="url(#dew)"/></g></g>`;
    }
    html += '<circle r="10" fill="#a59b4c"/>';
    for (let i = 0; i < 7; i++) html += `<g transform="rotate(${i * 51})"><path d="M0 2Q-7-12 0-26" fill="none" stroke="#e5d59c" stroke-width="1.3"/><ellipse cy="-26" rx="2.3" ry="4" fill="#b69353"/><ellipse cx="-.7" cy="-27" rx=".7" ry="2" fill="#f6d899"/></g>`;
    return html;
  }
  peony(color) {
    let html = '';
    for (let ring = 0; ring < 4; ring++) {
      const size = [1, .78, .54, .32][ring];
      html += `<g transform="scale(${size}) rotate(${ring * 28})">`;
      for (let i = 0; i < 9; i++) {
        html += `<g transform="rotate(${i * 40})"><g class="petal-open" style="--petal:${ring * .11 + i * .025}s"><path d="M-7 13C-29 1-49-22-43-45C-40-60-26-64-15-58C-6-72 11-70 19-60C34-65 47-52 44-37C40-13 19 6 3 15Z" fill="url(#${color})" stroke="var(--${color}-tip)" stroke-width=".75"/><path d="M-5 7Q-24-17-23-48M0 6Q4-24 9-54M5 7Q27-18 31-41" fill="none" stroke="var(--${color}-base)" opacity=".18" stroke-width=".8"/><path d="M-39-43Q-34-57-17-53M-11-59Q1-68 12-57" fill="none" stroke="#fff5fa" opacity=".3" stroke-width="1.2"/></g></g>`;
      }
      html += '</g>';
    }
    html += `<circle r="7" fill="var(--${color}-base)"/><path d="M-5 1Q-7-7 2-5Q9-1 2 4Q-2 6-3 1Q-2-2 2 0" fill="none" stroke="var(--${color}-tip)" stroke-width="2"/><ellipse cx="-30" cy="-34" rx="3" ry="4" fill="url(#dew)"/>`;
    return html;
  }
  stemPath(f) { return `M320 572C${315 + (f.x - 320) * .22} 475 ${f.x + (320 - f.x) * .12} ${f.y + 125} ${f.x} ${f.y}`; }
  mount() {
    this.cancelDrag();
    this.flowers = [
      {x:252,y:140,s:.78,color:'rose',kind:'peony',turn:-12},
      {x:367,y:151,s:.77,color:'cream',kind:'lily',turn:14},
      {x:163,y:230,s:.88,color:'pink',kind:'peony',turn:-23},
      {x:437,y:242,s:.84,color:'pink',kind:'peony',turn:20},
      {x:302,y:238,s:.95,color:'pink',kind:'peony',turn:7},
      {x:208,y:323,s:.9,color:'cream',kind:'lily',turn:-14},
      {x:377,y:324,s:1.02,color:'rose',kind:'peony',turn:22},
      {x:135,y:360,s:.59,color:'rose',kind:'peony',turn:-22},
      {x:460,y:365,s:.66,color:'cream',kind:'lily',turn:22},
      {x:292,y:391,s:.86,color:'pink',kind:'peony',turn:-9},
    ];
    let svg = `<svg viewBox="0 0 640 650" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Ten movable flowers. Tab to a flower, use arrow keys to move it, Enter for sparkles."><defs>`;
    for (const color of ['pink','rose','cream']) svg += `<radialGradient id="${color}" cx="48%" cy="85%" r="85%"><stop stop-color="var(--${color}-base)"/><stop offset=".48" stop-color="var(--${color}-mid)"/><stop offset="1" stop-color="var(--${color}-tip)"/></radialGradient>`;
    svg += `<linearGradient id="foliage" x1="0" x2="1" y2=".4"><stop stop-color="#18483c"/><stop offset=".48" stop-color="#79b19b"/><stop offset=".52" stop-color="#447d69"/><stop offset="1" stop-color="#1e5146"/></linearGradient><linearGradient id="stem"><stop stop-color="#93b88a"/><stop offset="1" stop-color="#2f6e54"/></linearGradient><radialGradient id="dew" cx="30%" cy="25%"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></radialGradient><linearGradient id="ribbon"><stop stop-color="#a85d7c"/><stop offset=".4" stop-color="#f6c7d8"/><stop offset=".65" stop-color="#ce8aa6"/><stop offset="1" stop-color="#9b536e"/></linearGradient></defs>
    <ellipse cx="320" cy="606" rx="97" ry="12" fill="#c5a6b7" opacity=".09"/>
    <g aria-hidden="true" class="greenery">`;
    // Airy eucalyptus and small white flowers frame the larger blooms.
    for (let branch = 0; branch < 10; branch++) {
      const side = branch % 2 ? 1 : -1;
      const x = 320 + side * (105 + (branch % 5) * 23);
      const y = 105 + (branch % 5) * 63;
      svg += `<path class="stem" style="--delay:${branch * .07}s" d="M320 570Q${x + side * 35} 370 ${x} ${y}" fill="none" stroke="#69987b" stroke-width="1.5"/>`;
      for (let j = 0; j < 7; j++) {
        const ly = y + 15 + j * 27;
        const lx = x + Math.sin(j * .6) * side * 13;
        svg += `<g transform="translate(${lx} ${ly}) rotate(${side * 25})"><g class="leaf" style="--delay:${.3 + j * .08}s"><ellipse cx="-11" cy="-7" rx="13" ry="8" transform="rotate(35)" fill="#5c8e7c"/><ellipse cx="11" cy="-10" rx="13" ry="8" transform="rotate(-35)" fill="#75a18c"/><path d="M-19-13L0 0L19-15" fill="none" stroke="#b3d1b5" opacity=".35" stroke-width=".6"/></g></g>`;
      }
      for (let bud = 0; bud < 5; bud++) {
        const bx = x + Math.sin(bud * 2.4) * 20;
        const by = y - 8 + Math.cos(bud * 1.3) * 18;
        svg += `<path d="M${x} ${y + 30}L${bx} ${by}" stroke="#8b9f7d" stroke-width=".7"/><g class="leaf" style="--delay:${.8 + branch * .08}s"><circle cx="${bx}" cy="${by}" r="3.4" fill="#f2e8d4"/><circle cx="${bx - 3}" cy="${by + 2}" r="2.3" fill="#fff7e9"/><circle cx="${bx + 2}" cy="${by - 2}" r="2" fill="#fffaf0"/></g>`;
      }
    }
    this.flowers.forEach((f, i) => svg += `<path id="flowerStem${i}" class="stem" style="--delay:${i * .06}s" d="${this.stemPath(f)}" fill="none" stroke="url(#stem)" stroke-width="3.5"/>`);
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, y = 525 - i * 14, x = 320 + side * (13 + i * 6);
      svg += `<g transform="translate(${x} ${y}) rotate(${side * 48})"><g class="leaf" style="--delay:${.4 + i * .07}s"><path d="M0 0C-29-18-26-59 0-84C26-57 31-17 0 0Z" fill="url(#foliage)"/><path d="M0-3V-76M0-20L-15-38M0-34L14-51M0-48L-10-61" fill="none" stroke="#b0d6af" stroke-width=".65" opacity=".45"/></g></g>`;
    }
    svg += '</g>';
    this.flowers.forEach((f,i) => {
      svg += `<g class="flower" data-flower="${i}" tabindex="0" role="button" aria-label="${f.kind === 'peony' ? 'Peony' : 'Lily'} ${i+1}. Drag or use arrow keys to move; Enter for magic." transform="translate(${f.x} ${f.y})"><circle class="flower-focus" r="${f.s * 86}"/><g transform="rotate(${f.turn}) scale(${f.s})"><g class="flower-sway" style="--delay:-${i * .7}s"><g class="bloom" style="--delay:${.35 + i * .13}s">${f.kind === 'peony' ? this.peony(f.color) : this.lily(f.color)}</g></g></g></g>`;
    });
    svg += `<g class="ribbon" aria-hidden="true"><path d="M319 545C262 495 247 548 280 553Q301 556 319 545C377 493 394 550 357 553Q336 552 319 545Z" fill="none" stroke="url(#ribbon)" stroke-width="11"/><path d="M316 548Q302 585 277 605L292 600L295 610Q314 585 323 548M325 549Q333 584 357 602L353 588L369 591Q342 566 325 549" fill="url(#ribbon)"/><ellipse cx="321" cy="546" rx="9" ry="8" fill="url(#ribbon)"/></g></svg>`;
    this.container.innerHTML = svg;
    this.svg = this.container.querySelector('svg');
    this.flowers.forEach((f,i) => { f.node = this.container.querySelector(`[data-flower="${i}"]`); f.stem = this.container.querySelector(`#flowerStem${i}`); });
    this.setPalette(this.palette);
  }
  setPalette(name) {
    if (!this.palettes[name]) return;
    this.palette = name;
    for (const [color,stops] of Object.entries(this.palettes[name])) stops.forEach((value,i) => this.container.style.setProperty(`--${color}-${['base','mid','tip'][i]}`,value));
    this.magic.colors = Object.values(this.palettes[name]).map(stops => stops[1]).concat('#fff1d5');
  }
  point(event) {
    return new DOMPoint(event.clientX,event.clientY).matrixTransform(this.svg.getScreenCTM().inverse());
  }
  position(f,x,y) {
    f.x = Math.max(85,Math.min(555,x)); f.y = Math.max(100,Math.min(455,y));
    f.node.setAttribute('transform',`translate(${f.x} ${f.y})`);
    f.stem.setAttribute('d',this.stemPath(f));
  }
  pointerDown(e) {
    const node = e.target.closest('[data-flower]');
    if (!node || this.drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const f = this.flowers[Number(node.dataset.flower)], point = this.point(e);
    this.drag = {f, id:e.pointerId, dx:point.x-f.x, dy:point.y-f.y, startX:e.clientX, startY:e.clientY, moved:false};
    node.focus({preventScroll:true});
    node.classList.add('is-dragging');
    this.container.classList.add('is-arranging');
    this.container.setPointerCapture(e.pointerId);
  }
  pointerMove(e) {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    const d = this.drag, p = this.point(e);
    if (Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>5) d.moved=true;
    this.position(d.f,p.x-d.dx,p.y-d.dy);
  }
  pointerEnd(e) {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    const d = this.drag;
    if (!d.moved) this.pulse(d.f,e.clientX,e.clientY);
    else this.magic.burst(e.clientX,e.clientY,'spark',10);
    this.cancelDrag();
  }
  cancelDrag() {
    if (!this.drag) return;
    const d = this.drag;
    this.drag = null;
    d.f.node.classList.remove('is-dragging');
    this.container.classList.remove('is-arranging');
    if (this.container.hasPointerCapture(d.id)) this.container.releasePointerCapture(d.id);
  }
  pulse(f,x,y) {
    this.magic.burst(x,y,'heart',22);
    f.node.classList.remove('is-loved');
    void f.node.getBoundingClientRect();
    f.node.classList.add('is-loved');
    f.node.addEventListener('animationend',() => f.node.classList.remove('is-loved'),{once:true});
  }
  keyDown(e) {
    const node=e.target.closest('[data-flower]'); if (!node) return;
    const f=this.flowers[Number(node.dataset.flower)];
    const step=e.shiftKey?24:8;
    const directions={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if (directions[e.key]) { e.preventDefault(); const [x,y]=directions[e.key]; this.position(f,f.x+x,f.y+y); }
    if (e.key==='Enter'||e.key===' ') { e.preventDefault(); const p=new DOMPoint(f.x,f.y).matrixTransform(this.svg.getScreenCTM()); this.pulse(f,p.x,p.y); }
  }
}
