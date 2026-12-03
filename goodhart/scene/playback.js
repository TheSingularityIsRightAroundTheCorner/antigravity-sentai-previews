// The exporter supplies the edit list before opening the page. A locally served
// preview reads the same list and can be scrubbed with renderMetric(frame).
(async () => {
  const query = new URLSearchParams(location.search);
  const portrait = query.has('portrait');
  const canvas = document.querySelector('#screen');
  canvas.width = portrait ? 360 : 640;
  canvas.height = portrait ? 640 : 360;
  const ctx = canvas.getContext('2d');
  const edit = window.metricEdit || await (await fetch('episode.json')).json();
  let length = 0;
  for (const cue of edit) {
    cue.start = length;
    length += cue.frames;
  }
  const stage = makeMetricStage(portrait);
  window.metricFrameCount = length;
  window.renderMetric = function(frame) {
    const cue = edit.findLast(c => c.start <= frame);
    const progress = (frame - cue.start) / Math.max(1, cue.frames - 1);
    ctx.drawImage(stage.render(cue.beat, progress, frame / 20), 0, 0);
    ctx.save();
    drawMetricCards(ctx, cue.beat, progress, portrait, cue, stage.sprayPoint);
    ctx.restore();
  };
  renderMetric(0);
  if (!query.has('export')) {
    const start = performance.now();
    let lastFrame = 0;
    function step(now) {
      const frame = Math.floor((now - start) / 50) % length;
      if (frame !== lastFrame) renderMetric(frame);
      lastFrame = frame;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
})();
