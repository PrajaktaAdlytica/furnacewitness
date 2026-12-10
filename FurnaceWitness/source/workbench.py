def demo():
    return '''<section class="workbench">
<div class="bench-title"><div><span class="kicker">North Kiln Thermal Services · Sample account</span><h1>Witness Review</h1></div><span class="demo-stamp">DEMO · SIMULATED DATA</span></div>
<div class="bench-layout">
<aside class="queue"><h2>Review queue</h2><button data-case="FW-024" aria-pressed="true"><b>FW-024</b><span>Ambiguous witness identity</span><small id="queue-state-024">Needs review</small></button><button data-case="FW-025" aria-pressed="false"><b>FW-025</b><span>Unknown clock offset</span><small id="queue-state-025">Needs review</small></button><details class="account-info"><summary>Sample account</summary><p>Buyer: quality director. Data owner: furnace quality systems lead. Review owner: R. Vale. Baseline: manual specialist review with source exports. Scope: 40 closed loads. Next action: agree scoring and obtain sample authorization.</p></details></aside>
<section class="work-area" aria-label="Selected case"><div class="case-title"><span class="kicker" id="case-id">FW-024</span><h2 id="case-heading">Check witness 618.</h2><p id="case-summary"></p></div>
<div class="coverage" id="coverage"></div>
<div class="trace-box"><div class="between"><b>Witness traces</b><small id="clock-label"></small></div><div id="chart"></div><details><summary>Trace values</summary><div id="trace-values"></div></details></div>
<section class="decision"><span class="kicker">Reviewer action · R. Vale</span><h3 id="finding"></h3><p id="decision-help"></p><div class="actions"><button type="button" id="review-action" class="btn solid"></button><button type="button" id="unresolved" class="btn outline">Keep unresolved</button></div></section></section>
<aside class="source-panel" aria-label="Source panel"><div class="between"><h2>Source panel</h2><small id="source-count"></small></div><div id="sources"></div><section id="source-detail" aria-live="polite"></section></aside></div>
<section class="history"><div><span class="kicker">Decision history</span><h2>Review record</h2></div><ol id="events"></ol><div class="export-row"><span id="export-status"></span><button type="button" id="export" class="btn solid">Export reviewed record ↗</button></div></section>
<div class="bench-foot"><button class="text-button" id="reset" type="button">Reset simulated cases</button><a class="text-link" href="/pilot/#request">Discuss a paid pilot ↗</a></div>
<p id="announcement" class="sr" role="status" aria-live="polite"></p>
<dialog id="reset-dialog"><h2>Reset this demo?</h2><p>Restore both fictional cases and clear the local review history.</p><div class="actions"><button class="btn outline" id="cancel-reset">Keep decisions</button><button class="btn solid" id="confirm-reset">Reset cases</button></div></dialog>
</section><script defer src="/assets/demo.js"></script>'''
