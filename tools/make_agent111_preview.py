"""Patch verified Agent110 standalone without recalculating its ephemeris archive."""
import sys,re,zipfile
from pathlib import Path
base,previous,output,annual_path=map(Path,sys.argv[1:])
root=Path(__file__).resolve().parents[1]
html=base.read_text(encoding='utf-8')
def tag(s):return '<script>'+re.sub(r'</script',r'<\\/script',s,flags=re.I)+'</script>'
names=['analysis/a101_feature_guide.js','analysis/a103_event_finder.js','ui/a103_event_finder_ui.js','ui/a104_history_ui.js','ui/a68_report_ui.js']
with zipfile.ZipFile(previous) as z:
 for rel in names:
  name='src/predictions/'+rel
  old=tag(z.read(name).decode());new=tag((root/name).read_text())
  if rel=='analysis/a103_event_finder.js':new=tag((root/'src/predictions/analysis/a111_future_archive.js').read_text())+tag((root/'src/predictions/analysis/a111_calibration.js').read_text())+tag((root/'src/predictions/ui/a111_calibration_ui.js').read_text())+tag((root/'src/predictions/analysis/a111_pilot.js').read_text())+new
  if html.count(old)!=1:raise RuntimeError('Embedded script mismatch '+name+' '+str(html.count(old)))
  html=html.replace(old,new,1)
html=html.replace('v110.0.0','v111.0.0')
# Replace only the annual archive within the two prepared report objects; preserve all other calculated values.
import json
annual={a['name']:a for a in json.loads(annual_path.read_text())}
start=html.index('const a68Reports=')+len('const a68Reports=')
reports,size=json.JSONDecoder().raw_decode(html[start:])
for r in reports:
 a=annual[r['name']]
 assert a['at']==r['at']
 r['a105Annual']=a['a105Annual']
html=html[:start]+json.dumps(reports,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')+html[start+size:]

output.write_text(html,encoding='utf-8')
print('Standalone bytes',output.stat().st_size)
