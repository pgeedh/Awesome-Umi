// "From hand to training data": a simulated demo whose recorded motion drives the readout.
(() => {
  const $ = s => document.querySelector(s);
  const clip = $('#clip');
  const readout = $('#readout');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (v, digits, width) => v.toFixed(digits).padStart(width);

  const pose = f => [
    ['position', f.slice(0, 3).map(v => num(v, 3, 7)).join('') + ' m'],
    ['rotation', f.slice(3, 6).map(v => num(v, 2, 7)).join('') + ' rad'],
    ['jaw opening', num(f[6] * 1000, 0, 3) + ' mm'],
  ];
  const steps = [
    {
      name: 'Record', src: 'video/demo.mp4', label: 'Person with grippers',
      text: 'A person does the task with a gripper in each hand. All that gets saved is <b>video from the wrist cameras</b>, motion sensor readings and how far the jaws are open.',
      rows: (f, i) => [['frame', String(i)], ['time', num(i / track.fps, 2, 5) + ' s'], ['jaw opening', num(f[6] * 1000, 0, 3) + ' mm']],
      plot: [6],
    },
    {
      name: 'Recover the motion', src: 'video/data.mp4', label: 'Recovered path',
      text: 'Tracking software works out <b>where the gripper was in every frame</b>. The original UMI does this from the video and motion sensor with SLAM. Others use a headset or trackers.',
      rows: f => pose(f),
      plot: [0, 1, 2],
    },
    {
      name: 'Turn it into actions', src: 'video/data.mp4', label: 'Next moves, seen from the gripper',
      text: 'Each moment becomes one training example: what the gripper sees now, and <b>where it goes next, measured from where it is</b>. That makes the data independent of any room or robot.',
      rows: (f, i) => track.rightRel[i].map((p, k) => [`+${((k + 1) * 0.2).toFixed(1)} s`, p.map(v => num(v, 0, 6)).join('') + ' mm']),
      plot: [0, 1, 2, 6],
    },
    {
      name: 'Run it on a robot', src: 'video/robot.mp4', label: 'Same demo on a robot arm',
      text: 'The robot carries the same jaws and camera, so the motion transfers. Here the demo is <b>replayed</b> on an arm. A trained model would instead predict these moves from its cameras.',
      rows: () => [['sees', '224 × 224 images'], ['knows', 'its recent gripper pose'], ['predicts', 'the next 16 moves'], ['each move', '3 position + 6 rotation + 1 jaw']],
    },
  ];

  const kinds = {
    'Handheld gripper': {
      pictures: [['umi', 'UMI', 'https://umi-gripper.github.io/'], ['fast-umi', 'Fast-UMI', 'https://fastumi.com/']],
      records: 'Wrist-camera video, motion sensor and jaw opening.',
      motion: 'SLAM, a headset or trackers recover the gripper path. Printed markers or an encoder give the jaw opening. See <a href="https://umi-gripper.github.io/" target="_blank" rel="noopener">UMI</a>.',
      sample: ['camera image', 'gripper position (3)', 'gripper rotation (3)', 'jaw opening (1)'],
    },
    'Glove or hand exoskeleton': {
      pictures: [['dexumi', 'DexUMI', 'https://dex-umi.github.io/'], ['dexcap-stanford', 'DexCap', 'https://dex-cap.github.io/']],
      records: 'Finger joint angles, wrist position and a hand camera.',
      motion: 'If the glove copies the robot hand, its joint angles transfer directly. If not, the fingertips are matched to the robot’s. See <a href="https://dex-umi.github.io/" target="_blank" rel="noopener">DexUMI</a> and <a href="https://dex-cap.github.io/" target="_blank" rel="noopener">DexCap</a>.',
      sample: ['camera image', 'wrist position (3)', 'wrist rotation (3)', 'one angle per finger joint'],
    },
    'Arm exoskeleton': {
      pictures: [['airexo', 'AirExo', 'https://airexo.github.io/'], ['ume', 'UME', 'https://ume-exo.github.io/']],
      records: 'Joint angles along the whole arm, plus cameras.',
      motion: 'Encoders sit on joints that match the robot’s, so after calibration the angles are already robot motion. See <a href="https://airexo.github.io/" target="_blank" rel="noopener">AirExo</a>.',
      sample: ['camera image', 'one angle per arm joint', 'gripper opening (1)'],
    },
    'Touch and force': {
      pictures: [['umi-ft', 'UMI-FT', 'https://umi-ft.github.io/'], ['touch-in-the-wild', 'Touch in the Wild', 'https://binghao-huang.github.io/touch_in_the_wild/']],
      records: 'Everything a handheld gripper records, plus fingertip touch images or forces.',
      motion: 'The path is recovered the same way. Touch readings are then lined up with the video by timestamp. See <a href="https://umi-ft.github.io/" target="_blank" rel="noopener">UMI-FT</a> and <a href="https://binghao-huang.github.io/touch_in_the_wild/" target="_blank" rel="noopener">Touch in the Wild</a>.',
      sample: ['camera image', 'gripper position and rotation', 'jaw opening (1)', 'touch image, or force (6 per finger)'],
    },
  };

  let track = null;
  let current = 0;
  let visible = false;

  function plot(canvas, channels, index) {
    const ratio = devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const color = getComputedStyle(canvas).color;
    const names = ['x', 'y', 'z', '', '', '', 'jaw'];
    const lane = h / channels.length;
    ctx.font = '11px ui-monospace, Menlo, monospace';
    channels.forEach((channel, row) => {
      const values = track.right.map(f => f[channel]);
      const low = Math.min(...values), span = Math.max(...values) - low || 1;
      const at = i => [34 + i / (values.length - 1) * (w - 38), (row + 1) * lane - 5 - (values[i] - low) / span * (lane - 10)];
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.globalAlpha = .6;
      ctx.fillText(names[channel], 0, (row + .5) * lane + 4);
      for (const [end, alpha] of [[values.length - 1, .25], [index, 1]]) {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let i = 0; i <= end; i++) ctx.lineTo(...at(i));
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(...at(index), 3, 0, 7);
      ctx.fill();
    });
  }

  function update() {
    if (!track) return;
    const step = steps[current];
    const index = Math.min(track.right.length - 1, Math.floor(clip.currentTime * track.fps));
    readout.querySelector('dl').innerHTML = step.rows(track.right[index], index).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    const canvas = readout.querySelector('canvas');
    if (canvas) plot(canvas, step.plot, index);
  }
  function loop() {
    if (!visible) return;
    update();
    requestAnimationFrame(loop);
  }

  function select(i) {
    current = i;
    const step = steps[i];
    document.querySelectorAll('.step').forEach((el, k) => {
      el.classList.toggle('on', k === i);
      el.setAttribute('aria-selected', k === i);
    });
    readout.innerHTML = `<p>${step.text}</p><dl></dl>${step.plot ? '<canvas aria-hidden="true"></canvas>' : ''}`;
    $('#clip-label').textContent = step.label;
    if (clip.getAttribute('src') !== step.src) {
      clip.src = step.src;
      if (visible && !still) clip.play().catch(() => {});
    }
    update();
  }

  function selectKind(name) {
    document.querySelectorAll('#kinds .tab').forEach(el => {
      el.classList.toggle('on', el.textContent === name);
      el.setAttribute('aria-selected', el.textContent === name);
    });
    const kind = kinds[name];
    $('#flow').innerHTML = kind.pictures.map(([file, label, url]) => `
      <figure><img src="assets/figures/${file}.jpg" alt="${label} hardware and pipeline, from the project's paper"><figcaption><a href="${url}" target="_blank" rel="noopener">${label} ↗</a></figcaption></figure>`).join('') + `
      <div><h4>It records</h4><p>${kind.records}</p></div>
      <div><h4>That becomes robot motion</h4><p>${kind.motion}</p></div>
      <div><h4>The model trains on</h4>${kind.sample.map(s => `<code>${s}</code>`).join('')}</div>`;
  }

  $('#steps').innerHTML = steps.map((s, i) => `<button class="step" role="tab"><small>${i + 1} / ${steps.length}</small>${s.name}</button>`).join('');
  $('#steps').onclick = e => {
    const button = e.target.closest('.step');
    if (button) select([...button.parentNode.children].indexOf(button));
  };
  $('#kinds').innerHTML = Object.keys(kinds).map(name => `<button class="tab" role="tab">${name}</button>`).join('');
  $('#kinds').onclick = e => e.target.closest('.tab') && selectKind(e.target.textContent);
  selectKind(Object.keys(kinds)[0]);
  if (still) clip.controls = true;

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return clip.pause();
    if (!clip.src) {
      select(0);
      fetch('assets/how.json').then(r => r.json()).then(data => { track = data; update(); });
    }
    if (!still) clip.play().catch(() => {});
    requestAnimationFrame(loop);
  }, { rootMargin: '100px' }).observe($('.lab'));
})();
