import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Flower2 } from 'lucide-react';
import './opening.css';

const destinations = [
  ['Home', '#hero'], ['Witness Review', '/demo/'], ['Products', '#products'],
  ['Platform', '/platform/'], ['Pricing', '/pricing/'], ['Request a pilot', '/pilot/#request'],
  ['Sign in', '/sign-in/']
];
function Opening() {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number>();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 40);
  const [failed, setFailed] = useState(false);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function enterHero() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    video.current?.pause();
    hero.focus({preventScroll:true});
    window.scrollTo({top:window.scrollY + hero.getBoundingClientRect().top, behavior: motion.matches ? 'instant' : 'smooth'});
  }
  function openMenu() {
    if(dialog.current?.open) return;
    dialog.current?.showModal();
    setOpen(true);
  }
  function closeMenu(href?:string) {
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      dialog.current?.close();
      setOpen(false);
      setClosing(false);
      if(href === '#hero') enterHero();
      else if(href) location.assign(href);
      else trigger.current?.focus({preventScroll:true});
    },motion.matches ? 0 : 400);
  }
  useEffect(() => {
    const scroll=()=>setScrolled(window.scrollY>40);
    window.addEventListener('scroll',scroll,{passive:true});
    return ()=>{window.removeEventListener('scroll',scroll);window.clearTimeout(closeTimer.current)};
  },[]);
  useEffect(() => {
    if (!open) return;
    const saved = document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=saved};
  },[open]);
  useEffect(() => {
    const media=video.current, stage=section.current;
    if(!media||!stage) return;
    let visible=false, active=true;
    const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      if(!media) return;
      if(!visible || document.hidden || open || pref.matches) media.pause();
      else if(!media.ended) media.play().catch(error=>{
        if(active && error.name!=='AbortError') setFailed(true);
      });
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>=.55;
      sync();
    },{threshold:[0,.55]});
    observer.observe(stage);
    pref.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return ()=>{active=false;observer.disconnect();pref.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)};
  },[open]);
  function bar(overlay=false) {
    return <div className="door-bar max-w-[1440px] mx-auto h-16 md:h-20 px-6 md:px-10">
      <a className="door-brand" href="/" aria-label="FurnaceWitness home"><img src="/assets/intro/temper-light-ink.svg" alt="FurnaceWitness"/></a>
      <button type="button" className="door-toggle" ref={overlay?undefined:trigger} aria-label={overlay?'Close menu':'Open navigation'} aria-expanded={overlay} aria-controls="door-menu" onClick={()=>overlay?closeMenu():openMenu()}>
        <span className="door-label">{overlay?'Close':'Navigate'}</span><span className="door-bars" aria-hidden="true"><i/><i/></span>
      </button>
      <Flower2 className="door-ornament" aria-hidden="true" strokeWidth={1.4}/>
    </div>;
  }
  return <>
    <header className={'door-nav'+(scrolled?' scrolled':'')}>{bar()}</header>
    <dialog ref={dialog} id="door-menu" aria-label="Site navigation" data-open={open && !closing} onCancel={e=>{e.preventDefault();closeMenu()}}>
      {bar(true)}
      <nav className="door-links" aria-label="Site navigation">
        {destinations.map(([name,href],i)=><a key={href} href={href} style={{'--index':i} as React.CSSProperties}
          onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();closeMenu(href)}}>{name}</a>)}
      </nav>
    </dialog>
    <section ref={section} className="door-stage relative w-full overflow-hidden bg-black" aria-labelledby="door-title">
      <div className="door-screen"><video ref={video} src="/assets/intro/furnace-door.mp4" muted playsInline preload="auto" aria-hidden="true"
        onError={()=>setFailed(true)} onEnded={()=>{if(!document.hidden&&!dialog.current?.open&&!motion.matches && section.current && Math.abs(section.current.getBoundingClientRect().top)<45)enterHero()}}/></div>
      <div className="door-copy text-right px-6 md:px-10 pb-16 md:pb-24">
        <h1 id="door-title" className="font-instrument">The door opens.<br className="hidden sm:block"/> The review begins.</h1>
        <p>Check which furnace load positions have witness evidence.</p>
        <a className="door-cta" href="#hero" onClick={e=>{e.preventDefault();enterHero()}}>Follow the load <span aria-hidden="true">↓</span></a>
        {failed && <small className="door-fallback">The introduction is available below.</small>}
      </div>
    </section>
  </>;
}
const target=document.getElementById('door-opening');
if(target) createRoot(target).render(<Opening/>);
