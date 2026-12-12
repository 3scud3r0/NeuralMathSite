import { train } from './model.js';
import { replication, patchSurvey, align, policyData } from './experiment.js';

self.onmessage = ({ data }) => {
  const send = (payload) => self.postMessage(payload);
  try {
    if (data.job === 'repeat')
      send({ report: replication(data.config, data.variant, (index, step) => send({ index, step })) });
    else if (data.job === 'patch') send({ survey: patchSurvey(data.w) });
    else if (data.job === 'align') send({ aligned: align(policyData(data.w), data.config) });
    else {
      train(data.config, (frame) => send({ frame }));
      send({ done: true });
    }
  } catch (error) {
    send({ error: error.message });
  }
};
