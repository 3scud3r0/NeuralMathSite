import { OrthographicCamera, PlaneGeometry, Vector3 } from 'three';

const { sin, cos, tanh, exp, sqrt, PI } = Math;
const fmt = (n) => n.toFixed(3).replace('.', ',');
const wave = (x, y) => 0.22 * (x * x + y * y) + 0.85 * sin(1.65 * x) * cos(1.4 * y) + 0.85;
const saddle = (x, y) => 0.18 * (x * x - y * y);
const gaussian = (x, y, r) =>
  exp(-(x * x - 2 * r * x * y + y * y) / (2 * (1 - r * r))) / (2 * PI * sqrt(1 - r * r));
const neuron = (x, y, k) => 1 / (1 + exp(-k * (tanh(2 * (x + y + 1)) - tanh(2 * (x + y - 1)) - 1)));
const ridge = (x, y, k) => 0.25 * (x * x + k * y * y);
function descend(f, x, y, rate, steps) {
  const path = [[x, y]],
    h = 0.0001;
  for (let i = 0; i < steps; i++) {
    const dx = (f(x + h, y) - f(x - h, y)) / (2 * h);
    const dy = (f(x, y + h) - f(x, y - h)) / (2 * h);
    x -= rate * dx;
    y -= rate * dy;
    if (Math.max(Math.abs(x), Math.abs(y)) > 3) break;
    path.push([x, y]);
  }
  return path;
}

export const scenes = [
  {
    title: 'Descida do gradiente',
    link: 'calculo',
    tab: 'Descida',
    field: wave,
    scale: 0.79,
    center: 2.2,
    intro:
      'Imagine dois botões que mudam a previsão de uma rede. Cada posição no terreno combina dois ajustes, e a altura mede o erro. Para onde você daria o próximo passo?',
    controls: [
      ['Tamanho do passo', 0.02, 0.85, 0.01, 0.16],
      ['Partida em x', -2.9, 2.9, 0.1, -2.7],
    ],
    path: (f, rate, x) => descend(f, x, -2.55, rate, 30),
    metric: 'Erro',
    unit: 'Passo',
    task: 'Experimente 0,16 e depois 0,85 com a mesma partida. Qual caminho chega a uma região baixa sem oscilar?',
    solution:
      'Na partida padrão, 0,16 permite descer em pequenos passos. Com 0,85 o ponto pode atravessar o vale e voltar. A inclinação só descreve a vizinhança. Um passo longo pode elevar o erro, mesmo na direção correta.',
    math: 'Se o erro cresce 2 unidades por unidade de x, um passo de 0,1 desloca x em −0,2. Partindo de 3, chegamos a 2,8. Repita em y, medindo ambas as inclinações antes de mover. A malha usa diferenças centrais para estimá-las.',
    formula: String.raw`(x,y)_{t+1}=(x,y)_t-\eta\,\nabla L(x_t,y_t)`,
    key: 'O par (x,y) contém os pesos. L é o erro, ∇L reúne suas duas inclinações, η é o tamanho do passo e t conta as atualizações.',
  },
  {
    title: 'Uma sela pode enganar',
    link: 'otimizadores',
    tab: 'Sela',
    field: saddle,
    scale: 0.95,
    center: 0,
    intro:
      'Uma bola parece parada no centro de uma passagem entre montanhas. Um empurrão lateral faz a bola voltar, mas outro a faz cair. Como reconhecer essa armadilha durante o treino?',
    controls: [
      ['Direção do corte (°)', 0, 180, 5, 0],
      ['Distância ao centro', 0.5, 3, 0.1, 2.8],
    ],
    path: (_, a, r) =>
      Array.from({ length: 41 }, (_, i) => [
        (r * cos((a * PI) / 180) * (i - 20)) / 20,
        (r * sin((a * PI) / 180) * (i - 20)) / 20,
      ]),
    metric: 'Altura',
    unit: 'Amostra',
    task: 'Pause na amostra 20. Gire o corte de 0° para 90°. O ponto central é o menor nos dois cortes?',
    solution:
      'A 0° a curva abre para cima. A 90° ela abre para baixo. Portanto o centro tem inclinação zero nas duas direções e pontos menores tão próximos quanto se queira. Isso descarta um mínimo local.',
    math: 'Em (1,0) a altura é 0,18 × (1 − 0) = 0,18. Em (0,1) ela vale 0,18 × (0 − 1) = −0,18. Em (0,0) vale zero. Derive cada quadrado duas vezes e obtenha 0,36 e −0,36.',
    formula: String.raw`L=0{,}18(x^2-y^2),\qquad H=\begin{pmatrix}0{,}36&0\\0&-0{,}36\end{pmatrix}`,
    key: 'H é a Hessiana. A diagonal mede curvatura em x e y. As entradas cruzadas são zero porque os termos são independentes.',
  },
  {
    title: 'Probabilidade em duas dimensões',
    link: 'bayes',
    tab: 'Densidade',
    field: gaussian,
    scale: 13,
    center: 0.108,
    controls: [
      ['Correlação', -0.85, 0.85, 0.05, 0.65],
      ['Corte em y', -2, 2, 0.1, 0.7],
    ],
    intro:
      'Você mede altura e alcance de braços de uma turma. Algumas combinações são bem mais comuns. Onde a nuvem de observações deve se concentrar?',
    path: (_, r, y) => Array.from({ length: 61 }, (_, i) => [i / 10 - 3, y]),
    metric: 'Densidade',
    unit: 'Amostra',
    task: 'Fixe y em 1 e procure o pico do corte com correlações 0,8 e −0,8. Para onde ele se move?',
    solution:
      'No primeiro caso o pico fica em x = 0,8. No segundo fica em −0,8. A altura mede densidade conjunta. Para obter probabilidade de uma região, integre a superfície sobre sua área.',
    math: 'Com y = 1 e correlação 0,8, o numerador do expoente contém x² − 1,6x + 1. Some e subtraia 0,64. Obtemos (x − 0,8)² + 0,36. O quadrado é mínimo em 0,8 e a exponencial negativa é máxima ali.',
    formula: String.raw`p(x,y)=\frac{\exp[-(x^2-2\rho xy+y^2)/(2(1-\rho^2))]}{2\pi\sqrt{1-\rho^2}}`,
    key: 'x e y são medidas centradas e divididas por seus desvios padrão. ρ é a correlação. exp eleva e ao argumento. O denominador normaliza o volume total para 1 sob a hipótese gaussiana.',
  },
  {
    title: 'Uma rede que dobra o plano',
    link: 'camadas',
    tab: 'Rede',
    field: neuron,
    scale: 2.7,
    center: 0.5,
    controls: [
      ['Ganho da saída', 0.5, 8, 0.5, 4],
      ['Corte em y', -2, 2, 0.1, 0],
    ],
    intro:
      'Um sensor deve acender só quando duas medidas se compensam. Acompanhe a luz do centro até as bordas. Uma única reta conseguiria separar essa faixa?',
    path: (_, k, y) => Array.from({ length: 61 }, (_, i) => [i / 10 - 3, y]),
    metric: 'Previsão',
    unit: 'Amostra',
    task: 'Compare as saídas em (−2,0), (0,0) e (2,0). Aumente o ganho. Quantas vezes você cruza a altura de 0,5?',
    solution:
      'As extremidades ficam abaixo de 0,5 e o centro acima. Há duas passagens. Um classificador afim com sigmoide só permite uma transição ao longo dessa linha. O ganho positivo muda a confiança e preserva os cruzamentos.',
    math: 'No centro as unidades ocultas recebem 2 e −2. Suas saídas são aproximadamente 0,964 e −0,964. A diferença menos 1 vale 0,928. Multiplique por 4 e obtenha 3,712. A sigmoide devolve cerca de 0,976.',
    formula: String.raw`h_\pm=\tanh(2(x+y\pm1)),\quad p=\sigma(k(h_+-h_--1))`,
    key: 'h representa cada neurônio oculto. k é o ganho, σ transforma o valor em um número entre 0 e 1, e p é a saída da rede com pesos fixos.',
  },
  {
    title: 'O vale estreito',
    link: 'otimizadores',
    tab: 'Curvatura',
    field: ridge,
    scale: 0.32,
    center: 3.5,
    intro:
      'Um robô precisa alinhar duas peças. Um pequeno erro de um lado custa muito mais que o mesmo erro do outro. Como escolher um passo que funcione para ambos?',
    controls: [
      ['Curvatura relativa', 1, 8, 0.5, 5],
      ['Tamanho do passo', 0.05, 1, 0.05, 0.7],
    ],
    path: (f, k, rate) => descend(f, -2.8, -1.8, rate, 24),
    metric: 'Erro',
    unit: 'Passo',
    task: 'Use curvatura 5. Compare passos 0,4 e 0,8. Em qual deles a segunda coordenada chega a zero de uma vez?',
    solution:
      'Com 0,4, o fator de y vale 1 − 0,4 × 5/2 = 0. Com 0,8 vale −1. O sinal alterna e a magnitude permanece. Acima disso o caminho pode sair do domínio mostrado.',
    math: 'Comece com y = 2 e curvatura relativa 5. A parcela 5y²/4 tem derivada 10y/4, que vale 5. Um passo 0,4 subtrai 2 e leva a zero. Um passo 0,8 subtrai 4 e leva a −2.',
    formula: String.raw`L=\tfrac14(x^2+ky^2),\qquad y_{t+1}=(1-\eta k/2)y_t`,
    key: 'k é a razão entre curvaturas. η é a taxa de aprendizado. Para contrair y, o valor absoluto do fator entre parênteses deve ficar abaixo de 1.',
  },
];

export function sampleScene(scene, a, b) {
  const f = (x, y) => scene.field(x, y, a);
  const path = scene.path(f, a, b).map(([x, y]) => [x, f(x, y), y]);
  return { f, path };
}

export function viewport(icon, compact = false) {
  return `<div class="spatial ${compact ? 'compact' : ''}">
    <div class="sky">
      <canvas tabindex="0" aria-label="Superfície 3D. Arraste ou use as setas para girar."></canvas>
      <div class="sky-title">${icon('cube', 16)} <span class="scene-name">Descida do gradiente</span></div>
      <div class="camera-tools"><button aria-label="Restaurar câmera" title="Restaurar câmera" data-camera>${icon('reset', 16)}</button>
      ${compact ? `<a href="#/espaco" aria-label="Abrir laboratório 3D" title="Abrir laboratório 3D">${icon('expand', 16)}</a>` : ''}</div>
      <div class="sky-caption">${icon('move', 14)} Arraste para girar</div>
    </div>
    <div class="sky-bar"><button data-play aria-label="Reproduzir animação">${icon('play', 16)}</button>
      <span data-step></span><input type="range" min="0" aria-label="Posição na trajetória">
      <span data-value></span></div></div>`;
}

export function spatialPage(icon, index) {
  const s = scenes[index];
  return `<div class="hero"><div class="eyebrow">LABORATÓRIO 3D</div><h1>${s.title}</h1><p>${s.intro}</p></div>
    <div class="scene-tabs">${scenes.map(({ tab }, i) => `<a class="secondary-button" href="#/espaco-${i}" ${i === index ? 'aria-current="page"' : ''}>${tab}</a>`).join('')}</div>
    ${viewport(icon)}
    <div class="spatial-fields">${s.controls
      .map(
        ([title, min, max, step, value]) => `<label>${title}<output></output>
      <input type="range" aria-label="${title}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`,
      )
      .join('')}</div>
    <article class="learning-card field-guide"><h2>Experimente</h2><p>${s.task}</p>
      <details><summary>Conferir a explicação</summary><p>${s.solution}</p></details>
      <h3>Do exemplo à regra</h3><p>${s.math}</p>$$${s.formula}$$<p>${s.key}</p>
      <a class="secondary-button" href="#/${s.link}">Estudar na lição ${icon('arrow')}</a></article>`;
}

// Three.js provides the camera and the 3D mesh. Painting the projected cells
// in depth order keeps the wireframe available without a WebGL context.
function landscape(canvas, scene) {
  const ctx = canvas.getContext('2d');
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const n = 58,
    geometry = new PlaneGeometry(6, 6, n, n);
  const positions = geometry.getAttribute('position');
  const vertices = Array.from(
    { length: positions.count },
    (_, i) => new Vector3(positions.getX(i), 0, positions.getY(i)),
  );
  const cells = [];
  for (let i = 0; i < vertices.length - n - 1; i++)
    if (i % (n + 1) !== n) cells.push([i, i + 1, i + n + 2, i + n + 1]);
  let angle, tilt, w, h, ratio, frame, project, mesh;
  const height = (v) => (v - scene.center) * scene.scale;
  function rotate(a = -0.58, t = 0.49) {
    angle = a;
    tilt = Math.max(0.12, Math.min(1.52, t));
  }
  rotate();
  const palette = [
    [67, 233, 246],
    [26, 150, 255],
    [91, 97, 255],
    [150, 97, 255],
    [238, 161, 255],
  ];
  function color(v, light = 1) {
    const z = Math.min(3.999, Math.max(0, (v + 1.1) * 1.14)),
      i = Math.floor(z);
    const c = palette[i].map((x, j) => Math.round((x + (palette[i + 1][j] - x) * (z - i)) * light));
    return 'rgb(' + c.join(',') + ')';
  }
  function paint(f) {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    camera.position.set(sin(angle) * cos(tilt) * 15, sin(tilt) * 15, cos(angle) * cos(tilt) * 15);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    vertices.forEach((v) => (v.y = height(f(v.x, v.z))));
    const points = vertices.map((v) => v.clone().project(camera));
    const xs = points.map((v) => v.x),
      ys = points.map((v) => v.y);
    const top = Math.max(...ys),
      bottom = Math.min(...ys);
    const scale = Math.min((w - 26) / (Math.max(...xs) - Math.min(...xs)), (h - 54) / (top - bottom));
    const screen = (v) => [w / 2 + v.x * scale, h / 2 + 6 + ((top + bottom) / 2 - v.y) * scale, v.z];
    project = ([x, v, y]) => screen(new Vector3(x, height(v), y).project(camera));
    mesh = points.map(screen);
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const c = layer.getContext('2d');
    c.scale(ratio, ratio);
    const depth = (cell) => mesh[cell[0]][2] + mesh[cell[2]][2];
    cells.sort((a, b) => depth(b) - depth(a));
    for (const cell of cells) {
      const [i, j, k, l] = cell;
      const v = (vertices[i].y + vertices[k].y) / 2;
      c.beginPath();
      c.moveTo(...mesh[i]);
      c.lineTo(...mesh[j]);
      c.lineTo(...mesh[k]);
      c.lineTo(...mesh[l]);
      c.closePath();
      c.fillStyle = color(v, 0.41);
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 1.15;
      c.stroke();
      c.fill();
      c.strokeStyle = color(v, 1.05);
      c.lineWidth = 0.72;
      c.stroke();
    }
    frame = layer;
  }
  function trace(path, index) {
    if (!frame) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(frame, 0, 0, w, h);
    const pts = path.map(project);
    ctx.save();
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffce6e';
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i <= index) ctx.lineTo(x, y);
    });
    ctx.shadowColor = '#34133e';
    ctx.shadowBlur = 4;
    ctx.stroke();
    const circle = (x, y, r, c) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    };
    for (let i = 0; i < index; i++) circle(pts[i][0], pts[i][1], 2.4, '#fff4b5');
    const [x, y] = pts[index];
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#ffb431';
    circle(x, y, 8, '#ffd266');
    circle(x, y, 5, '#fffadd');
    ctx.restore();
  }
  return { rotate, orbit: (x, y) => rotate(angle + x, tilt + y), paint, trace, dispose: () => geometry.dispose() };
}

export function bindSpatial(root, icon, index = 0, compact = false) {
  const s = scenes[index],
    canvas = root.querySelector('canvas');
  const view = landscape(canvas, s);
  const timeline = root.querySelector('.sky-bar input'),
    play = root.querySelector('[data-play]');
  const controls = [...root.querySelectorAll('.spatial-fields input')];
  let model, timer, dragging;
  function draw() {
    const i = timeline.valueAsNumber,
      [x, v, y] = model.path[i];
    view.trace(model.path, i);
    root.querySelector('[data-step]').textContent = s.unit + ' ' + i;
    root.querySelector('[data-value]').textContent = s.metric + ' ' + fmt(v);
    timeline.setAttribute(
      'aria-valuetext',
      i + ' • x ' + fmt(x) + ' • y ' + fmt(y) + ' • ' + s.metric + ' ' + fmt(v),
    );
    if (!compact) root.querySelector('.sky-caption').textContent = 'x ' + fmt(x) + '   ·   y ' + fmt(y);
    if (i === model.path.length - 1) pause();
  }
  function paint() {
    view.paint(model.f);
    draw();
  }
  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.innerHTML = icon('play', 16);
    play.setAttribute('aria-label', 'Reproduzir animação');
  }
  function setup() {
    pause();
    const values = s.controls.map((c, i) => controls[i]?.valueAsNumber ?? c[4]);
    controls.forEach((el, i) => (el.previousElementSibling.value = String(values[i]).replace('.', ',')));
    model = sampleScene(s, ...values);
    timeline.max = model.path.length - 1;
    timeline.value = Math.min(compact ? 18 : Math.floor(model.path.length / 2), model.path.length - 1);
    root.querySelector('.scene-name').textContent = s.title;
    paint();
    const exit = model.path.length < ({ 0: 31, 4: 25 }[index] ?? 0);
    if (exit) root.querySelector('.sky-caption').textContent = 'O próximo passo sai do gráfico';
  }
  controls.forEach((el) => (el.oninput = setup));
  play.onclick = () => {
    if (timer) return pause();
    if (timeline.value === timeline.max) {
      timeline.value = 0;
      draw();
    }
    timer = setInterval(() => {
      timeline.stepUp();
      draw();
    }, 145);
    play.innerHTML = icon('pause', 16);
    play.setAttribute('aria-label', 'Pausar animação');
  };
  timeline.oninput = () => {
    pause();
    draw();
  };
  root.querySelector('[data-camera]').onclick = () => {
    view.rotate();
    paint();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    dragging = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => (dragging = null);
  canvas.onpointermove = (e) => {
    if (!dragging) return;
    view.orbit((dragging[0] - e.clientX) * 0.009, (e.clientY - dragging[1]) * 0.009);
    dragging = [e.clientX, e.clientY];
    paint();
  };
  canvas.onkeydown = (e) => {
    const d = { ArrowUp: [0, 0.12], ArrowDown: [0, -0.12], ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0] }[e.key];
    if (d) {
      e.preventDefault();
      view.orbit(...d);
      paint();
    }
  };
  setup();
  const resize = new ResizeObserver(paint);
  resize.observe(canvas);
  return () => {
    pause();
    resize.disconnect();
    view.dispose();
  };
}
