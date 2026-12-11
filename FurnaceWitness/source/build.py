"""Build the static FurnaceWitness pages with Python 3 (no dependencies)."""
from pathlib import Path
from html import escape
import xml.etree.ElementTree as ET
from inspection import rack_studio, dashboard, export_desk, witness_study
from inspection import rack_figure, release_folio, study_showcase
from product_scenes import source_comparison, archive_scope, workflow_screen, annual_plate
from motion import film, evidence_plate, story, transit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SIM = 'DEMO · SIMULATED DATA'
MARK = '<img class="brand-mark" src="/assets/brand/symbol-light.svg" width="25" height="25" alt="FurnaceWitness">'
def brand(surface):
    return f'<a href="/" class="brand" aria-label="FurnaceWitness home"><img src="/assets/brand/logo-{surface}.svg" width="205" height="32" alt="FurnaceWitness"></a>'

ICONS = [
    '<path d="M13 7h39v40H13zm7 8h25m-25 8h17m-17 8h23M7 14v40h39"/>',
    '<rect x="8" y="10" width="54" height="38"/><path d="M35 10v38m-20-17 6 5 9-13m12 5h13"/>',
    '<path d="M5 43h59M6 35l9-2 8-14 8 7 9-12 12 5 10-3m-56 25 14-7 10 3 12-9 15 1"/>',
    '<path d="M11 7h33l12 12v30H11zm33 0v13h12M19 29h26m-26 7h21M6 16v38h41"/>'
]
PRODUCTS = [
    ('load-reader','Load Reader','Extract rack positions, coupon tags and approved load requirements.','Read the sketch without losing the mark.','A handwritten character can change which position a coupon appears to represent. Keep each candidate reading beside the original mark and approved drawing.','Rack sketch, tag crop and approved diagram revision','Check 61B and 618 against the independent placement record.','Pass the candidate ID, original source and position to Witness Review.'),
    ('witness-review','Witness Review','Compare each bay with its linked traces. Record what still needs evidence.','Check the bay behind the trace.','Compare each required load segment with its linked witness traces. Inspect a suggested match and keep an uncovered bay on hold.','Approved requirements, placement evidence, channels and time interval','Resolve 618 for Bay A. Inspect the second channel and record why Bay B still needs a witness.','Retain the reviewer, per-bay disposition, reason and event history.'),
    ('trace-archive','Trace Archive','Reopen the original trace with its time basis and confirmed identity.','Find the original behind a reviewed trace.','Reopen the source channel with its recorded time basis, assigned bay and confirmed witness identity. A second reviewer can follow the same interval back to source.','Original trace export, channel assignment and time basis','Check the 09:00–09:20 UTC interval against the channel manifest. Flag an unknown clock offset.','Keep the versioned trace, its alignment and the confirmed identity together.'),
    ('release-pack','Release Pack','Export the engineer’s authorized record with any holds intact.','Send the decision with its sources.','Prepare the engineer’s authorized coverage record with the load revision, linked evidence and outstanding exceptions.','Reviewed case, source manifest, authorized reviewer and export status','Export the reviewed example and verify that Bay B’s hold is still visible.','A readable coverage record. A qualified engineer retains control of batch release.')
]
CASES = [
    ('ambiguous-tags','An ambiguous mark','Inspect the original tag beside the independent placement record.','Decide what the mark can support.','The tag looks like 61B. The approved drawing expects 618. Independent placement evidence is what lets the reviewer confirm the identity.','load-reader'),
    ('partial-coverage','A partially covered load','Show which required position has no linked witness trace.','Two channels can represent one bay.','Both channels overlap the required time window. Open the manifest to see that both belong to Bay A. Keep Bay B on hold.','witness-review'),
    ('processor-handoff','A processor handoff','Test whether a second quality team can reconstruct the decision.','Can the next reviewer reconstruct the decision?','A future evaluation would follow an authorized coverage record across an outsourced processor handoff. Start by testing whether the recipient can find the original evidence and the reason for each hold.','release-pack')
]
FIGS = [
    '<text x="8" y="75" font-size="74" font-family="Inst,Georgia,serif" fill="currentColor">61B</text><path d="M122 51h53m-8-6 8 6-8 6"/><text x="190" y="75" font-size="74" font-family="Inst,Georgia,serif" fill="currentColor">618</text>',
    '<path d="M9 25h299v49H9zm149 0v49M20 59l18-2 14-15 10 3 13-12 9 4 13-7 15 5 28-2m35 26 23-22m1 23 23-23m1 23 23-23m1 23 23-23m1 23 23-23"/>',
    '<path d="M13 24h88v55H13zM19 18h89M25 12h89M29 38h55m-55 13h33m-33 12h42M197 24h89v55h-89zm15 14h52m-52 13h32m-32 12h42M119 51h62m-10-8 10 8-10 8"/>'
]
def icon(i):
    return f'<svg class="picon" viewBox="0 0 70 60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">{ICONS[i]}</svg>'
def figure(i):
    return f'<svg viewBox="0 0 320 101" class="case-fig" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">{FIGS[i]}</svg>'
def label(s): return f'<span class="kicker">{s}</span>'
def btn(title,url,style='solid'): return f'<a href="{url}" class="btn {style}">{title}<span aria-hidden="true">↗</span></a>'
def link(title,url): return f'<a class="text-link" href="{url}">{title} <span aria-hidden="true">↗</span></a>'
def glyph(name):
    paths={
        'Products':'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
        'Platform':'m2 8 10-5 10 5-10 5zm0 5 10 5 10-5m-20 5 10 5 10-5',
        'Pricing':'M3 4h9l9 9-8 8-10-10zM7 8h.1',
        'Sign in':'M14 3h6v18h-6m-6-5 5-4-5-4m5 4H2',
        'Explore':'m3 19 5-13 13-3-6 13zm5-13 7 10',
        'Evaluate':'M5 4h14v17H5zm3 8 3 3 5-6',
        'Company':'M3 21V7l9-4v18m0-12 8-3v15M1 21h22M6 10h2m-2 4h2m7-3h2m-2 4h2',
        'Top':'M12 20V4m-7 7 7-7 7 7',
        'Menu':'M3 6h18M3 12h18M3 18h18'
    }
    return f'<svg class="nav-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{paths[name]}"/></svg>'
def nav(surface='light'):
    products=''.join(f'<a href="/products/{s}/">{n}<span>{v}</span></a>' for s,n,v,*_ in PRODUCTS)
    return f'''<a class="skip" href="#main">Skip to content</a><header class="nav" id="page-top">{brand(surface)}<button class="menu-toggle" aria-controls="navlinks" aria-expanded="false">Menu {glyph('Menu')}</button><nav id="navlinks" aria-label="Main navigation"><details class="product-menu"><summary>{glyph('Products')}Products</summary><div class="dropdown">{products}<a href="/products/">All products ↗</a></div></details><a href="/platform/">{glyph('Platform')}Platform</a><a href="/pricing/">{glyph('Pricing')}Pricing</a><a href="/sign-in/">{glyph('Sign in')}Sign in</a>{btn('Request a paid pilot','/pilot/#request','navcta')}</nav></header>'''
TEAM = (
    ('mara-ellis', 'Mara Ellis', 'Founder · Product',
     'Shapes the workflow for reviewing qualification evidence bay by bay.'),
    ('daniel-park', 'Daniel Park', 'Data Engineering Lead',
     'Links furnace traces to original exports, time bases and confirmed witness IDs.'),
    ('amina-brooks', 'Amina Brooks', 'Quality Systems Lead',
     'Shapes how reviewers document coverage gaps, holds and release decisions.'),
)

def team_section(preview=False):
    profiles = []
    for slug, name, role, bio in TEAM:
        portrait = f'<img src="/assets/team/{slug}.webp" alt="" width="760" height="760" loading="lazy" decoding="async">'
        heading = f'<h3>{name}</h3><p class="witness-team-role">{role}</p>'
        if preview:
            profiles.append(f'<li><a class="witness-team-card" href="/team/#{slug}">{portrait}<div>{heading}<span class="witness-team-arrow" aria-hidden="true">↗</span></div></a></li>')
        else:
            profiles.append(f'<li id="{slug}" class="witness-team-card">{portrait}<div>{heading}<p>{bio}</p></div></li>')
    heading = '<h2 id="witness-team-title">Meet the FurnaceWitness team.</h2>' if preview else ''
    action = f'<p class="witness-team-action">{link("Read the team profiles", "/team/")}</p>' if preview else ''
    mode = 'preview' if preview else 'roster'
    accessible_name = 'aria-labelledby="witness-team-title"' if preview else 'aria-label="Team profiles"'
    return f'<section class="pad witness-team witness-team-{mode}" {accessible_name}>{heading}<ul>{"".join(profiles)}</ul>{action}<p class="witness-team-note">Fictional profiles and AI-generated portraits for the FurnaceWitness concept.</p></section>'

def footer():
    cols=[('Products',[(p[1],'/products/'+p[0]+'/') for p in PRODUCTS]),('Explore',[('Platform','/platform/'),('Use cases','/solutions/'),('Why change','/why-change/'),('Witness Review demo','/demo/')]),('Evaluate',[('Paid pilot','/pilot/'),('Pricing','/pricing/'),('Scorecard','/results/'),('Request a demo','/request-demo/')]),('Company',[('About','/about/'),('Team','/team/'),('Resources','/resources/'),('Trust','/trust/'),('Contact','/contact/'),('Sign in','/sign-in/')])]
    groups=''.join(f'<div class="footer-column"><b>{glyph(title)}{title}</b>'+''.join(f'<a href="{u}">{n}</a>' for n,u in items)+'</div>' for title,items in cols)
    return f'''<footer><svg class="footer-signal" viewBox="0 0 1000 46" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 40H150C247 40 266 33 302 31S389 9 448 12 525 3 589 6 678 5 737 5H1000"/></svg><div class="footer-grid"><div>{brand('dark')}<p>Heat-treatment witness coverage.</p></div>{groups}</div><div class="footer-end"><span>© 2026 FurnaceWitness · Research-stage concept</span><div><a href="/legal/privacy/">Privacy</a><a href="/legal/terms/">Terms</a><a href="#page-top" class="footer-top">{glyph('Top')}Back to top</a></div></div></footer>'''
def resonance():
    # Use the original three Temper facets, lit by the copper plate.
    mark = ET.parse(ASSETS/'brand/symbol-light.svg').getroot()
    shapes = mark.findall('{http://www.w3.org/2000/svg}path')
    metal = ['#b17657', '#f2cfad', '#d3936d', '#ffe6cb', '#efb486', '#fff3da']
    paths = [f'<path fill="{metal[i]}" d="{p.get("d")}"/>' for i,p in enumerate(shapes)]
    blades = ''.join(f'<g>{paths[i]}{paths[i+1]}</g>' for i in range(0,len(paths),2))
    return f'''<div class="resonance">
    <video muted playsinline preload="none" aria-hidden="true" disablepictureinpicture></video>
    <svg class="resonance-emblem" viewBox="0 0 96 96" aria-hidden="true">{blades}</svg>
    <button type="button" aria-label="Skip opening film">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" opacity=".25"/>
        <circle class="elapsed" cx="24" cy="24" r="22" pathLength="1"/>
        <path d="m18 21 6 6 6-6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button></div>'''

def page(route,title,desc,body,cls=''):
    file=ROOT/route/'index.html' if route!='404' else ROOT/'404.html'
    file.parent.mkdir(parents=True,exist_ok=True)
    preload='<link rel="preload" as="image" href="/assets/furnace-hall.webp" media="(min-width:701px)">' if not route else ''
    motion_js='<link rel="stylesheet" href="/assets/motion.css"><script defer src="/assets/motion.js"></script><script defer src="/assets/sequences.js"></script><link rel="stylesheet" href="/assets/inspection.css"><script defer src="/assets/inspection.js"></script>' if not route else ''
    if route in {'platform','products','sign-in','pilot','pricing', *('products/'+item[0] for item in PRODUCTS)}:
        cls += ' studio-page route-' + route.split('/')[-1]
        motion_js = '<link rel="stylesheet" href="/assets/inspection.css"><link rel="stylesheet" href="/assets/studio.css"><script defer src="/assets/inspection.js"></script><script defer src="/assets/studio.js"></script>'
        if route=='products':
            motion_js += '<link rel="stylesheet" href="/assets/motion.css"><script defer src="/assets/sequences.js"></script>'
    if route in {'', 'about', 'team'}:
        motion_js += '<link rel="stylesheet" href="/assets/team.css">'
    navigation = nav('light' if route else 'dark')
    if not route:
        preload += '''<link rel="stylesheet" href="/assets/resonance.css">
        <script>
        if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
            !navigator.connection?.saveData && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
            document.documentElement.classList.add('watching');
            window.addEventListener('DOMContentLoaded', () => {
                if (!document.querySelector('.resonance video[src]')) document.documentElement.classList.remove('watching');
            });
        }
        </script><script defer src="/assets/resonance.js"></script>'''
        navigation = '<div id="page-top"></div>' + resonance() + navigation.replace('id="page-top"', 'id="primary-nav"')
    file.write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#28356e"><title>{escape(title)} · FurnaceWitness</title><meta name="description" content="{escape(desc,quote=True)}"><meta property="og:title" content="{escape(title,quote=True)} · FurnaceWitness"><meta property="og:description" content="{escape(desc,quote=True)}"><link rel="icon" sizes="16x16" href="/assets/brand/favicon-16.png"><link rel="icon" sizes="32x32" href="/assets/brand/favicon-32.png"><link rel="icon" sizes="any" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css">{preload}<script defer src="/assets/site.js"></script>{motion_js}</head><body class="{cls}">{navigation}<main id="main">{body}</main>{footer()}</body></html>''')
def pagehero(kicker,title,lead,action=''):
    return f'<section class="innerhero pad">{label(kicker)}<h1>{title}</h1><p class="lead">{lead}</p>{action}</section>'
def deck(entries):
    return '<div class="entries">'+''.join(f'<article><h3>{a}</h3><p>{b}</p></article>' for a,b in entries)+'</div>'
def crosslinks(items):
    return '<div class="crosslinks">'+''.join(link(t,u) for t,u in items)+'</div>'
def samplegrid(): return '<div class="samplegrid" aria-hidden="true">'+'<i></i>'*40+'</div>'
def products(previews=False):
    def preview(slug):
        return f'<span class="shot-crop"><img loading="lazy" src="/assets/products/{slug}.svg" alt=""></span>' if previews else ''
    return '<div class="product-grid">'+''.join(f'<a class="product-card reveal" href="/products/{p[0]}/">{preview(p[0])}{icon(i)}<h3>{p[1]}<span>↗</span></h3><p>{p[2]}</p></a>' for i,p in enumerate(PRODUCTS))+'</div>'
def usecases():
    return '<div class="use-grid">'+''.join(f'<a class="use-card reveal" href="/solutions/{p[0]}/">{figure(i)}<h3>{p[1]} ↗</h3><p>{p[2]}</p></a>' for i,p in enumerate(CASES))+'</div>'
def rail_preview(slug):
    """Inline the original prototype so its evidence layers can move independently."""
    ET.register_namespace('', 'http://www.w3.org/2000/svg')
    svg = ET.parse(ASSETS / 'products' / f'{slug}.svg').getroot()
    svg.set('class', 'product-preview')
    defs = svg.find('{*}defs')
    defs.remove(defs.find('{*}style'))
    # Each standalone illustration has local paint servers and accessible labels.
    prefix = f'preview-{slug}-'
    for element in svg.iter():
        if 'id' in element.attrib:
            element.set('id', prefix + element.get('id'))
        if element.get('fill', '').startswith('url(#'):
            element.set('fill', element.get('fill').replace('url(#', f'url(#{prefix}'))
    svg.set('aria-labelledby', ' '.join(prefix + id_ for id_ in svg.get('aria-labelledby').split()))
    return ET.tostring(svg, encoding='unicode')

def homepage_rail(kind, standalone=False):
    is_products = kind == 'products'
    entries = PRODUCTS if is_products else CASES
    title = 'Follow the record through review.' if is_products else 'Where reviews slow down.'
    name = 'Products' if is_products else 'Use cases'
    slides = []
    for i, entry in enumerate(entries):
        slug, heading, description = entry[:3]
        if is_products:
            visual = rail_preview(slug)
            detail = f'<div class="rail-finding">{label("In this case")}<p>{entry[6]}</p></div>'
            href = f'/products/{slug}/'
        else:
            visual = figure(i)
            detail = ''
            href = f'/solutions/{slug}/'
        slides.append(f'''<article class="rail-slide"><div class="rail-copy"><h3>{heading}</h3><p>{description}</p>{detail}{link("Explore "+heading if is_products else "Read the use case", href)}</div><div class="rail-visual">{visual}</div></article>''')
    rail_exit = link('Explore the platform','/platform/') if standalone else ('<a href="#use-cases">Skip to use cases ↓</a>' if is_products else '<a href="/solutions/">All use cases ↗</a>')
    track_id = f'{kind}-track'
    return f'''<section class="horizontal-section {kind}-sequence" id="{kind}" aria-labelledby="{kind}-title">
    <div class="rail-stage"><header class="rail-heading"><div>{label(name)}<h2 id="{kind}-title">{title}</h2></div>
    <div class="sequence-controls" hidden><button type="button" data-direction="-1" aria-label="Previous {'product' if is_products else 'use case'}" aria-controls="{track_id}">←</button><button type="button" data-direction="1" aria-label="Next {'product' if is_products else 'use case'}" aria-controls="{track_id}">→</button></div></header>
    <div class="sequence-track" id="{track_id}" tabindex="0" role="region" aria-label="{name}, scroll horizontally">{''.join(slides)}</div>
    <div class="rail-footer"><span class="rail-count">01 / {len(entries):02d}</span><span class="rail-meter" aria-hidden="true"><i></i></span>{rail_exit}</div></div></section>'''

def faqs():
    qa=[('Who runs the evaluation?','The quality director funds the comparison. The furnace quality systems lead authorizes the source exports, and a named heat-treatment quality engineer reviews the findings against the agreed baseline.'),('Which records does a pilot need?','Readable sketches, the approved load requirements and timestamped source traces for one furnace family. Agree on the record owner and access scope before sharing them.'),('Who controls batch release?','A qualified engineer controls batch release. The record captures the evidence, the disposition and any outstanding hold.'),('What if the time basis is unknown?','The item stays open. Request a verified clock offset or source export before assigning evidence to the required interval.'),('What is the baseline?','Use the same 40 closed loads in the strongest current review process, including source exports and specialist review. Agree on scoring before the first comparison.')]
    return '<section class="pad faq">'+label('Buyer questions')+'<div>'+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in qa)+'</div></section>'
def book():
    return f'''<div class="casebook"><div class="book-top"><strong>Position review</strong><small>FW-024 / {SIM}</small></div><div class="bay-row reveal"><b>A</b><span>618 confirmed</span><small>✓ Witness linked</small></div><div class="bay-row reveal"><b>B</b><span>Source missing</span><small>∥ On hold</small></div><div class="book-actions">{link('Inspect the sources','/demo/')}{link('Guided demo','/request-demo/')}</div></div>'''
def home():
    return f'''<section class="hero" id="hero" tabindex="-1" aria-label="After the furnace run">{film()}<article>{label('Heat-treatment witness coverage')}<h1 class="run-title">After the<br><i>furnace run.</i></h1><p>Follow each witness back to its place in the load, before the release decision reaches your desk.</p><div class="actions">{btn('Explore the demo','/demo/','pale')}<a href="#products">View the products &nbsp; ↓</a></div></article>{evidence_plate()}<div class="hero-caption"><div class="hero-playback"><button class="film-control" type="button" aria-label="Pause hero motion">Ⅱ</button><button class="intro-control" type="button">Skip animation</button></div></div></section>
{story()}{transit()}{rack_studio()}{dashboard()}
{homepage_rail('products')}
{homepage_rail('use-cases')}
{export_desk()}{witness_study()}
<section class="pad darkarea split pilot-block" id="paid-pilot"><div class="pilot-field" aria-hidden="true"></div><div>{label('The paid pilot')}<h2>Which gap would your<br>current process catch?</h2><p class="lead">Compare the same closed loads with your strongest manual review. Agree how to score uncovered bays, false holds and preparation time.</p>{btn('Request a paid pilot','/pilot/#request','pale')}</div><div class="sample"><div class="sample-visual"><b aria-hidden="true">40</b>{samplegrid()}<button class="recount" type="button" aria-label="Replay the 40-load sample animation">↻</button></div><span class="sr">40</span>{label('Closed loads · Proposed evaluation')}<p>One furnace family. A named engineer.<br>A baseline agreed before the review begins.</p>{link('See the scorecard','/results/')}</div></section>
<section class="pad split commercial"><div class="price-bay"><div class="price-plate"><i aria-hidden="true"></i>{label('Pricing hypothesis')}<h2>US$60,000 <small>/ year</small></h2><span>FurnaceWitness / Annual estimate</span></div><p>The pilot fee and billing unit are agreed during scoping.</p>{link('Explore pricing','/pricing/')}</div><div>{label('Reviewer feedback')}<h3>What would you ask for before release?</h3><p>Inspect the fictional case and tell us which source your team would request for Bay B.</p>{link('Give case feedback','/contact/?topic=case-feedback')}<details class="review-note"><summary>Illustrative reviewer note</summary><p>“I can link 618 to Bay A. I would keep Bay B on hold until I have its placement record.”</p><small>{SIM}</small></details></div></section>
{faqs()}
{team_section(preview=True)}
<section class="closing-scene pad"><div class="closing-film" aria-hidden="true"></div><div class="closing-copy">{label('Guided Witness Review')}<h2>Which closed load<br>would you bring?</h2><p>Walk through the disputed tag, the second trace and the engineer’s hold with your quality team.</p><div class="actions">{btn('Request a guided demo','/request-demo/','pale')}{link('Inspect the sample load','/demo/')}</div></div></section>'''
def stage(kicker,title,lead,art,theme,actions):
    return f'''<section class="studio-stage {theme}" data-parallax><div class="studio-copy">{label(kicker)}<h1>{title}</h1><p class="lead">{lead}</p><div class="actions">{actions}</div></div><div class="studio-art">{art}</div></section>'''

def pilot_sample():
    return f'''<div class="pilot-console"><div class="instrument-head"><b>Evaluation sample</b><small>Proposed scope</small></div><div class="sample-visual"><b aria-hidden="true">40</b>{samplegrid()}<button class="recount" type="button" aria-label="Replay the 40-load sample animation">↻</button></div><p>40 closed loads · One furnace family</p></div>'''

def deck_pricing():
    return '<section class="pad terms-board">'+label('Commercial terms')+'<h2>What the evaluation establishes.</h2>'+deck([('Baseline','Compare the strongest current review process on the same 40 closed loads, including ambiguous tags.'),('Implementation','Confirm readable sketches, usable timestamps and the work required to prepare each load.'),('Renewal','Agree the billing unit, validate the annual price and buyer count, and define renewal criteria with the budget owner.')])+'</section>'

def module_page(i,p):
    slug,name,summary,title,lead,inputs,task,output=p
    next_p=PRODUCTS[(i+1)%4]
    art=[source_comparison,rack_figure,archive_scope,release_folio][i]()
    theme=['reader','review','archive','release'][i]
    style='pale' if i in (1,2) else 'solid'
    actions=btn('Explore the demo','/demo/',style)+link('Scope a pilot','/pilot/')
    return stage(name,title,lead,art,theme,actions)+workflow_screen(p)+f'''<section class="pad closing next-product"><div>{label('Follow the record')}<h2>{next_p[1]}</h2><p>{next_p[2]}</p></div>{btn('Explore '+next_p[1],'/products/'+next_p[0]+'/')}</section>'''

def platform_page():
    hero=stage('Platform','One load. One shared record.','Vision and document models read the sketch and handwritten ID. Traces align to the approved interval. Explicit rules check the coverage required by the load diagram.',study_showcase(),'witness-study platform-studio',btn('Open the workbench','/demo/','pale')+link('Review permissions','/trust/'))
    stages=[('Source','Keep the original drawing revision, placement record, source channel and time basis.'),('Interpretation','Inspect candidate readings and the suggested evidence link. An unresolved clock or identity stays visible.'),('Decision','A named engineer records a per-bay disposition, reason and source versions.')]
    return hero+dashboard()+'<section class="pad platform-record">'+label('Record history')+'<h2>From drawing to disposition.</h2>'+deck(stages)+book()+'</section>'

def feature(kicker,title,lead,entries,links,extra=''):
    return pagehero(kicker,title,lead)+f'<section class="pad body-section">{extra}{deck(entries)}{crosslinks(links)}</section>'
def scorecard():
    data=[('Uncovered bays found','Count confirmed uncovered bays found against all adjudicated uncovered bays.'),('False holds','Count covered bays placed on hold. Report the rate per adjudicated covered bay.'),('Preparation time','Measure minutes per load from the same source set to a review-ready record. Compare paired differences and medians.')]
    return '<div class="score-wrap"><table><caption>40 closed loads · Proposed comparison</caption><thead><tr><th>Measure</th><th>Manual review</th><th>Witness Review</th></tr></thead><tbody>'+''.join(f'<tr><th>{name}<span>{d}</span></th><td>Awaiting evaluation</td><td>Awaiting evaluation</td></tr>' for name,d in data)+'</tbody></table></div>'
def control(title,name,kind='text',required=True,opts=()):
    req=' required' if required else ''
    field=f'<select name="{name}"{req}><option value="">Choose an option</option>'+''.join(f'<option>{escape(x)}</option>' for x in opts)+'</select>' if opts else (f'<textarea name="{name}" rows="3" maxlength="1200"{req}></textarea>' if kind=='textarea' else f'<input name="{name}" type="{kind}" maxlength="200"{req}>')
    return f'<label>{title}'+('' if required else ' <small>(optional)</small>')+field+'</label>'
def form(mode):
    forms={'pilot':('Scope a paid pilot','Prepare a pilot request'),'request-demo':('Request a guided demo','Prepare a demo request'),'contact':('Contact FurnaceWitness','Prepare a message')}
    title,action=forms[mode]
    fields=control('Name','name')+control('Work email','email','email')+control('Organization','organization')+control('Role','role')
    if mode=='pilot':
        fields+=control('Furnace family','family')+control('Authorization status','authorization',opts=('Confirmed by data owner','Approval pending','Unknown'))
        fields+='<fieldset><legend>Available record types</legend>'+''.join(f'<label class="check"><input type="checkbox" name="records" value="{v}">{v}</label>' for v in ('Approved diagrams','Rack sketches or tag images','Time-stamped traces','Placement records','Unknown'))+'</fieldset>'
        fields+=control('Current baseline workflow','baseline')+control('Named reviewer or review role','reviewer')+control('Evaluation question','question','textarea',False)
    elif mode=='request-demo':
        fields+=control('Product interest','interest',opts=('Full suite',*[p[1] for p in PRODUCTS]))+control('What would you like to inspect?','question','textarea',False)
    else:
        fields+=control('Topic','topic',opts=('General inquiry','Case feedback','Consultant referral','Integrator inquiry','Pilot scoping'))+control('Message','message','textarea')
    return f'''<section class="pad form-section" id="request"><div>{label('Local preview')}<h2>{title}.</h2><p>Describe the record types available. Keep production records out of this form.</p><p class="local-note">Prepare and download a local draft for your team. This preview does not send inquiries.</p></div><form data-intake="{mode}"><div class="fields">{fields}</div><label class="check consent"><input type="checkbox" name="followup" required>Include permission for follow-up in my request.</label><button class="btn solid" type="submit">{action} ↗</button><div class="form-result" role="status"></div></form></section>'''
def build():
    page('', 'After the furnace run','Check which furnace load positions have witness evidence.',home(),'home')
    for i,p in enumerate(PRODUCTS):
        page('products/'+p[0],p[1],p[2],module_page(i,p),'inner')
    page('products','Products','Four products follow one heat-treatment load.',pagehero('Product suite','Four products follow one load.','Read the documents, review coverage, retain the trace and export the engineer’s decision.')+homepage_rail('products',standalone=True))
    page('platform','Platform','A shared record for the approved plan, linked evidence and reviewer decision.',platform_page())
    page('solutions','Use cases','Three coverage questions for a quality review.',pagehero('Use cases','Which coverage question brought you here?','Start with the handwriting, the trace or the processor handoff.')+'<section class="pad use-section">'+usecases()+'</section>')
    for i,(slug,name,summary,title,lead,product) in enumerate(CASES):
        p=next(p for p in PRODUCTS if p[0]==product)
        page('solutions/'+slug,name,summary,pagehero('Use case · '+name,title,lead)+f'<section class="pad solution-detail"><figure>{figure(i)}</figure><div>{label("Related product")}<h2>{p[1]}</h2><p>{p[2]}</p>{crosslinks([(p[1],"/products/"+product+"/"),("Inspect the case","/demo/"),("Discuss this workflow","/contact/")])}</div></section>')
    page('why-change','Why change','Check position-level evidence beyond the load number.',feature('Why change','The job matches. Does the position?','A traveler, sketch and chart can agree on a load number while the witness represents a different segment.',[('Expected position','Read the approved diagram to establish the requirement for this load.'),('Recorded placement','Check where the coupon or sensor was actually placed.'),('Scoped finding','A supported position and a held position can coexist in one reviewed record.')],[('Follow the annotated load','/resources/annotated-load/'),('See the platform','/platform/')]))
    page('results','Pilot scorecard','Agree how to compare witness coverage against the strongest current process.',pagehero('Evaluation scorecard','Agree on the score first.','Compare the same authorized records with the strongest manual or incumbent process. Measure both methods against the qualified reviewer’s adjudicated decisions.')+'<section class="pad">'+scorecard()+deck([('Choose the cases','Select one furnace family and 40 closed loads, including label ambiguities.'),('Freeze the rules','Agree the scoring plan, acceptable error trade-offs, time basis and source availability before comparison.'),('Report the limits','Keep indeterminate loads separate. Publish results only after measurement and permission.')])+crosslinks([('Request the evaluation','/pilot/#request'),('Give feedback','/contact/?topic=case-feedback')])+'</section>')
    page('pilot','Paid pilot','Request a scoped 40-load retrospective Witness Review evaluation.',stage('Witness Review · Paid pilot','Put 40 closed loads through both reviews.','Start with one furnace family, authorized records, a named quality engineer and an agreed baseline.',pilot_sample(),'pilot-studio',btn('Prepare your request','#request','pale')+link('See the scoring plan','/results/'))+'<section class="pad">'+deck([('Fund the evaluation','A budget owner commits to a scoped paid comparison before the project moves beyond the concept.'),('Authorize the sample','The data owner approves the records and specifies who can provide, review and export them.'),('Name the reviewer','The qualified engineer accepts the scoring plan, including how to handle uncertain identities and false holds.')])+scorecard()+'</section>'+form('pilot'))
    page('pricing','Pricing','US$60,000 per year is the annual pricing hypothesis.',stage('Pricing','Start with a paid comparison.','Agree the records, reviewers and acceptance criteria before pricing a rollout.',annual_plate(),'price-studio',btn('Scope the pilot','/pilot/#request')+link('Review the scorecard','/results/'))+deck_pricing()+faqs())
    page('request-demo','Guided demo','Walk through an invented witness decision with your team.',pagehero('Guided walkthrough','Bring a coverage question.','Choose the product and decision you want to inspect. The guided walkthrough follows invented records from source to reviewer action.',link('Explore the self-serve demo','/demo/'))+form('request-demo'))
    page('contact','Contact','Talk about the last load that delayed a release decision.',pagehero('Contact','Where did the review stall?','Tell us when a coverage gap last delayed a decision and which closed cases you would use to evaluate the software.')+form('contact'))
    info_pages()
    from workbench import demo
    page('demo','Witness Review workbench','Inspect two invented cases and export a local simulated coverage decision.',demo(),'demo-page')
    page('404','Page not found','Find a product or open the demo.',pagehero('Page not found','That page could not be found.','Return to the product index or open the fictional case.',crosslinks([('View products','/products/'),('Open demo','/demo/')])))
def info_pages():
    case_url='/resources/annotated-load/'
    page('about','About','Why FurnaceWitness starts with a single bay.',feature('About FurnaceWitness','Start with the position.','FurnaceWitness is a research-stage concept in Factory Quality & Changeovers. We are testing whether heat-treatment teams will fund a shared record of which positions their qualification evidence represents.',[('The buyer','Quality directors at commercial heat treaters choose the cases, budget and acceptance criteria.'),('The user','Heat-treatment quality engineers inspect evidence and decide what to hold or mark reviewed.'),('The operator','The furnace quality systems lead identifies reliable exports and the owner authorized to provide them.')],[('Discuss a paid pilot','/pilot/'),('Contact the team','/contact/')])+team_section(preview=True))
    page('team','Team','Meet the fictional team behind the FurnaceWitness concept.',
         pagehero('Founding team','The people behind the witness record.',
                  'Product, data engineering and quality systems for position-level furnace evidence.',
                  link('About FurnaceWitness','/about/'))+team_section())
    page('trust','Trust and permissions','Agree who can provide, review and export evidence.',feature('Trust & permissions','Give each record an owner.','Start with authorized exports from one furnace family. Confirm who can provide the records, who adjudicates the findings and who can export the record.',[('Data owner','Authorize readable sketches, approved diagrams and traces with reliable timestamps. Agree retention, deletion and hosting before transfer.'),('Review owner','The assigned engineer inspects each proposed link and records a decision. A qualified engineer controls batch release.'),('Export owner','Confirm permitted recipients and scope before exporting. Preserve source revisions, reviewer and outstanding gaps.')],[('Review pilot requirements','/pilot/'),('Read privacy information','/legal/privacy/')]))
    resources=[('Annotated load',case_url),('Market context','/resources/market-context/'),('Evaluation scorecard','/results/')]
    page('resources','Resources','Annotated examples and evaluation methods.',feature('Resources','Field notes for a coverage review.','Inspect the fictional finding, examine adjacent capabilities and define a fair baseline.',[(link(n,u),t) for (n,u),t in zip(resources,('Follow 618 from original mark to the reviewed hold.','Read the sources for sensor tracking, job history and load planning.','Prepare the 40-load retrospective comparison.'))],[('Request a guided demo','/request-demo/')]))
    page('resources/annotated-load','Annotated load','Follow FW-024 from an ambiguous tag to a scoped hold.',pagehero('FW-024 · '+SIM,'How 618 supports one bay.','The load diagram calls for 618. The handwritten tag looks like 61B. The records below establish the limits of the finding.')+'<section class="pad">'+deck([('LD-024 · Rev C','The approved drawing specifies a position-linked witness in each bay from 09:00 to 09:20 UTC.'),('TAG-024 · v1','The final handwritten character is ambiguous. Keep both 61B and 618 as candidate readings.'),('PL-024 · v2','An independent placement record connects printed ID 618 to Bay A.'),('CH-01 and CH-02 · v1','Both traces cover the interval. The manifest assigns both channels to A.'),('Reviewer disposition','Confirm 618 for A and hold B for its missing witness. Retain both outcomes in the reviewed export.')])+crosslinks([('Inspect each source','/demo/'),('Test your baseline','/pilot/')])+'</section>')
    refs=[('C3 Data','Records load and batch IDs, sensor usage and sensor expiry. Include the shop’s current sensor history in the baseline.','https://www.c3data.com/modules/load-sensor-tracking'),('Bluestreak','Production Pathway tracks jobs and work-order loads and provides access to drawings, pictures and processing history.','https://www.go-bluestreak.com/production-pathway'),('Nitrex Protherm 9800','The product brochure describes load planning and tracking and illustrates batch/load image capture.','https://www.nitrex.com/wp-content/uploads/2021/03/Broc601_PT9800_R5_EN.pdf'),('RTX furnace-layout patent','US 11,802,732 B2 describes deriving a loaded layout from camera evidence. The patent establishes technical prior art. Commercial deployment and freedom to operate require separate evidence.','https://patents.google.com/patent/US11802732B2/en')]
    page('resources/market-context','Market context','Documented adjacent capabilities and the baseline to test.',feature('Market context','What the current tools document.','The proposed decision is narrow. Run the same closed cases through the buyer’s strongest workflow, including authorized exports and specialist review.',[(link(n,u),d) for n,d,u in refs],[('Define the baseline','/pilot/'),('Inspect a case',case_url)]))
    page('legal/privacy','Privacy','How the local preview handles demonstration and inquiry data.',feature('Local preview information','Privacy.','The preview uses invented records. Describe the types of records available in the intake forms and arrange any future authorized transfer separately.',[('Demo records','Decisions, sources inspected and history stay in session storage for this browser tab. Reset the demo to restore the original cases.'),('Local inquiries','The form prepares a draft in the page. Downloading creates a file on your device. No email or request is transmitted.'),('Usage events','A local counter records a small set of action names only. It excludes source records, case notes, names, email addresses and form content. Closing the browser tab clears the session counters.')],[('Contact','/contact/'),('Review access roles','/trust/')]))
    page('legal/terms','Preview terms','Terms for the simulated FurnaceWitness preview.',feature('Local preview information','Using the preview.','The fictional walkthrough illustrates a heat-treatment witness coverage decision.',[('Operational decisions','Use the demo to explore review, source inspection and export. Operational release authority remains with the qualified engineer.'),('Simulated exports','Keep the simulation label with any exported fictional case. The file describes a local demonstration decision.'),('Paid evaluation','Disclose record availability and authorization during scoping. Data handling, fees and acceptance criteria are agreed separately before a pilot.')],[('Pilot scope','/pilot/'),('Privacy','/legal/privacy/')]))
    page('sign-in','Workspace access','Enter the fictional reviewer workspace.',f'''<section class="signin pad" data-parallax><video class="access-film" muted playsinline preload="none" aria-hidden="true"></video><div>{label('Concept workspace')}<h1>Open your<br><i>review workspace.</i></h1><p class="lead">Inspect a position, verify its sources and preserve the engineer’s decision.</p></div><div class="account-card"><div class="access-mast">{MARK}{label(SIM)}</div><h2>Reviewer access</h2><p>Open the sample buying account as the assigned quality engineer.</p><dl><dt>Organization</dt><dd>North Kiln Thermal Services</dd><dt>Reviewer</dt><dd>R. Vale · Quality engineer</dd><dt>Data owner</dt><dd>Furnace quality systems lead</dd></dl>{btn('Enter demo workspace','/demo/')}{link('Access help','/contact/')}</div></section>''')
if __name__=='__main__':
    build()
