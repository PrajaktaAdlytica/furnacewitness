import React, {useEffect, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './opening.css';
import {flyThrough} from './doorPassage';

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
      const bridge=document.createElement('canvas');
      bridge.className='door-bridge';
      bridge.setAttribute('aria-hidden','true');
      document.body.append(bridge);
      if(!flyThrough(video,bridge)){
        // Retain the doorway-centered move on devices without a graphics context.
        const still=document.createElement('canvas');
        still.className=bridge.className;
        still.setAttribute('aria-hidden','true');
        still.width=video.videoWidth;still.height=video.videoHeight;
        still.style.objectFit=getComputedStyle(video).objectFit;
        const ctx=still.getContext('2d');
        bridge.replaceWith(still);
        if(ctx){
          ctx.drawImage(video,0,0);
          const movement=still.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.6)',opacity:1,offset:.5},{transform:'scale(3)',opacity:0}],{duration:1500,easing:'ease-in-out',fill:'forwards'});
          movement.finished.then(()=>still.remove(),()=>still.remove());
        }else still.remove();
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
