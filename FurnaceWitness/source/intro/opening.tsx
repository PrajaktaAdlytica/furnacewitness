import React, {useEffect, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './opening.css';

function Opening() {
  const film=useRef<HTMLVideoElement>(null);
  const stage=useRef<HTMLElement>(null);
  const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
  function enterHero(cinematic=false){
    const hero=document.getElementById('hero');
    if(!hero)return;
    const video=film.current;
    video?.pause();
    if(cinematic && !pref.matches && video && video.readyState>=2){
      // Carry the exact outgoing frame across the scroll so the two shots overlap.
      const bridge=document.createElement('canvas');
      bridge.className='door-bridge';
      bridge.setAttribute('aria-hidden','true');
      bridge.width=video.videoWidth;bridge.height=video.videoHeight;
      bridge.style.objectFit=getComputedStyle(video).objectFit;
      bridge.style.objectPosition=getComputedStyle(video).objectPosition;
      const ctx=bridge.getContext('2d');
      if(ctx){
        ctx.drawImage(video,0,0);
        document.body.append(bridge);
        const dissolve=bridge.animate([
          {opacity:1,transform:'scale(1)',offset:0},
          {opacity:.92,transform:'scale(1.025)',offset:.2},
          {opacity:0,transform:'scale(1.085)',offset:1}
        ],{duration:1150,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
        dissolve.finished.then(()=>bridge.remove(),()=>bridge.remove());
      }
    }
    hero.focus({preventScroll:true});
    window.scrollTo({top:scrollY+hero.getBoundingClientRect().top,behavior:pref.matches||cinematic?'instant':'smooth'});
  }
  useEffect(()=>{
    const video=film.current, section=stage.current;
    if(!video||!section)return;
    let visible=false;
    function sync(){
      if(!visible || document.hidden || pref.matches) video!.pause();
      else if(!video!.ended) video!.play().catch(()=>{});
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.6;sync()},{threshold:[0,.6]});
    observer.observe(section);
    document.addEventListener('visibilitychange',sync);
    pref.addEventListener('change',sync);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);pref.removeEventListener('change',sync)};
  },[]);
  return <section className="door-stage" ref={stage} aria-label="Furnace door opening film">
    <video ref={film} muted playsInline preload="auto" src="/assets/intro/furnace-door.mp4"
      onTimeUpdate={({currentTarget:v})=>{if(v.duration){stage.current?.style.setProperty('--played',String(v.currentTime/v.duration)); }}}
      onEnded={()=>{if(!pref.matches&&!document.hidden&&Math.abs(stage.current?.getBoundingClientRect().top??Infinity)<45)enterHero(true)}}/>
    <div className="film-endbar"><span className="door-progress" aria-hidden="true"><i/></span>
    <a href="#hero" onClick={e=>{e.preventDefault();enterHero()}}>Skip intro <span aria-hidden="true">↓</span></a></div>
  </section>;
}
const root=document.getElementById('door-opening');
if(root)createRoot(root).render(<Opening/>);
