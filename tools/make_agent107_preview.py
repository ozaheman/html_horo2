"""Patch verified Agent106 standalone without recalculating its ephemeris archive."""
import sys,re,zipfile
from pathlib import Path
base,previous,output=map(Path,sys.argv[1:])
root=Path(__file__).resolve().parents[1]
html=base.read_text(encoding='utf-8')
def tag(s):return '<script>'+re.sub(r'</script',r'<\\/script',s,flags=re.I)+'</script>'
names=['analysis/a101_feature_guide.js','analysis/a103_event_finder.js','ui/a103_event_finder_ui.js','analysis/a104_history.js','ui/a104_history_ui.js','analysis/a105_reverse_trace.js','ui/a105_reverse_ui.js','ui/a68_report_ui.js']
with zipfile.ZipFile(previous) as z:
 for rel in names:
  name='src/predictions/'+rel
  old=tag(z.read(name).decode());new=tag((root/name).read_text())
  if rel=='analysis/a103_event_finder.js':new=tag((root/'src/predictions/analysis/a107_request.js').read_text())+tag((root/'src/predictions/ui/a107_request_ui.js').read_text())+new
  if html.count(old)!=1:raise RuntimeError('Embedded script mismatch '+name+' '+str(html.count(old)))
  html=html.replace(old,new,1)
html=html.replace('v106.0.0','v107.0.0')
output.write_text(html,encoding='utf-8')
print('Standalone bytes',output.stat().st_size)
