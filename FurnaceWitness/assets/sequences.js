(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 901px) and (min-height: 590px) and (pointer: fine)');

  document.querySelectorAll('.horizontal-section').forEach(section => {
    const stage = section.querySelector('.rail-stage');
    const track = section.querySelector('.sequence-track');
    const slides = [...track.children];
    const controls = section.querySelector('.sequence-controls');
    const [previous, next] = controls.children;
    const count = section.querySelector('.rail-count');
    const previews = slides.map(slide => slide.querySelector('.product-preview'));
    const visible = new Set();
    let stops = [], travel = 0, current = -1, pending = false;
    controls.hidden = false;
    section.dataset.ready = '';

    function syncPreviews() {
      previews.forEach((preview, index) => {
        preview?.classList.toggle('playing', index === current && visible.has(preview) && !document.hidden);
      });
    }
    if (previews.some(Boolean)) {
      const visibility = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= .5) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        syncPreviews();
      }, {threshold: [0, .5]});
      previews.filter(Boolean).forEach(preview => visibility.observe(preview));
      document.addEventListener('visibilitychange', syncPreviews);
    }

    function paint() {
      pending = false;
      const end = stops[stops.length - 1];
      if (!end) return;
      if (travel) {
        const fromTop = -section.getBoundingClientRect().top;
        track.scrollLeft = end * Math.max(0, Math.min(1, fromTop / travel));
      }
      const x = track.scrollLeft;
      const index = stops.reduce((best, stop, i) =>
        Math.abs(stop - x) < Math.abs(stops[best] - x) ? i : best, 0);
      section.style.setProperty('--rail-fraction', (1 + (x / end) * (slides.length - 1)) / slides.length);
      if (index !== current) {
        current = index;
        syncPreviews();
        count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      }
      previous.setAttribute('aria-disabled', String(x <= 1));
      next.setAttribute('aria-disabled', String(x >= end - 1));
    }

    function schedule() {
      if (!pending) { pending = true; requestAnimationFrame(paint); }
    }

    function measure() {
      const end = track.scrollWidth - track.clientWidth;
      const first = slides[0].getBoundingClientRect().left;
      stops = slides.map(slide => Math.min(end, slide.getBoundingClientRect().left - first));
      stops[stops.length - 1] = end;
      const pin = (section.id === 'use-cases' || desktop.matches) && !reduced.matches &&
        stage.offsetHeight <= innerHeight + 1 && end > 0;
      section.toggleAttribute('data-pinned', pin);
      travel = pin ? Math.round(Math.min(innerHeight * .85, innerWidth * .65) * (slides.length - 1)) : 0;
      section.style.height = pin ? (stage.offsetHeight + travel) + 'px' : '';
      paint();
    }

    function go(index, immediate = false) {
      const x = stops[Math.max(0, Math.min(index, stops.length - 1))];
      const behavior = reduced.matches || immediate ? 'instant' : 'smooth';
      if (travel) {
        const top = scrollY + section.getBoundingClientRect().top + x / stops[stops.length - 1] * travel;
        scrollTo({top, behavior});
      } else {
        track.scrollTo({left:x, behavior});
      }
    }

    controls.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const forward = button === next;
      const x = track.scrollLeft;
      const index = forward ? stops.findIndex(stop => stop > x + 1) : stops.findLastIndex(stop => stop < x - 1);
      if (index >= 0) go(index);
    });
    track.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const keys = {ArrowLeft:current - 1, ArrowRight:current + 1, Home:0, End:slides.length - 1};
      if (!(event.key in keys)) return;
      event.preventDefault();
      const index = Math.max(0, Math.min(slides.length - 1, keys[event.key]));
      if (event.target !== track) slides[index].querySelector('a').focus({preventScroll:true});
      go(index);
    });
    track.addEventListener('focusin', event => {
      const index = slides.indexOf(event.target.closest('.rail-slide'));
      if (travel && index >= 0) go(index, true);
    });
    track.addEventListener('wheel', event => {
      if (!travel || event.ctrlKey) return;
      const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!dx || (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))) return;
      const end = stops[stops.length - 1];
      if ((dx < 0 && track.scrollLeft <= 1) || (dx > 0 && track.scrollLeft >= end - 1)) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1;
      scrollBy({top:dx * scale * travel / end, behavior:'instant'});
    }, {passive:false});

    let swipe=null;
    track.addEventListener('pointerdown',event=>{
      if(!travel || event.pointerType!=='touch' || !event.isPrimary)return;
      swipe={x:event.clientX,y:event.clientY,top:scrollY,horizontal:false};
    });
    track.addEventListener('pointermove',event=>{
      if(!swipe || !event.isPrimary)return;
      const dx=swipe.x-event.clientX, dy=swipe.y-event.clientY;
      if(!swipe.horizontal && Math.abs(dx)>9 && Math.abs(dx)>Math.abs(dy)){
        swipe.horizontal=true;track.setPointerCapture(event.pointerId);
      }
      if(swipe.horizontal){
        const start=scrollY+section.getBoundingClientRect().top;
        const top=Math.max(start,Math.min(start+travel,swipe.top+dx*travel/stops[stops.length-1]));
        scrollTo({top,behavior:'instant'});
      }
    });
    for(const end of ['pointerup','pointercancel'])track.addEventListener(end,()=>{swipe=null;});
    track.addEventListener('scroll', schedule, {passive:true});
    addEventListener('scroll', () => { if (travel) schedule(); }, {passive:true});
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    addEventListener('resize', measure);
    reduced.addEventListener('change', measure);
    desktop.addEventListener('change', measure);
    document.fonts.ready.then(measure);
    measure();
  });
})();
