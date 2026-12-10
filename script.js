const invitation = document.getElementById('invitation');
const reveal = document.getElementById('reveal');
const yesButton = document.getElementById('yesButton');
const noButton = document.getElementById('noButton');
const hint = document.getElementById('hint');
let dodges = 0;

function moveNo(event) {
  if (event) event.preventDefault();
  if (invitation.hidden) return;
  const rect = noButton.getBoundingClientRect();
  const yes = yesButton.getBoundingClientRect();
  const gap = 16;
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const maxX = Math.max(gap, width - rect.width - gap);
  const maxY = Math.max(gap, height - rect.height - gap);
  const pointerX = event?.clientX ?? rect.left + rect.width / 2;
  const pointerY = event?.clientY ?? rect.top + rect.height / 2;
  let best = { x: gap, y: gap, score: -Infinity };
  // Pick a distant spot without covering Yes, and keep the whole button on screen.
  for (let i = 0; i < 60; i++) {
    const x = gap + Math.random() * (maxX - gap);
    const y = gap + Math.random() * (maxY - gap);
    const overlapsYes = x < yes.right + 24 && x + rect.width > yes.left - 24 && y < yes.bottom + 24 && y + rect.height > yes.top - 24;
    if (overlapsYes) continue;
    const distance = Math.hypot(x + rect.width / 2 - pointerX, y + rect.height / 2 - pointerY);
    const score = distance + Math.random() * 90;
    if (score > best.score) best = { x, y, score };
  }
  // Preserve its original space so the Yes button never jumps.
  document.getElementById('choices').style.paddingRight = `${rect.width + 16}px`;
  noButton.classList.add('is-running');
  noButton.style.left = `${best.x}px`;
  noButton.style.top = `${best.y}px`;
  dodges++;
  const messages = ['Oops… that button is a little shy.', 'Looks like No has other plans ♡', 'The flowers are waiting for you…', 'Just a tiny yes? ♡'];
  hint.textContent = messages[Math.min(dodges - 1, messages.length - 1)];
}

noButton.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'touch') moveNo(event);
});
noButton.addEventListener('pointerdown', moveNo);
noButton.addEventListener('click', moveNo);
noButton.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') moveNo(event);
});
window.addEventListener('resize', () => {
  if (noButton.classList.contains('is-running') && !invitation.hidden) moveNo();
});

const magic = new GardenMagic(document.getElementById('magicCanvas'));
const garden = new FlowerGarden(document.getElementById('bouquet'), magic);

for (let i = 0; i < 48; i++) {
  const star = document.createElement('span');
  star.className = 'star';
  star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--duration:${2 + Math.random() * 4}s;--delay:-${Math.random() * 6}s`;
  document.getElementById('stars').appendChild(star);
}

yesButton.addEventListener('click', () => {
  invitation.hidden = true;
  reveal.hidden = false;
  document.querySelector('meta[name="theme-color"]').content = '#090e19';
  garden.mount();
  magic.setActive(true);
  magic.shower();
  window.scrollTo(0, 0);
  document.getElementById('revealTitle').focus({ preventScroll: true });
});

document.getElementById('replayButton').addEventListener('click', () => {
  garden.cancelDrag();
  magic.setActive(false);
  reveal.hidden = true;
  invitation.hidden = false;
  noButton.classList.remove('is-running');
  noButton.style.removeProperty('left');
  noButton.style.removeProperty('top');
  document.getElementById('choices').style.removeProperty('padding-right');
  document.getElementById('bouquet').replaceChildren();
  document.querySelector('meta[name="theme-color"]').content = '#fce5eb';
  hint.textContent = 'a tiny question. a whole lot of love.';
  dodges = 0;
  window.scrollTo(0, 0);
  yesButton.focus({ preventScroll: true });
});

const status = document.getElementById('gardenStatus');
document.querySelectorAll('[data-palette]').forEach(button => {
  button.addEventListener('click', () => {
    garden.setPalette(button.dataset.palette);
    document.querySelectorAll('[data-palette]').forEach(option => {
      const selected = option === button;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    status.textContent = `${button.textContent.trim()} flowers, just for you.`;
    const rect = button.getBoundingClientRect();
    magic.burst(rect.x + rect.width / 2, rect.y, 'petal', 16);
  });
});

document.getElementById('arrangeButton').addEventListener('click', () => {
  garden.mount();
  status.textContent = 'Your flowers are blooming again. Drag them into a new arrangement.';
});
document.getElementById('magicButton').addEventListener('click', () => {
  magic.shower();
  const wishes = ['A thousand little petals, and every one is for you. ♡', 'You make the ordinary feel magical. ♡', 'If smiles were flowers, I’d give you a garden. ♡'];
  document.querySelector('.reveal-footer > p').textContent = wishes[Math.floor(Math.random() * wishes.length)];
  status.textContent = 'A shower of petals, just for you.';
});

document.getElementById('bearButton').addEventListener('click', event => {
  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  magic.burst(rect.x + rect.width / 2, rect.y + rect.height / 3, 'heart', 22);
  button.classList.remove('bear-hug');
  void button.offsetWidth;
  button.classList.add('bear-hug');
  hint.textContent = 'A little hug before your flowers ♡';
});

let lastTrail = 0;
document.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || magic.motion.matches) return;
  const now = performance.now();
  if (now - lastTrail < 90) return;
  lastTrail = now;
  if (!reveal.hidden) magic.burst(event.clientX, event.clientY, 'spark', 2);
});

// Gentle depth follows the pointer; dragging uses an unchanging coordinate system.
const stage = document.querySelector('.garden-stage');
stage.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || garden.drag || magic.motion.matches) return;
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  stage.style.setProperty('--tilt-x', `${-y * 5}deg`);
  stage.style.setProperty('--tilt-y', `${x * 7}deg`);
});
stage.addEventListener('pointerleave', () => {
  stage.style.setProperty('--tilt-x', '0deg');
  stage.style.setProperty('--tilt-y', '0deg');
});

// The message page's return link opens the bouquet directly.
if (window.location.hash === '#flowers') yesButton.click();
