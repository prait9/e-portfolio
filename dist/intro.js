(() => {
  const intro = document.querySelector('.site-intro');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!intro || reducedMotion.matches || window.location.hash) return;

  const root = document.documentElement;
  const canvas = intro.querySelector('canvas');
  const skip = intro.querySelector('button');
  const context = canvas.getContext('2d');
  // Holds the finished chart so the split only has to move two images.
  const still = document.createElement('canvas');
  const stillContext = still.getContext('2d');
  if (!context || !stillContext) return;

  try {
    const visitKey = 'portfolio-intro-seen';
    if (window.sessionStorage.getItem(visitKey)) return;
    window.sessionStorage.setItem(visitKey, 'true');
  } catch {
    // Section links still bypass the intro when browser storage is unavailable.
  }

  // Timeline: the rally, a short hang at the top, the drop, then the chart splits open.
  const climbEnd = 1400;
  const dropStart = climbEnd + 40;
  const dropEnd = dropStart + 230;
  const splitStart = dropEnd;
  const splitEnd = splitStart + 600;
  // A few clear frames at the end, so no sliver of the chart lingers while the page takes over.
  const duration = splitEnd + 40;
  // The drop candle keeps falling and has left the screen this long after the split starts.
  const dropExit = 300;
  // The most one frame may move the clock on. After a stall the motion carries on instead of jumping ahead.
  const longestStep = 50;
  const green = '#27bf9d';
  const red = '#f24e62';
  const priceBase = 184;
  const priceStep = 0.125;
  const openingCursor = 39.45;
  const prices = [
    -9, -5, -7, -1, 2, -2, 1, 5, 2, 0, 3, 6, 4, 9, 8, 2,
    7, 11, 8, 5, 9, 12, 8, 6, 10, 15, 11, 9, 14, 17, 15, 10,
    8, 12, 11, 19, 23, 18, 20, 27, 36, 34, 30, 44, 51, 47, 48, 41,
    45, 54, 66, 62, 64, 60, 58, 68, 79, 74, 75, 85, 82, 78, 88, 98,
  ];
  // Area under the price path up to each whole candle, for the camera's moving average.
  const priceArea = [0];
  prices.forEach((close, index) => {
    priceArea.push(priceArea[index] + ((prices[index - 1] ?? 4) + close) / 2);
  });
  const concealed = [...document.querySelectorAll('.site-header, main')]
    .filter((element) => !element.inert);
  let width;
  let height;
  let spacing;
  let bodyWidth;
  let midline;
  let priceScale;
  let dropFloor;
  let backdrop;
  let dropColor;
  let frame;
  let deadline;
  let lastFrame;
  let clock = 0;
  let stale = true;
  let opening = false;
  let finished = false;

  function progress(elapsed, start, end) {
    return Math.max(0, Math.min(1, (elapsed - start) / (end - start)));
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(6000000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    context.setTransform(density, 0, 0, density, 0, 0);

    spacing = Math.max(14, Math.min(width / 22, height * 0.075, 67));
    bodyWidth = spacing * 0.73;
    midline = width / 2;
    priceScale = height * 0.0125;
    // Low enough that the drop candle's glow is off screen too.
    dropFloor = height * 1.25;
    stale = true;

    backdrop = context.createRadialGradient(midline, height * 0.43, 0,
      midline, height * 0.43, Math.hypot(width, height) * 0.59);
    backdrop.addColorStop(0, '#152739');
    backdrop.addColorStop(0.48, '#0d1928');
    backdrop.addColorStop(1, '#050911');

    dropColor = context.createLinearGradient(0, 0, 0, height);
    dropColor.addColorStop(0, '#ff7079');
    dropColor.addColorStop(0.45, '#ef3b53');
    dropColor.addColorStop(1, '#c91e44');
  }

  function drawCandle(x, open, close, high, low, color) {
    context.fillStyle = color;
    const wickWidth = Math.max(1, bodyWidth * 0.08);
    context.fillRect(x - wickWidth / 2, high, wickWidth, low - high);
    context.fillRect(x - bodyWidth / 2, Math.min(open, close),
      bodyWidth, Math.max(2, Math.abs(close - open)));
  }

  function priceAt(cursor) {
    const index = Math.floor(cursor);
    const open = prices[index - 1] ?? 4;
    const close = prices[index] ?? open;
    return open + (close - open) * (cursor - index);
  }

  function priceAreaAt(cursor) {
    const index = Math.floor(cursor);
    const part = cursor - index;
    const open = prices[index - 1] ?? 4;
    const close = prices[index] ?? open;
    return priceArea[index] + open * part + (close - open) * part ** 2 / 2;
  }

  // Speed ramps up, cruises, then ramps down, so the rally never starts or stops dead.
  function climbAt(elapsed) {
    const time = Math.max(0, Math.min(1, elapsed / climbEnd));
    const rampUp = 0.1;
    const rampDown = 0.3;
    const cruise = 1 / (1 - (rampUp + rampDown) / 2);
    if (time < rampUp) return cruise * time ** 2 / (2 * rampUp);
    if (time > 1 - rampDown) return 1 - cruise * (1 - time) ** 2 / (2 * rampDown);
    return cruise * (time - rampUp / 2);
  }

  function cameraAt(elapsed) {
    const climb = climbAt(elapsed);
    const cursor = openingCursor + (prices.length - openingCursor) * climb;
    const followX = midline + width * 0.09 * (1 - climb);
    // Following an average of the last few candles lets the camera glide past each one.
    const followPrice = (priceAreaAt(cursor - 1.5) - priceAreaAt(cursor - 5.5)) / 4;
    return {
      cursor,
      x: followX - cursor * spacing,
      y: height * (0.63 - climb * 0.21) + followPrice * priceScale,
    };
  }

  function drawGrid(cameraX, priceY, yToPrice) {
    context.fillStyle = backdrop;
    context.fillRect(0, 0, width, height);
    const axisWidth = width < 500 ? 53 : 73;
    const axisX = width - axisWidth;
    const priceInterval = 10;

    context.strokeStyle = '#24384c';
    context.lineWidth = 1;
    context.beginPath();
    const gridSize = spacing * 4;
    // Offset by two candles so no grid line runs through the drop candle like a wick.
    for (let x = (cameraX + spacing * 2) % gridSize; x < axisX; x += gridSize) {
      if (x < 0) continue;
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    context.moveTo(axisX, 0);
    context.lineTo(axisX, height);

    context.fillStyle = '#8297ae';
    context.font = (width < 500 ? 10 : 12) + 'px ui-monospace, monospace';
    context.textBaseline = 'middle';
    const topPrice = Math.floor(yToPrice(0) / priceInterval) * priceInterval;
    for (let price = topPrice; price >= yToPrice(height); price -= priceInterval) {
      const y = priceY(price);
      context.moveTo(0, y);
      context.lineTo(axisX, y);
      if (y > 12 && y < height - 12) context.fillText((priceBase + price * priceStep).toFixed(2), axisX + 7, y);
    }
    context.stroke();
    return axisX;
  }

  function drawQuote(axisX, y, price, color) {
    if (y < 12 || y > height - 12) return;

    context.save();
    context.strokeStyle = color;
    context.globalAlpha = 0.52;
    context.setLineDash([2, 4]);
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(axisX, y);
    context.stroke();
    context.restore();

    context.fillStyle = color;
    context.fillRect(axisX, y - 10, width - axisX, 20);
    context.fillStyle = '#0a1120';
    context.fillText((priceBase + price * priceStep).toFixed(2), axisX + 7, y);
  }

  function drawCandles({ cursor, x: cameraX, y: cameraY }, opacity) {
    const firstVisible = Math.max(0, Math.floor(-cameraX / spacing) - 1);
    const lastVisible = Math.min(prices.length - 1, Math.floor(cursor));
    const priceY = (price) => cameraY - price * priceScale;
    let activeColor = green;

    for (let index = firstVisible; index <= lastVisible; index += 1) {
      const x = cameraX + index * spacing;
      const open = prices[index - 1] ?? 4;
      const build = Math.min(1, cursor - index);
      if (build <= 0) break;

      const close = open + (prices[index] - open) * build;
      const high = Math.max(open, close) + (0.8 + (index * 7) % 11 * 0.34) * build;
      const low = Math.min(open, close) - (0.6 + (index * 3 + 5) % 11 * 0.38) * build;
      activeColor = close >= open ? green : red;
      context.globalAlpha = opacity * Math.min(1, build * 5);
      drawCandle(x, priceY(open), priceY(close), priceY(high), priceY(low), activeColor);
    }
    context.globalAlpha = 1;
    return activeColor;
  }

  // The grid and the rally candles, without the drop candle.
  function drawMarket(elapsed) {
    const fall = progress(elapsed, dropStart, dropEnd);
    const camera = cameraAt(elapsed);
    const priceY = (price) => camera.y - price * priceScale;
    const yToPrice = (y) => (camera.y - y) / priceScale;
    const axisX = drawGrid(camera.x, priceY, yToPrice);

    if (elapsed < climbEnd) {
      drawCandles(cameraAt(elapsed - 18), 0.08);
      drawCandles(cameraAt(elapsed - 12), 0.13);
      drawCandles(cameraAt(elapsed - 6), 0.18);
    }
    const activeColor = drawCandles(camera, 1 - fall * 0.4);
    return { fall, axisX, priceY, yToPrice, activeColor, price: priceAt(camera.cursor) };
  }

  function dropClose(open, elapsed) {
    return open + (dropFloor - open) * progress(elapsed, dropStart, dropEnd) ** 2;
  }

  function drawDropBlur(open, close, elapsed) {
    const travel = close - dropClose(open, elapsed - 36);
    if (travel < 1) return;

    const trail = Math.min(height * 0.23, travel * 1.5);
    const top = close - trail;
    const bottom = close + trail * 0.16;
    const glow = context.createLinearGradient(0, top, 0, bottom);
    glow.addColorStop(0, 'rgba(242, 40, 77, 0)');
    glow.addColorStop(0.55, 'rgba(242, 40, 77, 0.22)');
    glow.addColorStop(0.82, 'rgba(255, 88, 104, 0.46)');
    glow.addColorStop(1, 'rgba(242, 40, 77, 0)');

    const topWidth = bodyWidth * 0.35;
    const flareWidth = bodyWidth * 0.85;
    const flareY = close - trail * 0.15;
    context.fillStyle = glow;
    context.beginPath();
    context.moveTo(midline - topWidth, top);
    context.lineTo(midline + topWidth, top);
    context.lineTo(midline + flareWidth, flareY);
    context.lineTo(midline, bottom);
    context.lineTo(midline - flareWidth, flareY);
    context.closePath();
    context.fill();
  }

  // The drop candle only ever moves down: it opens at its high and has no wicks.
  function drawDropCandle(top, bottom) {
    context.save();
    context.shadowColor = '#e4264a';
    context.shadowBlur = Math.min(28, bodyWidth * 0.7);
    context.fillStyle = dropColor;
    context.fillRect(midline - bodyWidth / 2, top, bodyWidth, Math.max(2, bottom - top));
    context.restore();
  }

  function drawChart(elapsed) {
    const { fall, axisX, priceY, yToPrice, activeColor, price } = drawMarket(elapsed);
    if (fall === 0) {
      drawQuote(axisX, priceY(price), price, activeColor);
      return;
    }

    const open = priceY(price);
    const close = dropClose(open, elapsed);
    drawQuote(axisX, close, yToPrice(close), red);
    drawDropBlur(open, close, elapsed);
    drawDropCandle(open, close);
  }

  function captureChart() {
    drawMarket(dropEnd);
    still.width = canvas.width;
    still.height = canvas.height;
    stillContext.drawImage(canvas, 0, 0);
    stale = false;
  }

  // The browser can stall the first time it meets a drawing effect. One frame of the drop and one of the
  // split are drawn before the clock starts, so that work is over when the motion begins. The opening
  // frame then covers them.
  function prime() {
    captureChart();
    drawChart(dropStart + 150);
    drawHalves(0.5, height * 0.9);
    // Copying a pixel out makes the browser carry those draws out even though they are about to be covered.
    document.createElement('canvas').getContext('2d')?.drawImage(canvas, 0, 0, 1, 1, 0, 0, 1, 1);
    render(0);
  }

  // Each half starts from rest, tips outward about the hinge, then falls away faster and faster.
  function placeHalf(side, split, hinge) {
    const slide = progress(split, 0.28, 1) ** 2.4;
    const turn = side * Math.min(0.2, width / (3 * height)) * split ** 1.6;
    // Far enough that the tilted half and its shadow are off screen when the split ends.
    const reach = midline + height * 0.02 + 34;
    context.translate(midline + side * reach * slide, hinge + height * 0.3 * slide);
    context.rotate(turn);
    context.translate(-midline, -hinge);
  }

  function drawHalves(split, hinge) {
    const shade = Math.max(10, Math.min(30, width * 0.016));
    // Tipping swings the top and outer edges of each half inward a little; a margin of backdrop keeps them covered.
    const bleed = height * 0.05;
    // A narrow crack is dark inside; the shadow lightens as the halves move apart.
    const depth = 0.85 - 0.55 * progress(split, 0.1, 0.5);
    // Both shadows go down first so neither half is darkened by the other.
    for (const side of [-1, 1]) {
      context.save();
      placeHalf(side, split, hinge);
      const shadow = context.createLinearGradient(midline, 0, midline - side * shade, 0);
      shadow.addColorStop(0, 'rgba(2, 6, 12, ' + depth + ')');
      shadow.addColorStop(1, 'rgba(2, 6, 12, 0)');
      context.fillStyle = shadow;
      context.fillRect(side === -1 ? midline : midline - shade, -bleed, shade, height + bleed);
      context.restore();
    }
    for (const side of [-1, 1]) {
      context.save();
      placeHalf(side, split, hinge);
      context.beginPath();
      context.rect(side === -1 ? -bleed : midline, -bleed, midline + bleed, height + bleed);
      context.clip();
      context.fillStyle = backdrop;
      context.fillRect(-bleed, -bleed, width + bleed * 2, height + bleed);
      context.drawImage(still, 0, 0, width, height);
      context.restore();
    }
  }

  function render(elapsed) {
    if (elapsed < splitStart) {
      drawChart(elapsed);
      return;
    }

    if (!opening) {
      opening = true;
      // Nothing is left to skip once the chart starts to open.
      intro.classList.add('site-intro-opening');
    }
    if (stale) captureChart();
    context.clearRect(0, 0, width, height);

    // The drop candle falls on through the bottom instead of riding on either half.
    const camera = cameraAt(climbEnd);
    const open = camera.y - priceAt(camera.cursor) * priceScale;
    const top = open + (dropFloor - open) * progress(elapsed, splitStart, splitStart + dropExit) ** 2;
    // The tear follows the candle down: the halves hinge just under its top, easing to rest low on the screen.
    const pivot = height * 0.9;
    const above = Math.max(0, pivot - top);
    drawHalves(progress(elapsed, splitStart, splitEnd), pivot - above ** 2 / (above + height * 0.08));
    if (top < height + 30) drawDropCandle(top, dropFloor);
  }

  function finish() {
    if (finished) return;
    finished = true;
    const focusTarget = document.activeElement === skip
      ? document.querySelector('.site-header .brand')
      : null;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(deadline);
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('resize', resize);
    reducedMotion.removeEventListener?.('change', onMotionChange);
    intro.hidden = true;
    root.classList.remove('site-intro-active');
    concealed.forEach((element) => { element.inert = false; });
    canvas.width = 0;
    canvas.height = 0;
    still.width = 0;
    still.height = 0;
    focusTarget?.focus({ preventScroll: true });
  }

  function onKeydown(event) {
    if (event.key === 'Escape') finish();
  }

  function onMotionChange(event) {
    if (event.matches) finish();
  }

  function animate(now) {
    clock += Math.min(now - (lastFrame ?? now), longestStep);
    lastFrame = now;
    if (clock >= duration) {
      finish();
      return;
    }
    render(clock);
    frame = window.requestAnimationFrame(animate);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  concealed.forEach((element) => { element.inert = true; });
  root.classList.add('site-intro-active');
  intro.hidden = false;

  skip.addEventListener('click', finish, { once: true });
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', resize);
  reducedMotion.addEventListener?.('change', onMotionChange);
  // A hidden tab draws no frames, so a timer ends the intro as well. The spare time allows for stalls.
  deadline = window.setTimeout(finish, duration + 1500);
  frame = window.requestAnimationFrame(animate);
  resize();
  prime();
})();
