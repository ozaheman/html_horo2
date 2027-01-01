from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'docs/agent162/Proof_of_Concept.html').read_text()
s=s.replace('Natal promise gate laboratory · Jyotish v162','Global Index SBC & business timing · Jyotish v163').replace('JYOTISH RESEARCH · VERSION 162.0.0','JYOTISH RESEARCH · VERSION 163.0.0').replace('Natal promise &amp; Dasha gate laboratory','Global index SBC &amp; business timing').replace('Compare independent CSL, NL, SL and SSL evidence, then the MD eligibility and cumulative AD/PD/SD conditions. Both native charts, previous differentiation and chronological calendar preserved.','Compare five index inception charts, daily Vedha observations and business stage timing. Earlier native promise, differentiation and calendar tools remain below.')
s=s.replace('<div><b>27</b>Fixed diagnostic recipes</div><div><b>182</b>Historical endpoints</div><div><b>13</b>New source-linked endpoints</div><div><b>143</b>New case clock scenarios</div>','<div><b>5</b>Index inception charts</div><div><b>3,650</b>Index day observations</div><div><b>9</b>Business / career stages</div><div><b>15</b>Stage replay endpoints</div>')
key='<div id="gates" style="background:white;border-radius:12px"></div>'
assert key in s
s=s.replace(key,'<div id="indexSBC" style="background:white;border-radius:12px"></div><div id="bizStages" style="background:white;border-radius:12px"></div><details><summary>Open Agent162 natal promise laboratory</summary>'+key+'</details>')
# Preserve previous exact archived samples; index archive uses independently calculated foundation and transit positions.
files=('src/core/sarvatobhadra_engine.js','src/core/a163_index_sbc.js','src/predictions/ui/a163_index_sbc_ui.js','src/predictions/analysis/a163_business_timing.js','src/predictions/analysis/a163_business_benchmark_data.js')
scripts=''.join('<script>\n'+(root/f).read_text().replace('</script','<\\/script')+'\n</script>\n' for f in files)
scripts+='<script>\nconst a163IndexArchive='+ (root/'docs/agent163/index_archive.json').read_text()+';\nAGENT163_INDEX_UI.mount(document.getElementById("indexSBC"),{archive:a163IndexArchive,date:"2027-01-01"});\nAGENT163_BUSINESS.mount(document.getElementById("bizStages"),profiles.map(data=>({data,provider:t=>transitArchive[t]||null})));\n</script>\n'
i=s.rindex('</body>')
(root/'docs/agent163/Proof_of_Concept.html').write_text(s[:i]+scripts+s[i:])
