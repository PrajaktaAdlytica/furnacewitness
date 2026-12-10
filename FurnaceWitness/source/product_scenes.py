"""In-page product instruments for the fictional FW-024 load."""
from evidence import drawings


def source_comparison():
    views = [
        ('Original tag','TAG-024 / v1','61B or 618','The handwriting leaves two candidate readings.'),
        ('Placement record','PL-024 / v2','618 · Bay A','The placement sheet confirms the printed ID and the bay.')
    ]
    images = drawings()
    panels = []
    buttons = []
    for i,(name,revision,reading,caption) in enumerate(views):
        panels.append(f'''<div class="reading-panel" id="reading-{i}"{'' if i==0 else ' hidden'}><div class="source-optics">
        <svg viewBox="0 0 405 198" role="img" aria-label="{name} for FW-024">{images[i]}</svg><i aria-hidden="true"></i></div>
        <div class="reading-caption"><small>{revision}</small><strong>{reading}</strong><p>{caption}</p></div></div>''')
        buttons.append(f'<button type="button" aria-controls="reading-{i}" aria-pressed="{str(i==0).lower()}">{name}</button>')
    return f'''<div class="source-instrument" data-switch><div class="instrument-head"><b>Source inspection</b><small>DEMO · SIMULATED DATA</small></div>
    {''.join(panels)}<div class="select-strip" role="group" aria-label="Choose source document">{''.join(buttons)}</div></div>'''


def archive_scope():
    return '''<figure class="archive-scope"><div class="instrument-head"><b>Time-aligned traces</b><small>FW-024 · SIMULATED DATA</small></div>
    <div class="scope-face"><div class="archive-values"><span>CH-01 <b id="archive-one">600 °C</b></span><span>CH-02 <b id="archive-two">602 °C</b></span></div>
    <svg viewBox="0 0 460 164" role="img" aria-label="From 09:00 to 09:20 UTC, channel one rises from 600 to 612 degrees Celsius and channel two from 602 to 615. Both represent Bay A.">
    <g class="archive-rule"><path d="M34 23h400M34 74h400M34 125h400M34 20v108m100-108v108m100-108v108m100-108v108m100-108v108"/></g>
    <g class="archive-axis"><text x="0" y="28">616</text><text x="0" y="78">608</text><text x="0" y="129">600</text><text x="34" y="154">09:00</text><text x="434" y="154" text-anchor="end">09:20</text></g>
    <path class="archive-line ch-one" pathLength="1" d="M34 125L134 93.125 234 54.875 334 48.5H434"/><path class="archive-line ch-two" pathLength="1" d="M34 112.25L134 74 234 35.75H334L434 29.375"/>
    <g id="archive-probe"><path d="M34 18V129"/><circle cy="125" cx="34" r="4"/><circle cy="112.25" cx="34" r="4"/></g></svg>
    <label class="archive-control"><span>Inspect sample</span><input id="archive-index" type="range" min="0" max="4" value="0" aria-label="Trace sample"><output for="archive-index">09:00 UTC</output></label></div>
    <figcaption>Channel manifest v1 &nbsp; / &nbsp; Position A</figcaption></figure>'''


def workflow_screen(product):
    slug,name,_,_,_,inputs,task,output=product
    notes=[('Source records',inputs),('Reviewer task',task),('Retained output',output)]
    rows=''.join(f'<article data-record-step><small>0{i+1} / 03</small><h3>{title}</h3><p>{desc}</p></article>' for i,(title,desc) in enumerate(notes))
    return f'''<section class="record-walk pad"><header><span class="kicker">The workflow</span><h2>{name} in practice.</h2></header><div class="record-columns">
    <a class="screen-mount" href="/assets/products/{slug}.svg"><img loading="lazy" width="960" height="560" src="/assets/products/{slug}.svg" alt="{name} prototype for the simulated load FW-024"><span class="screen-caption"><small data-screen-caption>Source records · 01 / 03</small><small>Enlarge the prototype ↗</small></span><i class="screen-progress" aria-hidden="true"></i></a><div class="record-steps">{rows}</div></div></section>'''


def annual_plate():
    return '''<div class="rate-reader" data-switch><div class="select-strip" role="group" aria-label="Commercial stage"><button type="button" aria-controls="annual-rate" aria-pressed="true">Annual rollout</button><button type="button" aria-controls="pilot-rate" aria-pressed="false">Paid evaluation</button></div>
    <div class="rate-insert" id="annual-rate"><small>Annual price hypothesis</small><strong>US$60,000</strong><span>per year</span><p>Billing unit, implementation effort and renewal criteria are confirmed during discovery.</p><a class="text-link" href="/results/">Review the scorecard ↗</a></div>
    <div class="rate-insert" id="pilot-rate" hidden><small>Evaluation fee</small><strong>By scope</strong><span>40 closed loads</span><p>The pilot fee is agreed separately for one furnace family, a named reviewer and the agreed comparison.</p><a class="text-link" href="/pilot/#request">Scope the pilot ↗</a></div></div>'''
