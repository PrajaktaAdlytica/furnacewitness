(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const clamp = n => Math.max(0, Math.min(1, n));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const film = one('[data-film]');
  const story = one('.source-story');
  const frame = one('.story-frame');
  const chapters = all('[data-chapter]');
  const tabs = all('[data-step]');
  const plates = all('[data-panel]');
  const playFilm = one('.film-control');
  const wave = one('.hotwave');
  const filmCursor = one('.film-cursor');
  const filmTime = one('.film-reading time');
  const pilot = one('.pilot-block');
  const slider = one('#trace-time'), tracePlay = one('#trace-play');
  const probe = one('#scope-probe line'), traceReveal = one('#trace-reveal');
  const dots = [one('.ch1-dot'),one('.ch2-dot')];
  const readouts = [one('#read-1'),one('#read-2')];
  const timeValue = one('#time-value');
  const readings = [[600,605,611,612,612],[602,608,614,614,615]];
  let active = 0, elapsed = 0, traceAuto = !reduced.matches, filmOn = !reduced.matches;
  let filmVisible = false, scopeVisible = false, manualAt = null;
  let clock = 0, previous = 0, filmFallback = 0;
  const hero = one('.hero');
  const introControl = one('.intro-control');
  const entry = one('.resonance');
  let entering = document.documentElement.classList.contains('watching') &&
    typeof playResonance === 'function' && !scrollY;
  let hallReady = !entering;
  const introDuration = 5250;
  let introTime = reduced.matches ? introDuration : 0;
  function paintOpening() {
    const ease = (start,end) => {
      const x = clamp((introTime-start)/(end-start));
      return x*x*(3-2*x);
    };
    hero.style.setProperty('--text-in',ease(1050,1830));
    hero.style.setProperty('--plate-in',ease(2340,3140));
    hero.style.setProperty('--rack-build',ease(2750,4130));
    hero.style.setProperty('--rack-a',ease(3680,4350));
    hero.style.setProperty('--rack-b',ease(4240,introDuration));
    introControl.textContent = introTime>=introDuration?'Replay animation':'Skip animation';
  }
  introControl.onclick = () => {
    if(introTime<introDuration)introTime=introDuration;
    else {
      introTime=0;filmOn=true;filmFallback=0;
      if(film.readyState>0)film.currentTime=0;
      if(reduced.matches)film.style.display='block';
    }
    paintOpening();filmPlayback();
  };
  hero.querySelector('article').addEventListener('focusin',()=>{
    introTime=introDuration;paintOpening();
  });
  paintOpening();
  function timeLabel(seconds, exact) {
    const mins = String(Math.floor(seconds / 60)).padStart(2,'0');
    const secs = String(Math.floor(seconds % 60)).padStart(2,'0');
    return '09:'+mins+(exact?':'+secs:'')+' UTC';
  }
  function displayTrace() {
    const t = clamp(elapsed / 1200), x = 42 + 366*t;
    const segment = Math.min(3, Math.floor(t*4)), k = t*4-segment;
    readings.forEach((series,i) => {
      const value = series[segment]*(1-k)+series[segment+1]*k;
      dots[i].setAttribute('cx',x); dots[i].setAttribute('cy',146-(value-600)*7.375);
      readouts[i].textContent=value.toFixed(1)+' °C';
    });
    traceReveal.setAttribute('width',366*t);
    probe.setAttribute('x1',x);probe.setAttribute('x2',x);
    slider.value=String(Math.round(elapsed));
    const label=timeLabel(elapsed,true);
    timeValue.textContent=label;
    slider.setAttribute('aria-valuetext',label+', interpolated channel readings');
    tracePlay.textContent=traceAuto?'Pause':t>=1?'Replay':'Play';
  }
  function tick(now) {
    clock=0;
    const dt=previous?Math.min(120,now-previous):0;
    previous=now;
    const filmMoving=hallReady && filmVisible && filmOn && !document.hidden;
    const scopeMoving=active===2 && scopeVisible && traceAuto && !document.hidden;
    if(filmMoving) {
      filmFallback=(filmFallback+dt/1000)%9;
      const t=film.readyState>=2 && !film.paused ? film.currentTime/(film.duration||9) : filmFallback/9;
      if(!entering && introTime<introDuration) {introTime=Math.min(introDuration,introTime+dt);paintOpening();}
      wave.style.strokeDashoffset=1-t;
      filmCursor.setAttribute('transform','translate('+320*t+' 0)');
      filmTime.textContent=timeLabel(1200*t,false);
    }
    if(scopeMoving){
      elapsed=Math.min(1200,elapsed+dt*.10);
      if(elapsed>=1200)traceAuto=false;
      displayTrace();
    }
    if(filmMoving || scopeMoving)clock=requestAnimationFrame(tick);
    else previous=0;
  }
  function wake(){if(!clock){previous=0;clock=requestAnimationFrame(tick);}}
  function filmPlayback(){
    if(hallReady && filmOn && filmVisible && !document.hidden){
      if(!film.getAttribute('src')){
        const small=innerWidth<740?'-small':'';
        film.src='/assets/after-the-run'+small+(film.canPlayType('video/mp4')?'.mp4':'.webm');
      }
      film.play().catch(()=>{ /* Poster and animated source overlay remain available. */ });
    } else film.pause();
    playFilm.textContent=filmOn?'Ⅱ':'▶';
    playFilm.setAttribute('aria-label',filmOn?'Pause hero motion':'Play hero motion');
    wake();
  }
  playFilm.addEventListener('click',()=>{
    filmOn=!filmOn;
    if(filmOn && reduced.matches)film.style.display='block';
    filmPlayback();
  });
  tracePlay.onclick=()=>{
    traceAuto=!traceAuto;
    if(traceAuto && elapsed>=1200)elapsed=0;
    displayTrace();wake();
  };
  slider.oninput=()=>{elapsed=Number(slider.value);traceAuto=false;displayTrace();};
  function select(index) {
    if(index!==active){
      active=index;
      tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
      plates.forEach((panel,i)=>{panel.hidden=i!==active;panel.classList.toggle('enter',i===active);});
    }
    chapters.forEach((chapter,i)=>chapter.classList.toggle('active',i===active));
    wake();
  }
  const isCompact=()=>innerWidth<=800;
  tabs.forEach((b,i)=>b.onclick=()=>{
    if(!reduced.matches && innerHeight>620){
      const r=chapters[i].getBoundingClientRect();
      const targetY=isCompact()?Math.min(innerHeight*.85,frame.offsetHeight+innerHeight*.24):innerHeight*.57;
      scrollTo({top:scrollY+r.top+r.height*.54-targetY,behavior:'instant'});
    }
    manualAt=scrollY;select(i);story.style.setProperty('--progress',String((i+1)/4));
  });
  const origin = one('.tag-origin');
  const arrival = one('.tag-arrival');
  const transit = one('.tag-transit');
  const thread = one('.tag-thread');
  const ink = one('.tag-ink');
  const carrier = one('.tag-carrier .coupon-art');
  function drawHandoff() {
    const start = origin.getBoundingClientRect();
    const end = arrival.getBoundingClientRect();
    const x0 = start.left + start.width / 2, y0 = start.top + start.height / 2;
    const x1 = end.left + end.width / 2, y1 = end.top + end.height / 2;
    const span = y1 - y0;
    const p = clamp((innerHeight * .79 - y0) / Math.max(1, span + innerHeight * .27));
    if (p > 0 && hero.getBoundingClientRect().top < -24 && introTime < introDuration) {
      introTime = introDuration;
      paintOpening();
    }
    const moving = !reduced.matches && p > 0 && p < 1 && hero.getBoundingClientRect().top < -1 && introTime >= introDuration;
    transit.toggleAttribute('hidden', !moving);
    origin.style.opacity = moving ? '0' : '';
    arrival.style.opacity = moving ? '0' : '';
    if (!moving) return;
    const curve = 'M' + x0 + ' ' + y0 + ' C' + x0 + ' ' + (y0 + span / 3) +
      ' ' + x1 + ' ' + (y1 - span / 3) + ' ' + x1 + ' ' + y1;
    thread.setAttribute('d', curve);
    ink.setAttribute('d', curve);
    const point = thread.getPointAtLength(thread.getTotalLength() * p);
    ink.style.strokeDashoffset = 1 - p;
    const w = start.width + (end.width - start.width) * p;
    const h = start.height + (end.height - start.height) * p;
    carrier.setAttribute('x', point.x - w / 2);
    carrier.setAttribute('y', point.y - h / 2);
    carrier.setAttribute('width', w);
    carrier.setAttribute('height', h);
  }
  all('a[href="#original-tag"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== '#original-tag') history.pushState(null, '', '#original-tag');
      select(0);
      tabs[0].focus({preventScroll:true});
      tabs[0].scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    });
  });
  origin.closest('a').addEventListener('focus', () => {
    introTime = introDuration;
    paintOpening();
  });
  document.fonts.ready.then(queueScroll);
  let pending=false;
  function scrollUpdate(){
    pending=false;
    one('#primary-nav')?.classList.toggle('past-hero',hero.getBoundingClientRect().top < -48);
    drawHandoff();
    const sr=story.getBoundingClientRect(), pageProgress=clamp((innerHeight*.55-sr.top)/sr.height);
    if(sr.top<innerHeight && sr.bottom>0 && !reduced.matches){
      if(manualAt===null || Math.abs(scrollY-manualAt)>20){
        story.style.setProperty('--progress',pageProgress.toFixed(4));
        const aim=isCompact()?Math.min(innerHeight*.85,frame.offsetHeight+innerHeight*.24):innerHeight*.57;
        let nearest=0, distance=Infinity;
        chapters.forEach((el,i)=>{
          const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height*.54-aim);
          if(d<distance){distance=d;nearest=i;}
        });
        select(nearest);
      }
    }
    const pr=pilot.getBoundingClientRect();
    if(pr.top<innerHeight && pr.bottom>0){
      const p=reduced.matches?1:clamp((innerHeight-pr.top)/(innerHeight*.65+pr.height*.35));
      pilot.style.setProperty('--drift',p);

    }
  }
  function queueScroll(){if(!pending){pending=true;requestAnimationFrame(scrollUpdate);}}
  const visibleObserver=new IntersectionObserver(items=>{
    for(const item of items){
      if(item.target===hero)filmVisible=item.isIntersecting && item.intersectionRect.height > Math.min(200, innerHeight*.23);
      if(item.target===frame)scopeVisible=item.isIntersecting;
    }
    filmPlayback();wake();
  }, {threshold:[0,.1,.2,.3,.5,.8,1]});
  visibleObserver.observe(hero);visibleObserver.observe(frame);
  addEventListener('scroll',queueScroll,{passive:true});addEventListener('resize',queueScroll);
  document.addEventListener('visibilitychange',filmPlayback);
  reduced.addEventListener('change',()=>{
    filmOn=!reduced.matches;traceAuto=!reduced.matches;film.style.display='';
    if(reduced.matches){introTime=introDuration;paintOpening();}
    filmPlayback();displayTrace();queueScroll();
  });
  if (entering) {
    playResonance(entry, () => {
      hallReady = true;
      filmPlayback();
    }, animate => {
      hallReady = true;
      entering = false;
      introTime = animate ? 880 : introDuration;
      paintOpening();
      filmPlayback();
    });
  } else {
    document.documentElement.classList.remove('watching');
    entry.remove();
  }
  displayTrace();select(0);scrollUpdate();filmPlayback();
})();
