import evaluation from '../python/grade.py?raw';
import { pythonRuntimeUrl } from './python-editor.js';

const fixtures = {
  mm: [
    { A: [[2, -1, 4], [0, 3, 7]], B: [[-2, 4], [0, 7], [3, -1]], i: 0, j: 1, k: 2 },
    { A: [[2, -1, 4], [0, 3, 7]], B: [[-2, 4], [0, 7], [3, -1]], i: 1, j: 0, k: 2 },
    { A: [[-2, 1, 4], [8, 3, 7]], B: [[-2, 4], [5, 7], [3, -1]], i: 1, j: 1, k: 0 },
  ],
  dense: [
    { x: [2, 5], dz: [3, -2], W: [[1, 6], [7, 3]], i: 1, j: 0 },
    { x: [-1, 3], dz: [-3, 2], W: [[8, 5], [9, 3]], i: 0, j: 1 },
    { x: [2, -.4], dz: [.1, -5], W: [[-.3, 4], [.6, 1]], i: 1, j: 1 },
  ],
  'stable-ce': [
    { value: 1000, m: 1001, total: 1.3678794411714423, z: [1000, 1001], c: 0 },
    { value: -1500, m: -1498, total: 1.1353352832366128, z: [-1498, -1500], c: 1 },
    { value: 5, m: 5, total: 2, z: [5, 5], c: 1 },
  ],
  'adam-step': [
    { b2: .99, v: 0, g: 2, b1: .9, m: .2, t: 1, eta: .1, mh: 2, vh: 4, eps: 1e-6 },
    { b2: .9, v: .4, g: -3, b1: .8, m: .42, t: 4, eta: .02, mh: .8, vh: 9, eps: .05 },
    { b2: .5, v: 2, g: .3, b1: .93, m: -.12, t: 2, eta: .3, mh: -3, vh: 0, eps: .01 },
  ],
};

export function gradePython(challenge, answers) {
  const fields = challenge.fields.map(({ reference }, i) => ({
    answer: answers[i], reference, cases: challenge.cases ?? fixtures[challenge.id],
  }));
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
    function end(callback, value) {
      clearTimeout(timer);
      worker.terminate();
      callback(value);
    }
    function fail() { end(reject, new Error('O verificador Python não conseguiu executar. Tente novamente.')); }
    const timer = setTimeout(fail, 30000);
    worker.addEventListener('error', fail);
    worker.addEventListener('message', ({ data }) => {
      if (data.type === 'error') fail();
      if (data.type === 'done') {
        try {
          end(resolve, JSON.parse(data.results));
        } catch {
          fail();
        }
      }
    });
    worker.postMessage({ code: evaluation, config: { fields }, runtime: pythonRuntimeUrl() });
  });
}
