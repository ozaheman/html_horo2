"""Build Agent105 standalone by applying known source changes to the verified Agent104 base."""
import sys,re,json,zipfile
from pathlib import Path
base,previous,fixture,output=map(Path,sys.argv[1:])
root=Path(__file__).resolve().parents[1]
html=base.read_text(encoding='utf-8')
def tag(source):
    return '<script>'+re.sub(r'</script',r'<\\/script',source,flags=re.I)+'</script>'
replacements=['src/predictions/analysis/a101_feature_guide.js','src/predictions/analysis/a68_report.js','src/predictions/ui/a68_report_ui.js','src/predictions/ui/a104_history_ui.js']
with zipfile.ZipFile(previous) as z:
    for name in replacements:
        old=tag(z.read(name).decode())
        new=tag((root/name).read_text())
        if name.endswith('a104_history_ui.js'):
            new=tag((root/'src/predictions/analysis/a105_reverse_trace.js').read_text())+tag((root/'src/predictions/ui/a105_reverse_ui.js').read_text())+new
        if html.count(old)!=1:
            raise RuntimeError('Embedded script does not match previous ZIP: '+name+' '+str(html.count(old)))
        html=html.replace(old,new,1)
a=html.index('const a68Reports=')+len('const a68Reports=')
_,n=json.JSONDecoder().raw_decode(html[a:])
data=json.loads(fixture.read_text())
html=html[:a]+json.dumps(data,separators=(',',':'),ensure_ascii=False).replace('<','\\u003c')+html[a+n:]
html=html.replace('v104.0.0','v105.0.0')
output.write_text(html,encoding='utf-8')
print('Standalone bytes',output.stat().st_size)
