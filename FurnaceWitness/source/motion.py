"""Furnace film, chapter navigation and time-aligned illustrative channel data."""
from evidence import STEPS, drawings

def film():
    return '<div class="hero-film" aria-hidden="true"><video muted playsinline loop preload="none" poster="/assets/furnace-hall.webp" data-film></video></div>'

def coupon_art():
    return '<svg class="coupon-art" viewBox="0 0 405 198" aria-hidden="true">' + drawings()[0] + '</svg>'

def transit():
    return '<svg class="tag-transit" aria-hidden="true" hidden><path class="tag-thread"/><path class="tag-ink" pathLength="1"/><g class="tag-carrier">' + coupon_art() + '</g></svg>'

def evidence_plate():
    return '''<aside class="evidence-plate" aria-label="Simulated witness coverage for FW-024. Tag 618 is linked to Bay A. Bay B is on hold."><div class="plate-inner">
    <div class="plate-mast"><span>FW-024 / Rev C</span><span>DEMO · SIMULATED DATA</span></div>
    <h2>Witness coverage</h2>
    <svg class="rack-projection" viewBox="12 12 433 240" fill="none" aria-hidden="true">
    <defs><pattern id="rack-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0v7" stroke="#f5c0ad" stroke-width="2"/></pattern></defs>
    <g class="rack-plane"><path d="M64 133 146 77 400 97 317 153z" fill="#202b51" fill-opacity=".66"/><path d="M64 133 317 153v82L64 215z" fill="#1b254c" fill-opacity=".64"/><path d="m317 153 83-56v83l-83 55z" fill="#18213b" fill-opacity=".5"/></g>
    <g class="rack-edges" stroke="#fae4d2" stroke-width="1.7" stroke-linejoin="round"><path pathLength="1" d="m64 133 82-56 254 20-83 56-253-20v82l253 20v-82m0 82 83-55V97M146 77v81l-82 57m82-57 254 22"/><path pathLength="1" d="m191 143 82-56v82l-82 56zm0 0v82"/></g>
    <g class="rack-a"><circle cx="131" cy="155" r="5" fill="#fff1db"/><path d="m131 155-30-81H25" stroke="#fff1db"/><text x="25" y="62">618 / BAY A</text></g>
    <g class="rack-b"><path d="m194 146 119 9v75l-119-10z" fill="url(#rack-hatch)" opacity=".7"/><path d="m282 166 60-114h90" stroke="#f5c0ad"/><text x="307" y="42">BAY B / HOLD</text></g></svg>
    <div class="film-instrument" aria-label="Simulated trace preview"><div class="film-meta"><small>Bay A / Source trace</small><small>CH-02</small></div>
    <svg viewBox="0 0 320 56" preserveAspectRatio="none" aria-hidden="true"><path class="finegrid" d="M0 14h320M0 36h320M40 2v50m80-50v50m80-50v50m80-50v50"/><path class="ghostwave" d="M0 43 80 28 160 12 240 12 320 9"/><path class="hotwave" pathLength="1" d="M0 43 80 28 160 12 240 12 320 9"/><line class="film-cursor" x1="0" x2="0" y1="1" y2="55"/></svg><div class="film-reading"><span>09:00–09:20 UTC</span><time>09:00 UTC</time></div></div>
    <a class="source-hop" href="#original-tag"><span>Trace this witness <b aria-hidden="true">↓</b></span><span class="tag-origin">''' + coupon_art() + '''</span></a></div></aside>'''

def chart():
    return '''<svg class="trace-scope" viewBox="0 0 440 214" role="img" aria-label="Two simulated temperature channels over 20 minutes, both linked to Bay A."><defs><clipPath id="scope-clip"><rect id="trace-reveal" x="42" y="8" width="366" height="165"/></clipPath></defs>
    <g class="scope-grid"><path d="M42 28h366M42 87h366M42 146h366M42 24v133m91.5-133v133m91.5-133v133m91.5-133v133m91.5-133v133"/></g>
    <g class="scale"><text x="8" y="32">616</text><text x="8" y="92">608</text><text x="8" y="151">600</text><text x="8" y="14">°C</text><text x="42" y="185">09:00</text><text x="225" y="185" text-anchor="middle">09:10</text><text x="408" y="185" text-anchor="end">09:20</text></g>
    <g class="scope-ghost"><path d="M42 146 133.5 109.125 225 64.875 316.5 57.5 408 57.5"/><path d="M42 131.25 133.5 87 225 42.75 316.5 42.75 408 35.375"/></g>
    <g clip-path="url(#scope-clip)"><path class="ch1" d="M42 146 133.5 109.125 225 64.875 316.5 57.5 408 57.5"/><path class="ch2" d="M42 131.25 133.5 87 225 42.75 316.5 42.75 408 35.375"/></g>
    <g id="scope-probe"><line x1="42" x2="42" y1="18" y2="156"/><circle class="ch1-dot" r="4"/><circle class="ch2-dot" r="4"/></g></svg>
    <div class="scope-numbers"><span>CH-01 <b id="read-1">600.0 °C</b></span><span>CH-02 <b id="read-2">602.0 °C</b></span></div>
    <div class="scope-play"><button id="trace-play" type="button">Pause</button><input type="range" id="trace-time" min="0" max="1200" step="1" value="0" aria-label="Review time in the simulated interval"><output id="time-value" for="trace-time">09:00 UTC</output></div>'''

def story():
    steps=STEPS+[('FW-024 · Review','Hold the uncovered bay.','The reviewed coverage record keeps Bay A supported and Bay B on hold. A qualified engineer controls batch release.','Review disposition')]
    art=drawings()
    svg=lambda index: f'<svg class="plate-art" viewBox="0 0 405 198" role="img" aria-label="{steps[index][3]}">{art[index]}</svg>'
    visuals=[svg(0),svg(1),chart(),'''<div class="disposition"><div><em>A</em><span>Witness 618<strong>Evidence linked</strong></span>✓</div><div><em>B</em><span>Missing witness<strong>Position held</strong></span>∥</div></div>''']
    tabs=''.join(f'<button data-step="{i}" id="{tab_id}" type="button" aria-pressed="{str(i==0).lower()}">{n}</button>' for i,(tab_id,n) in enumerate([('original-tag','Tag'),('source-position','Position'),('source-trace','Trace'),('source-decision','Decision')]))
    plates=''.join(f'<div class="story-plate" data-panel="{i}"'+(' hidden' if i else '')+f'><div class="plate-heading"><span>{s[3]}</span><small>{s[0]}</small></div>{v}</div>' for i,(s,v) in enumerate(zip(steps,visuals)))
    chapters=''.join(f'<article data-chapter="{i}"><span class="chapter-rule"></span><small>{i+1:02d} / 04 &nbsp; · &nbsp; {s[0]}</small><h3>{s[1]}</h3><p>{s[2]}</p></article>' for i,s in enumerate(steps))
    return f'''<section class="source-story" id="evidence-story"><div class="story-lines" aria-hidden="true"></div><div class="story-heading"><span class="kicker">Witness Review / Anatomy of a load</span><h2>Follow the evidence.</h2><p>One ambiguous mark. Two source channels. See where the coverage ends.</p><a class="tag-dock" href="#original-tag"><span class="tag-arrival">{coupon_art()}</span><span>TAG-024 / v1<br>Original coupon tag ↘</span></a></div>
    <div class="story-body"><div class="story-frame"><div class="story-top"><small>FW-024</small><small>DEMO · SIMULATED DATA</small></div><div class="story-tabs">{tabs}</div>{plates}<div class="story-meter"><i></i></div><div class="story-foot"><a href="/demo/">Inspect in the workbench ↗</a><a href="#products">Skip story ↓</a></div></div><div class="story-copy">{chapters}</div></div></section>'''
