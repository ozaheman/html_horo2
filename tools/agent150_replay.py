"""Reused user records only; no predictive accuracy claim.
Fixed topic house per event; assess top-score tie membership and exposure."""
import datetime as dt,json
from pathlib import Path
base=Path(__file__).resolve().parents[1]
p=json.loads((base/'docs/agent150/tajika_samples.json').read_text())
events=[
 ('Native A','Civil marriage','2010-06-01',5.5,7,'Reported'),
 ('Native A','Wedding','2010-11-18',5.5,7,'Reported'),
 ('Native B','Wedding','2010-11-18',5.5,7,'Same shared event; comparison only'),
 ('Native A','First vehicle purchase','2013-05-13',5.5,4,'Reported'),
 ('Native A','Childbirth','2015-07-13',5.5,5,'Record only'),
 ('Native A','Business registration','2025-06-25',4,10,'Proxy for enterprise launch'),
 ('Native A','Company registration','2026-01-26',4,10,'Proxy for enterprise launch'),
]
out=[]
for name,event,date,off,h,quality in events:
 t=(dt.datetime.fromisoformat(date+'T12:00:00').replace(tzinfo=dt.timezone(dt.timedelta(hours=off))).timestamp()*1000)
 profile=next(a for a in p if a['name']==name)
 y=next((a for a in profile['years'] if a['start']<=t<a['end']),None)
 if not y: out.append(dict(name=name,event=event,date=date,status='unavailable'));continue
 a=y['tajika150'];m=next(x for x in a['months'] if x['start']<=t<x['end']);r=a['ranking'][h-1];vals=[x['houses'][h-1]['score'] for x in a['months']];score=m['houses'][h-1]['score'];duration=sum(a['months'][i-1]['end']-a['months'][i-1]['start'] for i in r['strong'])/(y['end']-y['start']);out.append(dict(name=name,event=event,date=date,quality=quality,solarYear=y['year'],house=h,month=m['index'],score=score,max=r['max'],min=r['min'],top=score==r['max'],topMonths=r['strong'],topExposure=duration,rank=1+sum(x>score for x in vals),ties=sum(x==score for x in vals),allTied=r['same']))
path=base/'docs/agent150/reused_event_replay.json';path.write_text(json.dumps({'protocol':'Date-only local noon. Fixed H7 marriage, H4 vehicle, H5 child, H10 company registration. Reused user dates, not an independent or prospective test. Same month evidence for all days; no event-free controls; top-month exposure denominator is solar-year duration. Reported birth city offsets used for chart, event location offset used for local noon. No production gates changed.','records':out},indent=2))
for a in out: print(a['event'],a['name'],a.get('month'),a.get('score'),a.get('max'),a.get('top'),round(a.get('topExposure',0)*100,1))
