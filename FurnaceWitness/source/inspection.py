"""Homepage views of the fictional FW-024 witness record."""

def rack_studio():
    return '''<section class="rack-studio" id="review" aria-labelledby="rack-title">
    <header class="rack-lede"><div><span class="kicker">Inside the load / FW-024</span><h2 id="rack-title">A full rack.<br><i>A gap in the record.</i></h2></div>
    <p>On paper, two channels cover the entire furnace run. On the rack, both belong to Bay A. Inspect the two-bay fixture and the witness marked 618.</p></header>
    ''' + rack_figure() + '</section>'

def rack_figure():
    return '''<figure class="model-stage"><div class="model-meta"><span>LD-024 / REV C</span><span>DEMO · SIMULATED DATA</span></div>
    <canvas id="load-model" width="1000" height="430" role="img" aria-label="Illustrative three-dimensional rack with two loaded bays. Witness 618 is linked to Bay A. Bay B has no linked witness.">Two loaded bays share a rack. Only Bay A has a linked witness.</canvas>
    <figcaption class="model-tools"><span>Two-bay load fixture</span><label>Rotate <input id="model-angle" type="range" min="-55" max="55" value="-27" aria-label="Rotate the load in degrees"></label><button type="button" id="model-split" aria-pressed="false">Exploded view</button></figcaption></figure>'''

def dashboard():
    return '''<section id="coverage-dashboard" class="coverage-board" aria-labelledby="coverage-title"><header>
    <span class="kicker">Witness Review / Coverage dashboard</span><h2 id="coverage-title">Where the evidence lands.</h2>
    <p>FurnaceWitness reads the sketch and tag, aligns each trace to the approved interval, then checks the required positions. Select a channel to inspect its assignment.</p></header>
    <div class="coverage-console"><div class="console-mast"><strong>Channel assignments</strong><small>FW-024 &nbsp; / &nbsp; DEMO · SIMULATED DATA</small></div>
    <div class="coverage-layout"><div class="coverage-map"><div class="map-head"><small>Source export</small><small>Load position</small></div>
    <div class="channel-wiring" data-channel="1"><div class="channel-options" role="group" aria-label="Source channel"><button type="button" data-ch="1" aria-pressed="true">CH-01</button><button type="button" data-ch="2" aria-pressed="false">CH-02</button></div>
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true"><path class="cable one" d="M0 24H240" pathLength="1"/><path class="cable two" d="M0 76H67C117 76 114 24 168 24H240" pathLength="1"/>
    <path class="flow one" d="M0 24H240" pathLength="1"/><path class="flow two" d="M0 76H67C117 76 114 24 168 24H240" pathLength="1"/></svg>
    <div class="bay-terminals"><div><b>Bay A</b><small>Linked</small></div><div><b>Bay B</b><small>On hold</small></div></div></div>
    <p class="channel-readout" aria-live="polite">CH-01 v1 · Bay A · Witness 618</p>
    <div class="sample-range"><div><small>Source temperature</small><strong id="sample-values">600 → 612 °C</strong></div>
    <svg viewBox="0 0 320 55" preserveAspectRatio="none" aria-hidden="true"><path class="sample-grid" d="M0 4H320M0 27H320M0 50H320M80 4V50M160 4V50M240 4V50"/>
    <path class="sample-line" data-sample="1" pathLength="1" d="M0 50L80 35L160 17L240 14H320"/><path class="sample-line" data-sample="2" pathLength="1" d="M0 44L80 26L160 8H240L320 5"/></svg>
    <div><small>09:00</small><small>09:20 UTC</small></div></div>
    </div><aside class="coverage-total"><span class="kicker">Required bays covered</span><div><strong>1</strong><i>/ 2</i></div><p>Both exports span 20 minutes. Neither supplies the missing position record for Bay B.</p></aside></div>
    <div class="console-foot"><span>Placement source &nbsp; PL-024 v2</span><a class="text-link" href="/demo/">Inspect the sources ↗</a></div></div></section>'''

def export_desk():
    return '''<section class="export-desk" id="release-handoff" aria-labelledby="export-title"><div class="export-copy"><span class="kicker">The engineer’s handoff / Release Pack</span>
    <h2 id="export-title">The hold travels<br>with the load.</h2><p>When another quality team receives the record, it can see which bay was covered, who reviewed it and which evidence is still missing. A qualified engineer controls batch release.</p><a class="text-link" href="/products/release-pack/">Explore Release Pack ↗</a></div>
    ''' + release_folio() + '</section>'

def release_folio():
    records = [
        ('Coverage','Coverage record','Reviewed by R. Vale', [('Bay A','618 linked'),('Bay B','Hold retained')]),
        ('Channels','Channel register','09:00–09:20 UTC', [('CH-01 v1','Bay A'),('CH-02 v1','Bay A')]),
        ('Sources','Source manifest','Retained revisions', [('LD-024 Rev C','Approved layout'),('PL-024 v2','Placement record')])
    ]
    controls = []
    pages = []
    for i,(name,title,context,rows) in enumerate(records):
        controls.append(f'<button type="button" aria-pressed="{str(i==0).lower()}" aria-controls="folio-{i}" data-document="{i}">{name}</button>')
        fields = ''.join(f'<div><dt>{field}</dt><dd>{value}</dd></div>' for field,value in rows)
        hidden = ' hidden' if i else ''
        pages.append(f'''<article class="folio-page" id="folio-{i}"{hidden}><header><small>FW-024 / REV C</small><small>0{i+1} / 03</small></header>
        <h3>{title}</h3><p>{context}</p><dl>{fields}</dl><small>DEMO · SIMULATED DATA</small></article>''')
    return f'''<div class="folio" aria-label="Release Pack preview"><div class="folio-cap"><span>Release Pack</span><small>FW-024</small></div>
    <div class="folio-tray"><div class="folio-slot" aria-hidden="true"></div><div class="folio-window">{''.join(pages)}</div></div>
    <div class="folio-tabs" role="group" aria-label="Inspect a document">{''.join(controls)}</div></div>'''

def witness_study():
    return '''<section class="witness-study" id="witness-study" aria-labelledby="study-title"><header><div><span class="kicker">Material study / FW-024</span><h2 id="study-title">Witness 618.</h2></div><a href="#paid-pilot">Explore the pilot ↓</a></header>
    ''' + study_showcase() + '</section>'

def study_showcase():
    return '''<div class="study-showcase"><div class="study-object"><video id="witness-film" muted playsinline preload="none" poster="/assets/witness-study.jpg" aria-label="Three machined metal rings turn from a joined assembly to an exploded view."></video></div>
    <div class="study-controls" hidden><button type="button" aria-controls="witness-film"><span aria-hidden="true">▶</span><span>Play motion</span></button><label><span>Assembled</span><input type="range" min="0" max="100" value="0" aria-label="Assembly position"><span>Exploded</span></label></div></div>'''