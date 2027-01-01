from pathlib import Path
r=Path(__file__).resolve().parents[1]
s=(r/'docs/agent163/Proof_of_Concept.html').read_text()
s=s.replace('Global Index SBC & business timing · Jyotish v163','Historical Market SBC & business timing · Jyotish v164').replace('JYOTISH RESEARCH · VERSION 163.0.0','JYOTISH RESEARCH · VERSION 164.0.0').replace('Global index SBC &amp; business timing','Historical market SBC &amp; business timing').replace('<div><b>3,650</b>Index day observations</div><div><b>9</b>Business / career stages</div><div><b>15</b>Stage replay endpoints</div>','<div><b>110</b>Published price sessions</div><div><b>18</b>Sector hypotheses</div><div><b>16</b>Business / career stages</div>')
def tag(f): return '<script>\n'+(r/f).read_text().replace('</script','<\\/script')+'\n</script>\n'
# Replace original embedded UI and stage engine with current versions.
for marker,f in [('/* Agent163: original responsive index research panel','src/predictions/ui/a163_index_sbc_ui.js'),('/* Agent163: stage-specific research comparisons','src/predictions/analysis/a163_business_timing.js')]:
    i=s.index(marker);a=s.rindex('<script>',0,i);b=s.index('</script>',i)+len('</script>');s=s[:a]+tag(f)+s[b:]
i=s.index('<script>\nconst a163IndexArchive=')
scripts=''.join(tag(f) for f in ['src/core/a164_market_research.js','src/core/a164_market_data.js','src/predictions/ui/a164_market_research_ui.js','src/predictions/analysis/a164_business_precision.js','src/predictions/analysis/a164_business_benchmark_data.js'])
s=s[:i]+scripts+s[i:]
key='AGENT163_INDEX_UI.mount(document.getElementById("indexSBC")'
i=s.index(key)
s=s[:i]+'const a164PastArchive='+ (r/'docs/agent164/index_past_archive.json').read_text()+';\nfor(const [z,d] of Object.entries(a164PastArchive.transits))Object.assign(a163IndexArchive.transits[z],d);\nfor(const [id,d] of Object.entries(a164PastArchive.dashas))Object.assign(a163IndexArchive.dashas[id],d);\n'+s[i:]
s=s.replace('AGENT163_BUSINESS.mount(document.getElementById("bizStages")','AGENT164_BUSINESS.mount(document.getElementById("bizStages")')
(r/'docs/agent164/Proof_of_Concept.html').write_text(s)
