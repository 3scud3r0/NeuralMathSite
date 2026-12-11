export function bindPlotPointer(plot, readInteraction, writeValues) {
  let pointer;
  let handle;
  function setPoint(event, key) {
    const matrix = plot.querySelector('svg').getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    writeValues(readInteraction().at(key, x, y));
  }

  plot.addEventListener('pointerdown', event => {
    const target = event.target.closest('[data-grab], [data-pick]');
    if (!target || !readInteraction() || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    if ('pick' in target.dataset) {
      setPoint(event, target.dataset.pick);
      return;
    }
    pointer = event.pointerId;
    handle = target.dataset.grab;
    plot.setPointerCapture(pointer);
    plot.classList.add('dragging');
  });

  plot.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) setPoint(event, handle);
  });

  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    plot.classList.remove('dragging');
  }
  plot.addEventListener('pointerup', release);
  plot.addEventListener('pointercancel', release);
  plot.addEventListener('lostpointercapture', release);
}
