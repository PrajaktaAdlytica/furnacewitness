// The same camera curve drives the filmed grains and the opening onto the live hall.
function playResonance(stage, prepareHall, onArrival) {
  const root = document.documentElement;
  const video = stage.querySelector('video');
  const emblem = stage.querySelector('.resonance-emblem');
  const blades = [...emblem.children];
  const skip = stage.querySelector('button');
  const progress = skip.querySelector('.elapsed');
  const hall = document.querySelector('.hero-film');
  const backdrop = hall.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  const listen = (target, name, handler) => target.addEventListener(name, handler, { signal });
  const portrait = innerHeight > innerWidth;
  const src = portrait ? '/assets/resonance-portrait' : '/assets/resonance';
  let unit, travelX, travelY, crop, pan, frame, timeout, lastTime = -1;

  function ease(from, to, t) {
    const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return x * x * (3 - 2 * x);
  }

  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    unit = portrait ? Math.max(w, h * 720 / 1520) : Math.max(h, w * 9 / 16);
    // The mouth sits right of centre in the source. Match its centre through the
    // opening, including the horizontal crop of the phone background.
    const sourceWidth = Math.max(w, hall.clientHeight * 16 / 9);
    crop = innerWidth <= 700 ? .72 : .5;
    const overflow = Math.max(0, sourceWidth - w);
    const offset = .803 * sourceWidth - overflow * crop - w / 2;
    pan = overflow > 0 ? Math.min(1 - crop, offset / overflow) : 0;
    travelX = offset - pan * overflow;
    travelY = Math.min(h * .2, hall.clientHeight * .555 - h / 2);
    emblem.style.width = unit * .123 + 'px';
    lastTime = -1;
  }

  function finish(animate = false) {
    if (signal.aborted) return;
    events.abort();
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    video.pause();
    const focused = document.activeElement === skip;
    root.classList.remove('watching');
    if (animate) root.classList.add('arriving');
    hall.style.removeProperty('transform');
    backdrop.style.removeProperty('object-position');
    stage.remove();
    video.removeAttribute('src');
    video.load();
    onArrival(animate);
    if (focused) document.querySelector('#primary-nav .brand').focus({ preventScroll: true });
  }

  function frameAt(t) {
    if (t >= 7.97) return finish(true);
    progress.style.strokeDashoffset = 1 - t / 8;
    if (t < 4.1) return;
    if (prepareHall) {
      prepareHall();
      prepareHall = null;
    }
    const advance = Math.max(0, (t - 5.55) / 2.45);
    const zoom = Math.exp(3.25 * advance * advance);
    const reveal = ease(4.12, 4.96, t);
    const dissolve = ease(5.75, 6.37, t);
    emblem.style.opacity = 1 - dissolve;
    emblem.style.transform = 'translate(-50%, -50%) scale(' + zoom * (.86 + .14 * reveal) + ')';
    blades.forEach((blade, index) => {
      const p = ease(4.2 + .17 * index, 4.87 + .17 * index, t);
      blade.style.opacity = p;
      blade.style.transform = 'translateY(' + (1 - p) * 16 + 'px)';
    });
    if (t < 5.75) return;

    const open = ease(5.85, 6.72, t);
    const radius = .448 * unit * zoom * open;
    const clear = Math.max(0, radius * .117);
    const edge = Math.max(1, radius * .245);
    video.style.maskImage = 'radial-gradient(circle at center, transparent ' + clear +
      'px, black ' + edge + 'px)';
    // As the rim rushes past, the distant hall travels more slowly in depth.
    const approach = ease(6.26, 7.35, t);
    const remaining = 1 - approach;
    const scale = .77 + .23 * ease(6.12, 7.22, t);
    const position = crop + pan * (1 - ease(6.35, 7.98, t));
    backdrop.style.objectPosition = (position * 100) + '% center';
    hall.style.transform = 'translate3d(' + (-travelX * remaining * scale) + 'px,' +
      (-travelY * remaining * scale) + 'px,0) scale(' + scale + ')';
    stage.style.opacity = 1 - ease(7.44, 7.95, t);
  }

  function watch() {
    if (signal.aborted || document.hidden) return;
    if (video.currentTime !== lastTime) {
      lastTime = video.currentTime;
      frameAt(lastTime);
    }
    if (!signal.aborted) frame = requestAnimationFrame(watch);
  }

  function watchdog() {
    clearTimeout(timeout);
    if (!document.hidden) timeout = setTimeout(() => finish(), 3200);
  }

  function resume() {
    watchdog();
    video.play().catch(() => {
      if (!document.hidden && video.paused) finish();
    });
    cancelAnimationFrame(frame);
    watch();
  }

  listen(skip, 'click', () => finish());
  listen(window, 'keydown', e => {
    if (e.key === 'Escape') finish();
  });
  listen(document, 'focusin', e => {
    if (!stage.contains(e.target)) finish();
  });
  listen(window, 'scroll', () => { if (scrollY > 3) finish(); });
  listen(window, 'pagehide', () => finish());
  listen(window, 'resize', measure);
  listen(motion, 'change', () => finish());
  listen(video, 'timeupdate', watchdog);
  listen(video, 'error', () => finish());
  listen(video, 'ended', () => finish(true));
  listen(document, 'visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      video.pause();
    } else resume();
  });
  video.muted = true;
  video.src = src + '.mp4';
  measure();
  if (!document.hidden) resume();
}
