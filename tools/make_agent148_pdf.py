"""Print edition of Agent148. Generate from the two-profile Swiss test snapshot."""
import json,sys,datetime as dt
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
base=Path(__file__).resolve().parents[1]
j=json.loads((base/'docs/agent148/lifetime_samples.json').read_text())[0]
m=j['base'];out=Path(sys.argv[1])
F=Path('/usr/share/fonts/truetype/artifacts')
for name,f in [('Body','carlito/Carlito_400Regular.ttf'),('Bold','carlito/Carlito_700Bold.ttf'),('Display','bodoni-moda/BodoniModa_400Regular.ttf')]:pdfmetrics.registerFont(TTFont(name,str(F/f)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
ink=colors.HexColor('#273736');teal=colors.HexColor('#17665c');muted=colors.HexColor('#556763');pale=colors.HexColor('#eef4f1')
tonecolors={'supportive':'#116245','challenging':'#9a312b','mixed':'#926012','neutral':'#52636d','undetermined':'#52636d'}
styles={}
for name,font,size,lead,col,after in [('title','Display',34,38,ink,15),('h1','Display',24,28,teal,10),('h2','Bold',14,17,teal,6),('h3','Bold',11,13,ink,3),('body','Body',10.5,13,ink,6),('small','Body',9.1,11.4,muted,5),('year','Body',9.2,11.25,ink,3.2),('cell','Body',9,10.8,ink,0),('head','Bold',9,10.8,colors.white,0)]:
 styles[name]=ParagraphStyle(name,fontName=font,fontSize=size,leading=lead,textColor=col,spaceAfter=after,keepWithNext=name in ('h1','h2','h3','title'))
story=[]
def P(t,sty='body',rich=False):return Paragraph(str(t) if rich else escape(str(t)),styles[sty])
def p(t,sty='body',rich=False):story.append(P(t,sty,rich))
def page():story.append(PageBreak())
def fmt(x,t=False):return (dt.datetime.fromtimestamp(x/1000,dt.timezone.utc)+dt.timedelta(hours=j['birth']['offset'])).strftime('%d %b %Y %H:%M' if t else '%d %b %Y')
def rng(x,t=False):return fmt(x['start'],t)+' - '+fmt(x['end'],t)
def L(x):return ', '.join(map(str,x)) if x else 'none'
def H(x):return ', '.join('H'+str(v) for v in x) if x else ('none' if x==[] else 'unavailable')
def val(x):return f'{x:.2f}' if isinstance(x,(int,float)) else '—'
def yes(x):return 'met' if x is True else 'not met' if x is False else 'unavailable'
def badge(t):return '<font color="'+tonecolors.get(t,'#52636d')+'"><b>'+escape(t.capitalize())+'</b></font>'
def table(head,rows,widths,compact=False):
 t=Table([[P(v,'head') for v in head]]+[[P(v,'cell') for v in r] for r in rows],colWidths=widths,repeatRows=1)
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,pale]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),3 if compact else 4.5),('BOTTOMPADDING',(0,0),(-1,-1),3 if compact else 4.5),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5)]));story.append(t);story.append(Spacer(1,7))
def ranks(x):return '; '.join(y['lord']+' '+rng(y)+' ('+f"{y['net']:+d}"+')' for y in x) or 'No qualifying period'
p('VEDIC JYOTISH ENGINE / AGENT148','small')
p('Complete lifetime Phaladesh','title')
p('Hemanshu • Native A','h2')
p('7 October 1977, 23:45, Mumbai, India (IST). Swiss Ephemeris, Lahiri sidereal, mean nodes. Selected-date reference: '+fmt(m['reference'],True)+' IST.')
p('Natal strength, 12 Bhavas and Dasha resultants','h1')
p('The report integrates actual partial classical Shadbala components with natal house analysis, separate Mahadasha and Antardasha phases, and all 120 solar-year chapters from birth to age 120. A strong planet may support or compete with a particular house; capacity is not a promise of favorable outcomes.')
p('Reading the results','h2')
p('Supportive (green), challenging (red), mixed (amber), neutral or unavailable (grey). These labels describe traditional rule evidence, not empirical event probabilities. A date range indicates a calculated Dasha or solar year, not a guaranteed event. A full Shadbala ratio is unavailable where components or certification are missing.')
p('Professional and business themes','h2')
p('Profession shortlist: '+L(m['typeSummary']['profession'])+'. Business shortlist: '+L(m['typeSummary']['business'])+'. These are traditional categories, not a vocational assessment.')
p('Current period','h2')
p('MD / AD / PD / SD: '+L(m['current']['lords'])+'. Current SD interval: '+rng(m['current'],True)+'.')
p('Contents','h2')
p('House overview • Planetary strength audit • 12 natal chapters • Mahadasha phases and yoga context • Event and news evidence • Annual chapters (1977–2096) • Independent retrospective validation.')
p('Optional traditional practices: prayer, meditation and charity within one’s means. For actual medical, legal, security or financial decisions use relevant evidence and qualified advice. No prediction of death, theft, criminal culpability, illness, lottery winners or investment outcomes.')
page()
p('The 12 Bhavas at a glance','h1')
table(['House / life area','Natal evidence','Lord / placement','SAV','Current period evidence'],[[f"H{h['house']}  {h['title']}",h['tone'],h['lord']+' / H'+str(h['lordHouse']),str(h['sav']),h['current']['tone']] for h in m['houses']],[218,69,88,40,92])
p('H3, H6, H8 and H12: context rather than universal harm','h2')
for h in m['houses']:
 if h['special']:p(f"H{h['house']} — {h['special']['good']} {h['special']['bad']}")
p('SAV is the classical raw sign-level total, not a probability. Compare house-level evidence and specific activity groups separately.','small')
page()
p('Shadbala • seven classical grahas','h1')
p('All values in virupas (60 virupas = 1 rupa). Sthana, Dig, Kala subtotal, Cheshta, Naisargika and a Drik screen are shown separately. The minimum is a reference for a certified classical total only. Do not compare an incomplete subtotal to it.')
table(['Graha','Sthana','Dig','Kala','Cheshta','Naisargika','Drik screen','Min.','Ratio'],[[g['g'],val(g['components']['sthana']),val(g['components']['dig']),val(g['components']['kala']),val(g['components']['cheshta']),val(g['components']['naisargika']),val(g['components']['drik']),val(g['required']),val(g['fullRatio'])] for g in m['strength'] if g['applicable']],[61,58,48,56,58,62,62,52,50],True)
for g in m['strength']:
 if g['applicable']:
  c=g['condition'];p(g['g']+': '+c['dignity']+'; '+c['nature']+'; '+c['motion']['label']+'. Kala '+str(g['kalaKnown'])+'/9. Functional supportive '+H(c['functional']['support'])+'; competing '+H(c['functional']['challenge'])+'. '+('Cheshta not calculated. ' if g['components']['cheshta'] is None else '')+'Full total not certified.','small')
p('Rahu and Ketu are not included in the seven-planet classical six-fold strength total. Interpret their natal placement and significator relationships independently.','small')
for h in m['houses']:
 page();p(f"H{h['house']} • {h['title']}",'h1')
 p('Natal direction: '+badge(h['tone'])+' | Current period direction: '+badge(h['current']['tone']),'body',True)
 p(f"{h['sign']} on the house; {h['lord']} is placed in H{h['lordHouse']}. Occupants: {L(h['occupants'])}. Incoming drishti: {L([a['planet']+' ('+a['tone']+')' for a in h['aspects']])}. Natural karakas: {L(h['karakas'])}. Bhavat Bhavam H{h['bb']}; raw SAV {h['sav']}.")
 p('Constructive themes: '+h['positive']+'. Competing themes: '+h['negative']+'.')
 if h['special']:p(h['special']['good']+' '+h['special']['bad'])
 p('Planetary strength and reason','h2');p(h['sh']['text'])
 p('Natal evidence: '+L([x['source']+': '+x['detail'] for x in h['factors']])+'.','small')
 k=h['kp'];p(f"KP cusp sub-lord: {k['csl']}. CSL {H(k['CSL'])}; NL {H(k['NL'])}; SL {H(k['SL'])}; SSL {H(k['SSL'])}. Independent layers do not automatically establish a promise.")
 table(['Varga','House sign','Lord placement','Dignity'],[[f"D{x['d']}",x['sign'],f"{x['lord']} / H{x['lordHouse']}",x['dignity']] for x in h['divisions']],[64,125,158,160],True)
 p('Strongest and weakest classical link periods','h2')
 p('Supportive MD: '+ranks(h['md']['strong'])+'. Challenging MD: '+ranks(h['md']['weak'])+'.','small')
 p('Supportive MD/AD: '+ranks(h['ad']['strong'])+'. Challenging MD/AD: '+ranks(h['ad']['weak'])+'.','small')
 p('Current: '+h['current']['text'],'small')
 p('Practical consideration: '+h['practical'],'small')
for md in m['md']:
 page();p(md['lord']+' Mahadasha','h1');p(rng(md,True),'h3')
 g=next(x for x in m['strength'] if x['g']==md['lord']);p(g['description'])
 p('House-wise Dasha resultant','h2')
 table(['House','Evidence','Supporting / competing grahas'],[[f"H{x['house']} {m['houses'][x['house']-1]['title']}",x['tone'],L(x['support'])+' / '+L(x['competition'])] for x in md['houses']],[270,85,152],True)
 p('Activated natal yoga participants','h2')
 p(L([x['title']+' ('+L(x['active'])+'); '+L(x['cautions']) for x in md['yoga']]) or 'No matched yoga participants in this phase.','small')
 p('Antardasha sub-periods','h2')
 p('; '.join(a['lord'].split(' / ')[-1]+' '+rng(a) for a in m['ad'] if a['start']>=md['start'] and a['end']<=md['end'])+'.','small')
 p('Activation means a natal matched participant is a Dasha lord; cancellation/mitigation and contradictory house ownership remain separate. No event outcome is guaranteed.','small')
page()
p('Event overview • selected date','h1');p('This table shows the production rule gates without modifying them. Favorable/supportive points and competing points are rule-based terms, not probabilities. Record-only activities have no timing gate.')
for start in range(0,len(m['events']),24):
 if start:page();p('Event overview (continued)','h1')
 table(['Activity','Core','Natal','MD','SD','Production','+ / −'],[[e['label'],H(e.get('core')),yes(e.get('strict')) if e['category']!='record' else 'record',yes(e['gate']['md']) if e['gate'] else '—',yes(e['gate']['complete']) if e['gate'] else '—',yes(e['gate']['production']) if e['gate'] else '—',str(e['gate']['positive'])+' / '+str(e['gate']['penalty']) if e['gate'] else '—'] for e in m['events'][start:start+24]],[163,73,60,48,48,65,50],True)
page();p('News, security and windfall themes','h1')
for e in m['context']:
 p(e['label'],'h2');p(e['text']+' Group '+H(e['core'])+'. Natal CSL '+str(e['csl'])+'. '+', '.join(k+' '+H(v) for k,v in e['layers'].items())+'.','small')
 if e['current']:p('Current exploratory SL coverage '+H(e['current']['covered'])+'; missing '+H(e['current']['missing'])+'. MD minimum '+yes(e['current']['md'])+'. Not a news forecast.','small')
p('H8 natal aspects: '+L([a['planet']+' ('+a['tone']+')' for a in m['houses'][7]['aspects']])+'. H8 alone, or even H2/H5/H8/H11 combined, cannot predict prize draws, theft or other unexpected events.','small')
# One compact year chapter per page; exact AD intervals plus midpoint context.
for y in j['years']:
 page();p(f"{y['year']}–{y['year']+1}  •  Solar age {y['age']}",'h1')
 if y['status']!='calculated':p(y['reason']);continue
 p(rng(y,True)+' IST | Muntha H'+str(y['muntha']['house'])+' | Annual lord (heuristic): '+str(y['yearLord'])+'.','small')
 p('MD/AD overlap: '+'; '.join(s['lord']+' ('+rng(s)+')' for s in y['segments'])+'.','small')
 p('Midpoint '+fmt(y['mid'])+': natal '+L(y['natal'])+'; Mudda '+(y['mudda']['lord']+' H'+str(y['mudda']['house']) if y['mudda'] else 'unavailable')+'; Chara '+(str(y['chara']['sign']) if y['chara'] else 'unavailable (first cycle only)')+'.','small')
 table(['Gochar','Sign','Lagna/Moon H','BAV','SAV'],[[x['g'],x['sign'],f"{x['house']}/{x['moonHouse']}",str(x['bav']) if x['bav'] is not None else '—',str(x['sav']) if x['sav'] is not None else '—'] for x in (y['gochar'] or [])],[89,132,126,80,80],True)
 for x in y['houses']:
  h=m['houses'][x['house']-1];d=x['days']
  a='';b=''
  if d['supportive']+d['mixed']>0:a=h['positive']+'. '
  if d['challenging']+d['mixed']>0:b=h['negative']+'. '
  if not a and not b:a='No directional classical link, or incomplete evidence. '
  contact='Contacts: '+(L(x['slow']) if x['slow'] is not None else 'unavailable')+'; BNN '+(L(x['bnn'][:1]) if x['bnn'] is not None else 'unavailable')+'.'
  kp=L([z['g'] for z in (x['kp'] or []) if z['K']['SL'] is True])
  dv=L([f"D{v['d']} "+'/'.join('H'+str(t['house']) for t in v['rows']) for v in x['division'][:2]])
  p(f"<b>H{x['house']} {escape(h['title'])}</b> · {badge(x['tone'])}. "+escape(a+b+contact+' SL: '+kp+'; '+dv+'.'),'year',True)
 p('The annual contacts are sampled at midpoint only. At most two topic-varga examples per house are printed here; the app shows the full relevant set. The indicator does not predict a particular event.','small')
page();p('Independent retrospective validation','h1')
v=json.loads((base/'docs/agent148/validation/study.json').read_text());ev,pre=v['records']
p('Jessica Biel: wedding date 19 Oct 2012. Reported AA birth data. Sixteen fixed existing methods tested using noon of each local date in the event year; prior 2011 comparison is not a verified event-free period. Date was known to the investigator, but daily candidates were archived before scoring.')
table(['Fixed method','Actual day','2012 flagged days','2011 flagged days'],[[k,'Matched' if z['hit'] else 'Missed',ev['methods'][k]['met'],pre['methods'][k]['met']] for k,z in ev['result'].items()],[200,98,105,104],True)
p('The strict production route missed the wedding date. Methods with very broad coverage have low timing specificity. No event probability, accuracy rank or revised weighting is justified by one case.')
p('Birth source: https://www.astro.com/astro-databank/Biel%2C_Jessica','small')
p('Wedding source: https://globalnews.ca/news/299104/jessica-biel-and-justin-timberlake-marry-in-private-ceremony-in-italy/','small')
def footer(c,doc):
 c.setStrokeColor(teal);c.setLineWidth(.5);c.line(44,38,A4[0]-44,38);c.setFont('Body',8);c.setFillColor(muted);c.drawString(44,27,'VEDIC JYOTISH  •  AGENT148  /  HEMANSHU');c.drawRightString(A4[0]-44,27,str(doc.page))
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=44,rightMargin=44,topMargin=37,bottomMargin=48,title='Complete lifetime Phaladesh - Hemanshu',author='Vedic Jyotish Engine').build(story,onFirstPage=footer,onLaterPages=footer)
