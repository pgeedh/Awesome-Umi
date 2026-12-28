// Interactive hero: the dithered artwork assembles from noise, shies away from the
// pointer, shifts in depth, and the gripper jaws open as you reach for DATA.
(() => {
  const hero = document.getElementById('hero');
  const slot = document.getElementById('slot');
  const canvas = document.getElementById('art');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ART_WIDTH = 245;
  const VISIBLE_HEIGHT = 410; // the hands run off the bottom edge on purpose
  const REACH = 70; // pointer push radius, in CSS pixels
  const pointer = { x: -1e4, y: -1e4 };
  let width, height, cell, originX, originY, groups, jaws, visible = true, started = null;

  const particle = (x, y, depth) => ({
    x, y, depth,
    fromX: Math.random() * 3 - 1, fromY: Math.random() * 3 - 1,
    dx: 0, dy: 0, seed: Math.random() * 100,
  });
  const points = (coords, depth, divide = 1) => {
    const list = [];
    for (let i = 0; i < coords.length; i += 2) list.push(particle(coords[i] / divide, coords[i + 1] / divide, depth));
    return list;
  };

  function resize() {
    const box = hero.getBoundingClientRect();
    const area = slot.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    cell = Math.min(area.width / ART_WIDTH, area.height / VISIBLE_HEIGHT);
    originX = area.left - box.left + (area.width - ART_WIDTH * cell) / 2;
    originY = area.top - box.top + Math.max(0, (area.height - 482 * cell) / 2);
  }

  function draw(list, size, alpha, time, progress, leave) {
    const tiltX = (pointer.x > -1e3 ? pointer.x / width - .5 : 0) * 14;
    const tiltY = (pointer.y > -1e3 ? pointer.y / height - .5 : 0) * 8;
    for (const p of list) {
      let x = originX + p.x * cell + tiltX * p.depth;
      let y = originY + p.y * cell + tiltY * p.depth;
      const away = x - pointer.x, down = y - pointer.y, distance = Math.hypot(away, down);
      const push = distance < REACH ? (1 - distance / REACH) * 26 : 0;
      p.dx += ((push && away / (distance || 1) * push) - p.dx) * .14;
      p.dy += ((push && down / (distance || 1) * push) - p.dy) * .14;
      const scatter = 1 - progress + leave;
      x += p.dx + p.fromX * scatter * width * .35;
      y += p.dy + p.fromY * scatter * height * .35;
      ctx.globalAlpha = still ? alpha : alpha + (1 - alpha) * (.5 + .5 * Math.sin(time / 260 + p.seed));
      ctx.fillRect(x, y, size * cell, size * cell);
    }
  }

  function frame(time) {
    if (!visible) return;
    started ??= time;
    const t = still ? 1 : Math.min((time - started) / 2200, 1);
    const progress = 1 - (1 - t) ** 3;
    const leave = still ? 0 : Math.max(0, Math.min(1, scrollY / height)) ** 2;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fff';

    // Jaws open as the pointer nears the stone; otherwise they breathe slowly.
    const stoneX = originX + 120 * cell, stoneY = originY + 70 * cell;
    const near = Math.max(0, 1 - Math.hypot(pointer.x - stoneX, pointer.y - stoneY) / (height * .7));
    const open = still ? .5 : Math.min(1, near * 1.3 + (Math.sin(time / 1300) + 1) * .12);
    const jaw = jaws[Math.round(open * (jaws.length - 1))];

    draw(groups.hands, 1, .6, time, progress, leave);
    draw(jaw.fill, 1, .74, time, progress, leave);
    draw(jaw.edge, 1, .7, time, progress, leave);
    const float = still ? 0 : Math.sin(time / 900) * 3 * cell;
    ctx.save();
    ctx.translate(0, float);
    draw(groups.stone, 1 / 3, .45 + near * .5, time, progress, leave);
    draw(groups.label, 1, .92, time, progress, leave);
    ctx.restore();
    if (!still) requestAnimationFrame(frame);
  }

  const track = e => {
    const box = hero.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  };
  const release = () => { pointer.x = pointer.y = -1e4; };

  fetch('assets/hero.json')
    .then(r => { if (!r.ok) throw new Error(`Hero artwork request failed: ${r.status}`); return r.json(); })
    .then(art => {
      groups = {
        hands: points(art.layers.hands, 1.4),
        stone: points(art.layers.stone3, -1, 3),
        label: points(art.layers.label, -1),
      };
      jaws = art.frames.map(f => ({ fill: points(f.fill, .5), edge: points(f.edge, .5) }));
      resize();
      if (!still) {
        hero.addEventListener('pointermove', track);
        hero.addEventListener('pointerleave', release);
        hero.addEventListener('pointerup', e => e.pointerType !== 'mouse' && release());
        new IntersectionObserver(([entry]) => {
          const was = visible;
          visible = entry.isIntersecting;
          if (visible && !was) requestAnimationFrame(frame);
        }).observe(hero);
      }
      new ResizeObserver(() => { resize(); if (still) requestAnimationFrame(frame); }).observe(hero);
      // Wait for the intro to clear so the assembly is seen.
      const boot = document.getElementById('boot');
      const start = () => requestAnimationFrame(frame);
      if (boot && !boot.classList.contains('out')) addEventListener('boot:done', start, { once: true });
      else start();
    })
    .catch(error => console.error('Could not load the hero artwork.', error));
})();
