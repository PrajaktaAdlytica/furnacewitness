(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu-toggle');
  const links = document.querySelector('#navlinks');
  const products = document.querySelector('.product-menu');
  if (nav && menu && products && links) {
    function closeNav(restoreFocus = false) {
      const mobileOpen = links.classList.contains('open');
      const productOpen = products.open;
      links.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      products.open = false;
      if (restoreFocus && mobileOpen) menu.focus();
      else if (restoreFocus && productOpen) products.querySelector('summary').focus();
    }
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeNav(true);
    });
    document.addEventListener('click', event => {
      if (!nav.contains(event.target)) closeNav();
    });
  }
  const storageKey = 'fw.preview.events.v1';
  const allowedEvents = new Set(['demo_opened','source_panel_opened','demo_decision_recorded','simulated_export_completed','pilot_draft_prepared','guided_demo_draft_prepared','contact_draft_prepared']);
  window.fwEvent = name => {
    if (!allowedEvents.has(name)) return;
    try {
      const totals = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
      totals[name] = (Number(totals[name]) || 0) + 1;
      sessionStorage.setItem(storageKey, JSON.stringify(totals));
    } catch { /* Browsers can disable session storage. */ }
  };
  window.fwDownload = (file, object) => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = file; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero-film');
  if (hero) {
    let pending = false;
    const updateHero = () => {
      pending = false;
      const traveled = -hero.closest('.hero').getBoundingClientRect().top;
      if (motion.matches || traveled < 0 || traveled > hero.offsetHeight + 100) return;
      hero.style.setProperty('--hero-scale', (1.016 + .065 * Math.min(traveled / hero.offsetHeight, 1)).toFixed(3));
    };
    addEventListener('scroll', () => {
      if (!pending && !motion.matches) { pending = true; requestAnimationFrame(updateHero); }
    }, {passive:true});
    updateHero();
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(items => {
      items.forEach(item => {
        if (item.isIntersecting) { item.target.classList.add('in-view'); observer.unobserve(item.target); }
      });
    }, {threshold:.12});
    document.querySelectorAll('.reveal, .sample').forEach((el, index) => {
      el.style.setProperty('--delay', (index % 4) * .045 + 's');
      observer.observe(el);
    });
    document.querySelectorAll('.samplegrid i').forEach((el, i) => el.style.setProperty('--delay', i * .015 + 's'));
  }
  document.querySelectorAll('.product-grid').forEach(grid => {
    const controls = document.createElement('div');
    controls.className = 'rail-controls';
    controls.innerHTML = '<button type="button" aria-label="Previous product">←</button><button type="button" aria-label="Next product">→</button>';
    grid.after(controls);
    const [prev,next] = controls.children;
    const update = () => {
      prev.disabled = grid.scrollLeft <= 1;
      next.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2;
    };
    for (const [button, sign] of [[prev,-1],[next,1]]) {
      button.onclick = () => grid.scrollBy({left: sign * (grid.firstElementChild.offsetWidth + 16), behavior: motion.matches ? 'instant' : 'smooth'});
    }
    grid.addEventListener('scroll', update, {passive:true}); addEventListener('resize',update); update();
  });
  document.querySelectorAll('form[data-intake]').forEach(form => {
    if (form.elements.topic && new URLSearchParams(location.search).get('topic') === 'case-feedback') form.elements.topic.value = 'Case feedback';
    const isPilot = form.dataset.intake === 'pilot';
    const records = [...form.querySelectorAll('input[name="records"]')];
    const validateRecords = () => {
      if (isPilot) records[0].setCustomValidity(records.some(input => input.checked) ? '' : 'Choose a record type, or choose Unknown.');
    };
    form.addEventListener('input', () => {
      validateRecords(); form.querySelector('.form-result').replaceChildren();
    });
    validateRecords();
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const draft = {type:form.dataset.intake,status:'Local draft · no request sent',created:new Date().toISOString(),fields:{}};
      for (const key of new Set(data.keys())) draft.fields[key] = key === 'records' ? data.getAll(key) : data.get(key);
      const result = form.querySelector('.form-result');
      result.textContent = 'Draft ready. Download a copy for your scoping conversation. No request was sent.';
      const download = document.createElement('button');
      download.type = 'button'; download.className = 'text-button'; download.textContent = 'Download request draft ↓';
      download.onclick = () => window.fwDownload('furnacewitness-'+draft.type+'-draft.json',draft);
      result.append(document.createElement('br'),download);
      window.fwEvent(isPilot ? 'pilot_draft_prepared' : form.dataset.intake === 'contact' ? 'contact_draft_prepared' : 'guided_demo_draft_prepared');
    });
  });
})();

if ('IntersectionObserver' in window) {
  const end = document.querySelector('footer');
  const entrance = new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){end.classList.add('footer-seen');entrance.disconnect();}
  });
  entrance.observe(end);
}
