(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const instrument of document.querySelectorAll('[data-switch]')){
    const choices=[...instrument.querySelectorAll('button[aria-controls]')];
    choices.forEach(button=>button.addEventListener('click',()=>{
      choices.forEach(choice=>{
        const selected=choice===button;
        choice.setAttribute('aria-pressed',String(selected));
        document.getElementById(choice.getAttribute('aria-controls')).hidden=!selected;
      });
    }));
  }

  const index=document.querySelector('#archive-index');
  if(index){
    const first=[600,605,611,612,612], second=[602,608,614,614,615];
    const probe=document.querySelector('#archive-probe'), dots=probe.querySelectorAll('circle');
    function sample(){
      const i=Number(index.value);
      const time='09:'+String(i*5).padStart(2,'0')+' UTC';
      document.querySelector('#archive-one').textContent=first[i]+' °C';
      document.querySelector('#archive-two').textContent=second[i]+' °C';
      index.nextElementSibling.textContent=time;
      index.setAttribute('aria-valuetext',time+', channel one '+first[i]+' and channel two '+second[i]+' degrees Celsius');
      probe.setAttribute('transform','translate('+100*i+' 0)');
      dots.forEach((dot,n)=>dot.setAttribute('cy',125-((n===0?first[i]:second[i])-600)*6.375));
    }
    index.addEventListener('input',sample);sample();
  }

  const rows=[...document.querySelectorAll('[data-record-step]')];
  if(rows.length){
    // Keep the prototype visible while the source, reviewer task and result pass beside it.
    const screen=document.querySelector('.screen-mount');
    const caption=screen.querySelector('[data-screen-caption]');
    let frame=0, previous=null;
    function update(){
      frame=0;
      const aim=innerHeight*.55;
      const active=rows.reduce((best,row)=>{
        const distance=el=>Math.abs(el.getBoundingClientRect().top+el.offsetHeight/2-aim);
        return distance(row)<distance(best)?row:best;
      });
      if(previous===active)return;
      previous=active;
      const i=rows.indexOf(active);
      rows.forEach(row=>row.classList.toggle('current',row===active));
      caption.textContent=active.querySelector('h3').textContent+' · '+active.querySelector('small').textContent;
      screen.style.setProperty('--read-progress',String((i+1)/rows.length));
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update);}
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){addEventListener('scroll',queue,{passive:true});queue();}
      else removeEventListener('scroll',queue);
    });
    observer.observe(document.querySelector('.record-walk'));
    addEventListener('resize',queue);update();
  }

  const accessFilm=document.querySelector('.access-film');
  if(accessFilm){
    let remaining=4000, began=0, timer=0, inView=false;
    function stop(){
      clearTimeout(timer);
      if(began)remaining=Math.max(0,remaining-(performance.now()-began));
      began=0;accessFilm.pause();
    }
    function run(){
      if(!inView || reduced.matches || document.hidden || remaining<=0){stop();return;}
      if(began)return;
      if(!accessFilm.src)accessFilm.src='/assets/after-the-run'+(innerWidth<740?'-small':'')+'.mp4';
      began=performance.now();
      accessFilm.play().catch(stop);
      timer=setTimeout(stop,remaining);
    }
    new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;run();}).observe(accessFilm);
    document.addEventListener('visibilitychange',run);
    reduced.addEventListener('change',run);
  }

  const entrances=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('arrived');entrances.unobserve(entry.target);
    }
  },{threshold:.12});
  document.querySelectorAll('.studio-art,.entries article,.screen-mount,.account-card,.pilot-console,.form-section form').forEach(el=>entrances.observe(el));
})();
