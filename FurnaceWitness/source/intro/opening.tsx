import React, {useEffect, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './opening.css';

function Opening() {
  const film=useRef<HTMLVideoElement>(null);
  const stage=useRef<HTMLElement>(null);
  const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
  function enterHero(){
    const hero=document.getElementById('hero');
    if(!hero)return;
    film.current?.pause();
    hero.focus({preventScroll:true});
    window.scrollTo({top:scrollY+hero.getBoundingClientRect().top,behavior:pref.matches?'instant':'smooth'});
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
      onTimeUpdate={({currentTarget:v})=>{if(v.duration){stage.current?.style.setProperty('--played',String(v.currentTime/v.duration));v.style.opacity=String(.48+.52*Math.min(1,Math.max(0,(v.duration-v.currentTime)/.85))) }}}
      onEnded={()=>{if(!pref.matches&&!document.hidden&&Math.abs(stage.current?.getBoundingClientRect().top??Infinity)<45)enterHero()}}/>
    <div className="film-endbar"><span className="door-progress" aria-hidden="true"><i/></span>
    <a href="#hero" onClick={e=>{e.preventDefault();enterHero()}}>Skip intro <span aria-hidden="true">↓</span></a></div>
  </section>;
}
const root=document.getElementById('door-opening');
if(root)createRoot(root).render(<Opening/>);
