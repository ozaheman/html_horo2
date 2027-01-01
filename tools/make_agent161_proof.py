from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
# Build a new version from Agent160's unchanged source; avoid overwriting the uploaded revision.
src=root/'docs/agent160/Proof_of_Concept.html'
s=src.read_text()
s=s.replace('<title>Chronological life-event calendar · Jyotish v160</title>','<title>Event differentiation · Jyotish v161</title>')
s=s.replace('JYOTISH RESEARCH · VERSION 160.0.0','JYOTISH RESEARCH · VERSION 161.0.0').replace('<h1>Automatic chronological life-event calendar</h1>','<h1>Which event does the chart support?</h1>').replace('Two native charts · past and future Dasha intervals · alternative-family comparison · historical replay with explicit misses.','Compare similar KP and BNN event signatures on both native charts, with separate Dasha, Varga and transit evidence.')
s=s.replace('<div><b>68</b>Event families (87 timed variants)</div><div><b>164</b>Prior source-linked endpoints replayed</div><div><b>12</b>Previously supplied native records</div><div><b>6</b>Fixed KP pathways compared</div>','<div><b>9</b>Rival event groups</div><div><b>5</b>Fixed comparison recipes</div><div><b>168</b>Replayed endpoints (5 new)</div><div><b>12</b>Previously supplied native records</div>')
s=s.replace('<div id="host"></div>','<div id="differentiate" style="background:white;border-radius:12px"></div><details><summary style="font-weight:700;cursor:pointer;padding:12px">Open previous chronological life calendar v160</summary><div id="host"></div></details>')
i=s.rindex('</body>')
scripts=''.join('<script>\n'+(root/'src/predictions/analysis'/f).read_text().replace('</script','<\\/script')+'\n</script>\n' for f in ['a161_event_discrimination.js','a161_benchmark_data.js'])
scripts+='<script>\nconst agent161Host=document.getElementById("differentiate"); AGENT161_DISCRIM.mount(agent161Host,profiles.map((data,i)=>({data,provider:t=>transitArchive[t]||null,annual:t=>annual(i,t),sampleTimes:times})));const q161=k=>agent161Host.querySelector(\'[data-a161="\'+k+\'"]\');q161("from").value="2025-01-01";q161("to").value="2027-12-31";q161("run").click();\n</script>\n'
s=s[:i]+scripts+s[i:]
(root/'docs/agent161/Proof_of_Concept.html').write_text(s)
