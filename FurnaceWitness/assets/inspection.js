(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function progress(element) {
    const box=element.getBoundingClientRect();
    return Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));
  }
  const scenes=new Map();
  const onscreen=new Set();
  let scrollFrame=0;
  function drawScenes(){
    scrollFrame=0;
    for(const el of onscreen)scenes.get(el)(reduced.matches?.5:progress(el));
  }
  function scheduleScenes(){if(!scrollFrame)scrollFrame=requestAnimationFrame(drawScenes);}
  const sceneObserver=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)onscreen.add(target);else onscreen.delete(target);
    }
    scheduleScenes();
  });
  function watch(el,renderScene){scenes.set(el,renderScene);sceneObserver.observe(el);}
  for(const selector of ['.commercial','.closing-scene','[data-parallax]']){
    document.querySelectorAll(selector).forEach(section=>watch(section,p=>section.style.setProperty('--pass',p.toFixed(4))));
  }
  addEventListener('scroll',scheduleScenes,{passive:true});
  addEventListener('resize',scheduleScenes);
  reduced.addEventListener('change',scheduleScenes);
  function rackView(canvas) {
    const context = canvas.getContext('2d');
    const angle = document.querySelector('#model-angle');
    const split = document.querySelector('#model-split');
    const geometry = [];
    const steel = [153,167,191], slate = [92,107,134], nickel = [205,197,189];
    const tau = Math.PI * 2;
    function face(vertices, material, lift = 0) {
      const [a,b,c] = vertices;
      const u = b.map((n,i) => n-a[i]), v = c.map((n,i) => n-a[i]);
      const normal = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length = Math.hypot(...normal) || 1;
      const light = .67 + .36 * Math.abs((-.35*normal[0]+.77*normal[1]+.54*normal[2])/length);
      geometry.push({vertices, lift, fill:'rgb('+material.map(n=>Math.round(n*light)).join(',')+')'});
    }
    function box(x,y,z,w,h,d,material,lift=0) {
      const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d];
      const top=[a,b,c,e].map(([i,j,k])=>[i,j+h,k]);
      face(top,material,lift);
      [a,b,c,e].forEach((point,i,points) => {
        const j=(i+1)%4;
        face([point,points[j],top[j],top[i]],material,lift);
      });
    }
    function gear(x,z,y,radius,material,lift) {
      const n=48, height=5.5;
      const ring=(i,r,h)=>[x+r*Math.cos(tau*i/n),y+h,z+r*Math.sin(tau*i/n)];
      for(let i=0;i<n;i++) {
        const r=k=>radius*([0,3].includes(k%4)?.88:1);
        const a=ring(i,r(i),0), b=ring(i+1,r(i+1),0);
        const at=ring(i,r(i),height), bt=ring(i+1,r(i+1),height);
        face([a,b,bt,at],material,lift);
        const innerA=ring(i,6,height),innerB=ring(i+1,6,height);
        const rimA=ring(i,r(i)-1,height+.55),rimB=ring(i+1,r(i+1)-1,height+.55);
        face([at,bt,rimB,rimA],nickel,lift);
        face([rimA,rimB,innerB,innerA],material,lift);
        face([innerA,innerB,ring(i+1,6,0),ring(i,6,0)],slate,lift);
      }
    }
    // Separate the fixture, lower courses and upper courses along the vertical axis.
    for(let x=-112;x<=112;x+=16) box(x,0,-43,5,5,86,slate);
    for(const z of [-46,41]) {
      for(let x=-114;x<114;x+=19) box(x,0,z,19,8,5,steel);
    }
    for(const x of [-115,-2,110]) {
      box(x,0,-46,5,7,92,steel);
      for(const z of [-46,40]) box(x,0,z,5,32,6,steel);
    }
    for(const x of [-83,-29,29,83]) {
      for(const z of [-20,20]) {
        gear(x,z,8,18,nickel,.34);
        gear(x,z,16,18,steel,1);
      }
    }
    box(-98,23,16,29,2.5,9,[231,173,147],1);
    let yaw=-27, spread=0, visible=false, angleOffset=0, frame=0;
    let transition=null, width=0, height=0;
    function render() {
      if(!context || !width || !height) return;
      const ctx=context;
      const theta=yaw*Math.PI/180, cs=Math.cos(theta), sn=Math.sin(theta);
      const scale=Math.min(width/306,height/165);
      const project=([x,y,z],lift=0)=>{
        const depth=-x*sn+z*cs;
        const level=y+lift*spread;
        return [width*.5+(x*cs+z*sn)*scale,height*.62+(depth*.47-level*.883)*scale,depth*.883+level*.47];
      };
      ctx.clearRect(0,0,width,height);
      ctx.save();
      ctx.translate(width*.5,height*.66);ctx.scale(scale,scale*.3);
      const shadow=ctx.createRadialGradient(0,0,5,0,0,128);
      shadow.addColorStop(0,'#080f28bc');shadow.addColorStop(1,'#0a102700');
      ctx.fillStyle=shadow;ctx.fillRect(-140,-140,280,280);ctx.restore();
      const polygons=geometry.map(shape=>{
        const points=shape.vertices.map(p=>project(p,shape.lift));
        return {points,fill:shape.fill,depth:points.reduce((d,p)=>d+p[2],0)/points.length};
      }).sort((a,b)=>a.depth-b.depth);
      for(const {points,fill} of polygons) {
        ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
        for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
        ctx.closePath();ctx.fillStyle=fill;ctx.fill();
        // Matching seams keep adjacent machining facets continuous on high-DPI displays.
        ctx.strokeStyle=fill;ctx.lineWidth=.45;ctx.stroke();
      }
      for(const [x,name] of [[-83,'A / 618'],[83,'B / HOLD']]){
        const [px,py]=project([x,25,20],1);
        const lx=Math.max(42,Math.min(width-42,px+(x<0?-18:18)));
        const ly=Math.max(23,py-Math.max(32,height*.14));
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(lx,ly+8);ctx.lineTo(lx,ly+3);
        ctx.strokeStyle='#f1d4c3';ctx.lineWidth=1;ctx.stroke();
        ctx.fillStyle='#efdcd1';ctx.beginPath();ctx.arc(px,py,2.4,0,tau);ctx.fill();
        ctx.font='11px Mono, monospace';ctx.textAlign='center';ctx.fillText(name,lx,ly);
      }
    }
    function resize(){
      width=canvas.clientWidth;height=canvas.clientHeight;
      const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      if(context)context.setTransform(dpr,0,0,dpr,0,0);render();
    }
    function settle(){
      cancelAnimationFrame(frame);
      if(transition){spread=transition.toSpread;transition=null;}
      render();
    }
    function animate(toSpread,duration){
      cancelAnimationFrame(frame);
      transition={toSpread};
      if(reduced.matches || !visible){settle();return;}
      const fromSpread=spread,start=performance.now();
      function step(now){
        const t=Math.min(1,(now-start)/duration),ease=1-(1-t)**3;
        spread=fromSpread+(toSpread-fromSpread)*ease;
        if(t===1){settle();return;}render();frame=requestAnimationFrame(step);
      }
      frame=requestAnimationFrame(step);
    }
    new ResizeObserver(resize).observe(canvas);
    const scrollAngle=()=>-55+110*progress(canvas);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)settle();}).observe(canvas);
    watch(canvas,()=>{
      if(reduced.matches || drag)return;
      const value=Math.round(Math.max(-55,Math.min(55,scrollAngle()+angleOffset)));
      if(value===yaw)return;
      yaw=value;angle.value=String(value);angle.setAttribute('aria-valuetext',value+' degrees');render();
    });
    angle.addEventListener('input',()=>{
      settle();yaw=Number(angle.value);angleOffset=yaw-scrollAngle();angle.setAttribute('aria-valuetext',yaw+' degrees');render();
    });
    let drag=null;
    canvas.addEventListener('pointerdown',event=>{
      if(event.button!==0 || !event.isPrimary)return;
      settle();drag={x:event.clientX,yaw};canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove',event=>{
      if(!drag || !event.isPrimary)return;
      yaw=Math.round(Math.max(-55,Math.min(55,drag.yaw+(event.clientX-drag.x)*.3)));
      angleOffset=yaw-scrollAngle();angle.value=String(yaw);angle.setAttribute('aria-valuetext',yaw+' degrees');render();
    });
    canvas.addEventListener('lostpointercapture',()=>{drag=null;});
    split.addEventListener('click',()=>{
      const open=split.getAttribute('aria-pressed')!=='true';
      split.setAttribute('aria-pressed',String(open));animate(open?32:0,640);
    });
    reduced.addEventListener('change',()=>{if(reduced.matches)settle();});
  }
  function coverageView(wiring) {
    const readout=document.querySelector('.channel-readout');
    wiring.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
      wiring.dataset.channel=button.dataset.ch;
      wiring.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      document.querySelector('#sample-values').textContent=button.dataset.ch==='1'?'600 → 612 °C':'602 → 615 °C';
      readout.textContent='CH-0'+button.dataset.ch+' v1 · Bay A · Witness 618';
    }));
    new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){wiring.closest('.coverage-console').classList.add('inspected');observer.disconnect();}
    },{threshold:.32}).observe(wiring);
  }
  function releaseView(folio) {
    const docs=[...folio.querySelectorAll('[data-document]')];
    const pages=[...folio.querySelectorAll('.folio-page')];
    docs.forEach((button,index)=>button.addEventListener('click',()=>{
      docs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
      pages.forEach((page,i)=>{page.hidden=i!==index;});
    }));
    new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){folio.classList.add('feeding');observer.disconnect();}
    },{threshold:.23}).observe(folio);

  }
  function materialView(study) {
    const film=study.querySelector('video');
    const controls=study.querySelector('.study-controls');
    const toggle=controls.querySelector('button');
    const position=controls.querySelector('input');
    let requested=false, ready=false, entered=false, mode='scroll', lastY=null, seekTarget=0;
    const lastTime=()=>Math.max(0,film.duration-1/30);
    function syncControls(){
      if(!ready)return;
      const percent=Math.round(100*Math.min(1,film.currentTime/lastTime()));
      if(document.activeElement!==position || mode!=='manual')position.value=String(percent);
      position.setAttribute('aria-valuetext',percent+' percent separated');
      toggle.firstElementChild.textContent=film.paused?'▶':'Ⅱ';
      toggle.lastElementChild.textContent=film.paused?(percent>=99?'Replay motion':'Play motion'):'Pause motion';
      study.style.setProperty('--light-x',(46+percent*.32)+'%');
    }
    function seek(){
      if(!ready || film.seeking || mode==='playing' || reduced.matches)return;
      if(Math.abs(film.currentTime-seekTarget)>1/55)film.currentTime=seekTarget;
    }
    function hold(){
      mode='manual';film.pause();seekTarget=film.currentTime;syncControls();
    }
    function play(){
      if(!ready || reduced.matches)return;
      mode='playing';
      if(film.currentTime>=lastTime()-.04)film.currentTime=0;
      film.play().catch(()=>{if(mode==='playing')hold();});
    }
    async function loadStudy(){
      requested=true;
      try{
        const response=await fetch('/assets/witness-study.mp4');
        if(!response.ok)return;
        film.preload='auto';film.src=URL.createObjectURL(await response.blob());
      }catch{ /* The rendered poster stays available offline. */ }
    }
    function showStudy(p){
      if(reduced.matches || document.hidden)return;
      if(!requested)loadStudy();
      if(!ready)return;
      const moved=lastY!==null && Math.abs(scrollY-lastY)>1;
      lastY=scrollY;
      if(moved){mode='scroll';film.pause();}
      if(mode==='scroll'){
        seekTarget=Math.max(0,Math.min(1,(p-.18)/.64))*lastTime();
        seek();
      }
    }
    watch(study,showStudy);
    const entrance=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting && mode==='playing')hold();
      if(entry.intersectionRatio>.32 && ready && !entered && !reduced.matches && !document.hidden){
        entered=true;lastY=scrollY;play();
      }
    },{threshold:[0,.33]});
    entrance.observe(study);
    film.addEventListener('loadeddata',()=>{
      ready=true;controls.hidden=false;film.setAttribute('data-moving','');
      // Re-evaluate visibility when loading finishes after an in-page jump.
      entrance.unobserve(study);entrance.observe(study);syncControls();scheduleScenes();
    },{once:true});
    film.addEventListener('seeked',()=>{seek();syncControls();});
    for(const event of ['timeupdate','pause','play'])film.addEventListener(event,syncControls);
    film.addEventListener('ended',hold);
    toggle.addEventListener('click',()=>{entered=true;if(film.paused)play();else hold();});
    position.addEventListener('input',()=>{
      entered=true;mode='manual';film.pause();seekTarget=lastTime()*Number(position.value)/100;seek();
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden && mode==='playing')hold();});
    reduced.addEventListener('change',()=>{if(reduced.matches){entered=true;hold();}else scheduleScenes();});
  }
  function animatePilotSample(figure) {
    const number = figure.querySelector('b');
    const cells = [...figure.querySelectorAll('.samplegrid i')];
    let frame = 0, shown = -1, started = false;
    function display(count) {
      if(count===shown)return;
      number.textContent=String(count);
      cells.forEach((cell,i)=>cell.classList.toggle('traversed',i<count));
      shown=count;
    }
    function finish(){cancelAnimationFrame(frame);frame=0;display(cells.length);}
    function play(){
      started=true;
      if(reduced.matches){finish();return;}
      cancelAnimationFrame(frame);
      const start=performance.now();
      display(0);
      function step(now){
        const t=Math.min(1,(now-start)/1800);
        display(Math.round(cells.length*(1-(1-t)**1.45)));
        frame=t<1?requestAnimationFrame(step):0;
      }
      frame=requestAnimationFrame(step);
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>=.55 && !started)play();
      else if(!entry.isIntersecting && frame)finish();
    },{threshold:[0,.55]});
    display(cells.length);observer.observe(figure);
    figure.querySelector('.recount').addEventListener('click',play);
    reduced.addEventListener('change',()=>{if(reduced.matches)finish();});
  }
  document.querySelectorAll('#load-model').forEach(rackView);
  document.querySelectorAll('.channel-wiring').forEach(coverageView);
  document.querySelectorAll('.folio').forEach(releaseView);
  document.querySelectorAll('.witness-study').forEach(materialView);
  document.querySelectorAll('.sample-visual').forEach(animatePilotSample);
})();
