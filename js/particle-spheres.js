(() => {
  const canvas = document.getElementById("particleSpheres");
  if (!canvas) return;

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const particles = [];
  const paths = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let previousTime = 0;
  let frameId = 0;
  let running = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const modulo = (value, divisor) => ((value % divisor) + divisor) % divisor;

  function particleCount() {
    const areaCount = Math.round((width * height) / 11500);
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const performanceLimit = cores <= 4 || memory <= 4 ? 78 : 150;
    return Math.max(38, Math.min(areaCount, performanceLimit));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = particleCount();
    const pathCount = Math.max(5, Math.min(8, Math.round(height / 145)));
    paths.length = 0;
    particles.length = 0;

    for (let index = 0; index < pathCount; index++) {
      paths.push({
        center: height * (0.13 + (index / Math.max(pathCount - 1, 1)) * 0.74),
        amplitude: random(height * 0.035, height * 0.105),
        waves: random(0.8, 1.8),
        phase: random(0, Math.PI * 2),
        direction: Math.random() < 0.5 ? -1 : 1
      });
    }

    for (let index = 0; index < count; index++) {
      const pathIndex = index % pathCount;
      const path = paths[pathIndex];
      particles.push({
        pathIndex,
        progress: random(-0.08, 1.08),
        speed: random(15, 44) * path.direction,
        size: random(1.1, index % 5 === 0 ? 4.3 : 2.7),
        depth: random(0.42, 1),
        phase: random(0, Math.PI * 2),
        tint: Math.random() < 0.24 ? 205 : 0
      });
    }

    draw();
  }

  function draw() {
    context.fillStyle = "#05070c";
    context.fillRect(0, 0, width, height);

    for (const particle of particles) {
      const path = paths[particle.pathIndex];
      const progress = modulo(particle.progress, 1.16) - 0.08;
      const x = progress * width;
      const wave = Math.sin(progress * Math.PI * 2 * path.waves + path.phase + particle.phase * 0.12);
      const crossWave = Math.sin(progress * Math.PI * 4 + particle.phase) * path.amplitude * 0.16;
      const y = path.center + wave * path.amplitude + crossWave;
      const radius = particle.size * particle.depth;
      const alpha = 0.3 + particle.depth * 0.62;
      const blue = particle.tint ? `rgba(151, 202, 255, ${alpha})` : `rgba(245, 248, 255, ${alpha})`;

      context.beginPath();
      context.fillStyle = particle.tint ? `rgba(106, 174, 255, ${0.12 * particle.depth})` : `rgba(225, 237, 255, ${0.1 * particle.depth})`;
      context.shadowColor = particle.tint ? "rgba(92, 164, 255, .68)" : "rgba(230, 241, 255, .58)";
      context.shadowBlur = radius * (particle.size > 3 ? 5 : 3.2);
      context.arc(x, y, radius * 2.1, 0, Math.PI * 2);
      context.fill();

      const sphere = context.createRadialGradient(
        x - radius * 0.35, y - radius * 0.4, radius * 0.06,
        x, y, radius
      );
      sphere.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha + 0.22)})`);
      sphere.addColorStop(0.35, blue);
      sphere.addColorStop(1, particle.tint ? "rgba(64, 120, 190, .22)" : "rgba(132, 148, 170, .18)");
      context.shadowBlur = 0;
      context.beginPath();
      context.fillStyle = sphere;
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function animate(timestamp) {
    frameId = 0;
    if (!running) return;
    const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.04) : 0;
    previousTime = timestamp;

    for (const particle of particles) {
      particle.progress += (particle.speed * delta) / Math.max(width, 1);
    }
    draw();
    frameId = window.requestAnimationFrame(animate);
  }

  function stop() {
    running = false;
    previousTime = 0;
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function sync() {
    stop();
    if (motionPreference.matches || document.hidden) {
      draw();
      return;
    }
    running = true;
    frameId = window.requestAnimationFrame(animate);
  }

  resize();
  sync();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", sync);
  motionPreference.addEventListener("change", sync);
})();
