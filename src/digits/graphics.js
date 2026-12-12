import { OrthographicCamera, Vector3 } from 'three';
import { classes, vector } from './models.js';

export const colors = [
  '#7ee8ff',
  '#ffa7bc',
  '#f9cb69',
  '#8cedbb',
  '#adadff',
  '#fc9973',
  '#f295eb',
  '#23d6dc',
  '#c0dc75',
  '#cdadff',
];
export const decimal = (x, d = 3) =>
  Number(x.toFixed(d)).toLocaleString('pt-BR', { maximumFractionDigits: d });
export const percent = (x) => decimal(x * 100, 1) + '%';
export const tile = (pixels, diverging = false, selection = -1) => {
  const max = diverging ? Math.max(0.00001, ...pixels.map(Math.abs)) : 1;
  return `<svg viewBox="0 0 128 128" class="scan-tile" aria-hidden="true">${pixels
    .map((x, i) => {
      const value = Math.max(0, Math.min(1, diverging ? Math.abs(x) / max : x));
      const fill = diverging ? (x < 0 ? '#ffa383' : '#65fada') : '#abf7f0';
      return `<rect data-cell="${i}" x="${(i % 8) * 16 + 1}" y="${Math.floor(i / 8) * 16 + 1}" width="14" height="14" rx="2" fill="${fill}" fill-opacity="${0.065 + 0.935 * value}" ${selection === i ? 'stroke="#fff" stroke-width="2"' : ''}/>`;
    })
    .join('')}</svg>`;
};

export function scoresChart({ scores, prediction }) {
  return `<div class="digit-scores" aria-label="Distribuição por classe">${classes
    .map(
      (c) => `<div class="${prediction === c ? 'most' : ''}" title="${c} · ${percent(scores[c])}">
    <small>${scores[c] >= 0.01 ? Math.round(100 * scores[c]) : ''}</small>
    <i style="--bar:${100 * scores[c]}%"></i><b>${c}</b></div>`,
    )
    .join('')}</div>`;
}

export function confusion(stats) {
  return `<div class="digit-matrix">
      <b>Real ↓</b>${classes.map((c) => `<strong>${c}</strong>`).join('')}
      ${stats.matrix.map((row, r) => `<strong>${r}</strong>` + row.map((n, c) => `<button ${n ? '' : 'disabled'} title="Real ${r} · previsto ${c} · ${n} exemplos" aria-label="Real ${r}, previsto ${c}, ${n} exemplos" data-pair="${r},${c}" class="${r === c ? 'diagonal' : ''}" style="--density:${n ? 0.2 + 0.8 * Math.sqrt(n / 30) : 0}">${n || '·'}</button>`).join('')).join('')}
    </div>`;
}

export function historyChart(history, step) {
  const max = Math.max(...history.map((r) => r.loss), 1e-6);
  const x = (i) => 15 + (320 * i) / Math.max(1, history.length - 1);
  const line = (f, c) =>
    `<polyline points="${history.map((r, i) => x(i) + ',' + (91 - 80 * f(r))).join(' ')}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-width="2.4"/>`;
  return `<svg viewBox="0 0 350 102" class="train-curves" role="img" aria-label="Histórico da perda de treino e da acurácia de validação">
    ${vector(5, (i) => `<path stroke="#364660" d="M15 ${11 + 20 * i}h320"/>`).join('')}
    ${line((r) => r.loss / max, '#ffb387')}${line((r) => r.accuracy, '#7ef6db')}
    <path stroke="#fff" stroke-dasharray="3 3" d="M${x(step)} 5v93"/>
    </svg><div class="curve-legend"><span>Perda · 0 a ${decimal(max, 2)}</span><span>Acerto · 0 a 100%</span></div>`;
}

// Projeção ortográfica com ordenação por profundidade. A seleção usa os mesmos pontos de tela.
export function cloud(canvas, coords, labels, select) {
  const ctx = canvas.getContext('2d');
  const camera = new OrthographicCamera(-4, 4, 3, -3, 0.1, 40);
  let yaw = -0.55,
    pitch = 0.33,
    category = -1,
    selected = null,
    drag;
  let visible = [];
  const vectors = coords.map((row) => new Vector3(...row.slice(0, 3)));
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    const radius = Math.max(2.9, (selected?.length() ?? 0) * 1.12);
    camera.top = radius * Math.max(1, h / w);
    camera.right = radius * Math.max(1, w / h);
    camera.bottom = -camera.top;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.position.set(
      10 * Math.sin(yaw) * Math.cos(pitch),
      10 * Math.sin(pitch),
      10 * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    function screen(vec) {
      const { x, y, z } = vec.clone().project(camera);
      return [((x + 1) * w) / 2, ((1 - y) * h) / 2, z];
    }
    const line = (a, b, color) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(...screen(a).slice(0, 2));
      ctx.lineTo(...screen(b).slice(0, 2));
      ctx.stroke();
    };
    for (let i = -4; i <= 4; i++) {
      line(new Vector3(-2, -1.7, i / 2), new Vector3(2, -1.7, i / 2), '#9dbdf627');
      line(new Vector3(i / 2, -1.7, -2), new Vector3(i / 2, -1.7, 2), '#9dbdf627');
    }
    ctx.font = '11px system-ui';
    for (let j = 0; j < 3; j++) {
      const axis = new Vector3().setComponent(j, 2.17);
      line(axis.clone().negate(), axis, '#c7d3ff55');
      ctx.fillStyle = '#dee8fb';
      ctx.fillText('CP' + (j + 1), ...screen(axis).slice(0, 2));
    }
    visible = vectors.map((v, i) => [...screen(v), i]).sort((a, b) => b[2] - a[2]);
    for (const [x, y, z, i] of visible) {
      const active = category < 0 || category === labels[i];
      ctx.globalAlpha = active ? 0.85 : 0.055;
      ctx.fillStyle = colors[labels[i]];
      ctx.beginPath();
      ctx.arc(x, y, (category < 0 ? 2.45 : 3.3) - z, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (selected) {
      const [x, y] = screen(selected);
      ctx.save();
      ctx.strokeStyle = '#0d1a34';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'white';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      ctx.restore();
    }
  }
  function rotate(dx, dy) {
    yaw += dx * 0.012;
    pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * 0.012));
    draw();
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, travel: 0 };
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.travel += Math.hypot(dx, dy);
    rotate(dx, dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  canvas.onpointerup = (e) => {
    if (drag && drag.travel < 5) {
      const rect = canvas.getBoundingClientRect();
      let best = 15,
        index = -1;
      for (const [x, y, , i] of visible) {
        if (category >= 0 && labels[i] !== category) continue;
        const d = Math.hypot(x - e.clientX + rect.left, y - e.clientY + rect.top);
        if (d < best) {
          index = i;
          best = d;
        }
      }
      if (index >= 0) select(index);
    }
    drag = undefined;
  };
  canvas.onpointercancel = () => (drag = undefined);
  canvas.onkeydown = (e) => {
    const delta = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
    if (delta) {
      e.preventDefault();
      rotate(...delta);
    }
  };
  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  return {
    filter(c) {
      category = c;
      draw();
    },
    select(z) {
      selected = new Vector3(...z.slice(0, 3));
      draw();
    },
    dispose() {
      resize.disconnect();
    },
  };
}
