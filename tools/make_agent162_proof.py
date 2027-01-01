from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'docs/agent161/Proof_of_Concept.html').read_text()
s=s.replace('<title>Event differentiation · Jyotish v161</title>','<title>Natal promise gate laboratory · Jyotish v162</title>').replace('JYOTISH RESEARCH · VERSION 161.0.0','JYOTISH RESEARCH · VERSION 162.0.0').replace('<h1>Which event does the chart support?</h1>','<h1>Natal promise &amp; Dasha gate laboratory</h1>').replace('Compare similar KP and BNN event signatures on both native charts, with separate Dasha, Varga and transit evidence.','Compare independent CSL, NL, SL and SSL evidence, then the MD eligibility and cumulative AD/PD/SD conditions. Both native charts, previous differentiation and chronological calendar preserved.')
s=s.replace('<div><b>9</b>Rival event groups</div><div><b>5</b>Fixed comparison recipes</div><div><b>168</b>Replayed endpoints (5 new)</div><div><b>12</b>Previously supplied native records</div>','<div><b>27</b>Fixed diagnostic recipes</div><div><b>182</b>Historical endpoints</div><div><b>13</b>New source-linked endpoints</div><div><b>143</b>New case clock scenarios</div>')
key='<div id="differentiate" style="background:white;border-radius:12px"></div>'
assert key in s
s=s.replace(key,'<div id="gates" style="background:white;border-radius:12px"></div><details><summary style="font-weight:700;cursor:pointer;padding:12px">Open Agent161 event differentiation</summary>'+key+'</details>')
i=s.rindex('</body>')
scripts=''.join('<script>\n'+(root/'src/predictions/analysis'/f).read_text().replace('</script','<\\/script')+'\n</script>\n' for f in ('a162_promise_gate.js','a162_benchmark_data.js'))
scripts+='<script>\nconst agent162Host=document.getElementById("gates");AGENT162_GATE.mount(agent162Host,profiles.map(data=>({data})));const q162=k=>agent162Host.querySelector(\'[data-a162="'+ "'+k+'" +'"]\');q162("from").value="2025-01-01";q162("to").value="2027-12-31";q162("run").click();\n</script>\n'
(root/'docs/agent162/Proof_of_Concept.html').write_text(s[:i]+scripts+s[i:])
