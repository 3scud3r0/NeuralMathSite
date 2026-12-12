import { train, paired } from './network.js';

self.onmessage = ({ data: { samples, params, group, dx } }) => {
  try {
    if (group) {
      const report = paired(samples, params, group, dx, (arm, epoch) => self.postMessage({ arm, epoch }));
      self.postMessage({ report });
    } else {
      train(samples, params, false, (frame) => self.postMessage({ frame }));
      self.postMessage({ done: true });
    }
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
