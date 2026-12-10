(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SIM = 'DEMO · SIMULATED DATA';
  const key = 'fw.review.v1';
  const reviewer = 'R. Vale';
  const sourceDate = '2026-11-18';
  const records = {
    'FW-024': {
      title:'Check witness 618.',
      summary:'The tag could read 61B. Compare the approved requirement with actual placement, then inspect both channel assignments.',
      sources:[
        {id:'LD-024',rev:'Rev C',title:'Approved load diagram',kind:'rack',text:'Each bay requires a position-linked witness for 09:00–09:20 UTC. The approved ID in Bay A is 618.'},
        {id:'TAG-024',rev:'v1',title:'Original coupon tag',kind:'tag',text:'The final handwritten character could be B or 8. The source image alone leaves two candidate readings.'},
        {id:'PL-024',rev:'v2',title:'Independent placement record',kind:'position',text:'The placement entry records printed witness 618 at Bay A. This independent source corroborates the identity.'},
        {id:'CH-01',rev:'v1',title:'Channel 01 source export',kind:'channel',text:'The channel manifest assigns CH-01 to Bay A. The samples span 09:00–09:20 UTC.'},
        {id:'CH-02',rev:'v1',title:'Channel 02 source export',kind:'channel',text:'The manifest also assigns CH-02 to Bay A. A second trace for A still leaves Bay B without the required source.'}
      ]
    },
    'FW-025': {
      title:'Verify the time basis.',
      summary:'A candidate witness has no placement sheet. The trace clock has an unverified offset. The evidence cannot establish a bay-level match.',
      sources:[
        {id:'LD-025',rev:'Rev A',title:'Approved load requirement',kind:'rack',text:'The diagram identifies the required position and interval. The independent placement record is missing.'},
        {id:'TAG-025',rev:'v1',title:'Candidate tag',kind:'candidate',text:'A candidate ID appears on the tag. Its physical placement has not been corroborated.'},
        {id:'CH-03',rev:'v1',title:'Unaligned source trace',kind:'unknown',text:'The source clock offset is unverified. A matching curve shape cannot establish a shared time basis or a physical position.'}
      ]
    }
  };
  function fresh() {
    return {active:'FW-024',cases:Object.fromEntries(Object.keys(records).map(id=>[id,{phase:'open',source:records[id].sources[0].id,seen:[records[id].sources[0].id],events:[]}]))};
  }
  function read() {
    const initial = fresh();
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (!data || !Object.hasOwn(records,data.active)) return initial;
      for (const [id, rec] of Object.entries(records)) {
        const s = data.cases?.[id];
        const phases = id === 'FW-024' ? ['open','identity','reviewed','unresolved'] : ['open','unresolved'];
        if (!s || !phases.includes(s.phase) || !rec.sources.some(x=>x.id===s.source) || !Array.isArray(s.seen) || !Array.isArray(s.events)) return initial;
        s.seen=s.seen.filter(item=>rec.sources.some(src=>src.id===item));
        s.events=s.events.filter(item=>item && typeof item.at==='string' && typeof item.note==='string' && Number.isFinite(Date.parse(item.at)));
      }
      return data;
    } catch { return initial; }
  }
  let state = read();
  const current = () => state.cases[state.active];
  function save() { try {sessionStorage.setItem(key,JSON.stringify(state));} catch { /* Private browsing may restrict storage. */ } }
  const phaseLabels = {open:'Needs review',identity:'Identity confirmed',reviewed:'Reviewed · B held',unresolved:'Unresolved'};
  function announce(text) { $('announcement').textContent=text; }
  function event(phase,note) {
    const s=current();
    s.events.push({at:new Date().toISOString(),reviewer,from:s.phase,to:phase,note});
    s.phase=phase;save();render();announce(note);window.fwEvent('demo_decision_recorded');
  }
  function selectSource(id) {
    const s=current();s.source=id;
    if (!s.seen.includes(id)) s.seen.push(id);
    save();render();
    document.querySelector('[data-source="'+id+'"]').focus({preventScroll:true});
    window.fwEvent('source_panel_opened');
  }
  function renderSources(rec,s) {
    $('sources').replaceChildren();
    $('source-count').textContent=rec.sources.length+' items';
    for(const src of rec.sources) {
      const b=document.createElement('button');b.className='src-btn';b.type='button';
      b.dataset.source=src.id;b.setAttribute('aria-pressed',String(src.id===s.source));b.textContent=src.id;
      b.onclick=()=>selectSource(src.id);$('sources').append(b);
    }
    const src=rec.sources.find(x=>x.id===s.source);
    const art={rack:'<div class="diagram"><span>A</span><span>B</span></div><small>APPROVED BAY POSITIONS</small>',tag:'61B <small>CANDIDATES · 61B / 618</small>',position:'618 → A<small>PLACEMENT ENTRY</small>',channel:src.id+' → A<small>09:00–09:20 UTC</small>',unknown:'Δt ?<small>CLOCK OFFSET UNKNOWN</small>',candidate:'? <small>PLACEMENT UNCONFIRMED</small>'};
    $('source-detail').innerHTML='<small>'+src.id+' · '+src.rev+' · '+sourceDate+'</small><h3>'+src.title+'</h3><div class="source-art '+(src.kind==='tag'?'coupon':'')+'">'+art[src.kind]+'</div><p>'+src.text+'</p><small>'+SIM+'</small>';
  }
  const series=[[600,605,611,612,612],[602,608,614,614,615]];
  const minutes=['09:00','09:05','09:10','09:15','09:20'];
  function drawChart(unknown,selected) {
    $('clock-label').textContent=unknown?'Offset unknown':'09:00–09:20 UTC';
    if(unknown) {
      $('chart').innerHTML='<div class="clock-gap">CH-03 · Alignment pending<br><small>Verified clock offset and placement record required.</small></div>';
      $('trace-values').textContent='No time-aligned values available.';return;
    }
    const xs=[52,143,234,325,416];
    const y=t=>110-(t-598)*4;
    const paths=series.map((a,i)=>'<polyline fill="none" stroke="'+(i?'#8a595f':'#28356e')+'" stroke-width="'+(selected==='CH-0'+(i+1)?4:2.5)+'" points="'+a.map((v,k)=>xs[k]+','+y(v)).join(' ')+'"/>').join('');
    $('chart').innerHTML='<svg viewBox="0 0 454 158" role="img" aria-label="Simulated temperatures from 600 to 615 degrees Celsius. Both channels cover 09:00 to 09:20 UTC and are assigned to Bay A."><g fill="#404a70" font-family="monospace" font-size="10">'+[600,610,620].map(v=>'<path d="M48 '+y(v)+'h370" stroke="#ccc4c2"/><text x="15" y="'+(y(v)+3)+'">'+v+'</text>').join('')+minutes.map((v,i)=>'<text text-anchor="middle" x="'+xs[i]+'" y="129">'+v+'</text>').join('')+'<text x="15" y="12">°C</text><text x="50" y="149">━━ CH-01</text><text fill="#8a595f" x="143" y="149">━━ CH-02</text></g>'+paths+'</svg>';
    $('trace-values').innerHTML='<table><caption>Simulated source readings</caption><thead><tr><th>UTC</th><th>CH-01 °C</th><th>CH-02 °C</th></tr></thead><tbody>'+minutes.map((m,i)=>'<tr><td>'+m+'</td><td>'+series[0][i]+'</td><td>'+series[1][i]+'</td></tr>').join('')+'</tbody></table>';
  }
  function render() {
    const rec=records[state.active],s=current(), unknown=state.active==='FW-025';
    const reviewed=s.phase==='reviewed', confirmed=s.phase==='identity'||reviewed;
    document.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===state.active)));
    for(const [id,d] of Object.entries(state.cases)) $('queue-state-'+id.slice(-3)).textContent=phaseLabels[d.phase];
    $('case-id').textContent=state.active+' / '+phaseLabels[s.phase];$('case-heading').textContent=rec.title;$('case-summary').textContent=rec.summary;
    $('coverage').innerHTML='<article><small>Bay A</small><strong>'+(unknown?'Placement unknown':confirmed?'618 confirmed':'Identity pending')+'</strong></article><article><small>Bay B</small><strong>'+(unknown?'Coverage unresolved':reviewed?'Hold · witness missing':'No linked witness')+'</strong></article>';
    drawChart(unknown,s.source);renderSources(rec,s);
    $('finding').textContent=unknown?'The evidence is insufficient.':reviewed?'Bay A supported. Bay B held.':confirmed?'Check where the second channel belongs.':'Does the source support 618?';
    const primary=$('review-action'),hold=$('unresolved');
    primary.hidden=unknown;primary.style.display=unknown?'none':'';
    primary.textContent=reviewed?'Finding reviewed':confirmed?'Hold Bay B & mark reviewed':'Confirm witness 618';
    primary.disabled=reviewed || (confirmed ? !s.seen.includes('CH-02') : !['TAG-024','PL-024'].every(x=>s.seen.includes(x)));
    hold.disabled=s.phase==='unresolved';hold.textContent=s.phase==='unresolved'?'Saved as unresolved':reviewed?'Reopen as unresolved':'Keep unresolved';
    $('decision-help').textContent=unknown?'Keep this item open and request the placement sheet and verified clock offset.':reviewed?'The coverage record is ready to export. The batch release decision remains with the qualified engineer.':confirmed?'Inspect CH-02 in the source panel, then record the hold for Bay B.':'Inspect TAG-024 and PL-024 in the source panel. Use the independent placement record to confirm the identity.';
    $('events').replaceChildren();
    const init=document.createElement('li');init.innerHTML='<span>18 Nov 2026</span><span>Case assigned to R. Vale for coverage review.</span>';$('events').append(init);
    for(const item of s.events) {
      const row=document.createElement('li'),time=document.createElement('time'),note=document.createElement('span');
      time.dateTime=item.at;time.textContent=new Date(item.at).toISOString().slice(0,19).replace('T',' ')+' UTC';note.textContent=reviewer+' · '+item.note;
      row.append(time,note);$('events').append(row);
    }
    $('export').disabled=!reviewed;
    $('export-status').textContent=reviewed?'Export available · reviewed finding includes one hold':s.phase==='unresolved'?'Open item · reviewed export unavailable':'Review required before export';
  }
  document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{state.active=b.dataset.case;save();render();announce('Opened '+state.active);});
  $('review-action').onclick=()=>{
    if(state.active!=='FW-024'||$('review-action').disabled)return;
    if(current().phase==='identity')event('reviewed','CH-02 also belongs to Bay A. Held Bay B for missing witness evidence and marked the finding reviewed.');
    else event('identity','Confirmed 618 in Bay A using PL-024 v2 and the original tag.');
  };
  $('unresolved').onclick=()=>{
    if(current().phase==='unresolved')return;
    event('unresolved',state.active==='FW-025'?'Requested the missing placement record and verified clock offset. The item stays open.':'Kept the case open for further witness evidence. A reviewed export requires a fresh review.');
  };
  $('export').onclick=()=>{
    const s=current();if(state.active!=='FW-024'||s.phase!=='reviewed')return;
    window.fwDownload('FW-024-reviewed-simulated.json',{label:SIM,case:'FW-024',diagram:'LD-024 Rev C',recordRevision:s.events.length,reviewer,interval:'2026-11-18 09:00–09:20 UTC',positions:[{bay:'A',witness:'618',status:'Supported',sources:['PL-024 v2','CH-01 v1','CH-02 v1']},{bay:'B',status:'On hold',reason:'No linked witness for the required interval'}],sources:records['FW-024'].sources.map(x=>({id:x.id,revision:x.rev,date:sourceDate})),history:s.events,batchRelease:'Separate qualified-engineer decision'});
    $('export-status').textContent='Downloaded · Bay B hold preserved';window.fwEvent('simulated_export_completed');announce('Simulated reviewed record downloaded.');
  };
  const dialog=$('reset-dialog');$('reset').onclick=()=>dialog.showModal();$('cancel-reset').onclick=()=>dialog.close();
  $('confirm-reset').onclick=()=>{state=fresh();save();render();dialog.close();announce('Both simulated cases restored.');};
  render();window.fwEvent('demo_opened');
})();
