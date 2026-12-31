"""Print edition of Agent149. Generate from the two-profile Swiss test snapshot."""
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
j=json.loads((base/'docs/agent149/lifetime_samples.json').read_text())[0]
m=j['base'];out=Path(sys.argv[1])
F=Path('/usr/share/fonts/truetype/artifacts')
for name,f in [('Body','carlito/Carlito_400Regular.ttf'),('Bold','carlito/Carlito_700Bold.ttf'),('Display','bodoni-moda/BodoniModa_400Regular.ttf')]:pdfmetrics.registerFont(TTFont(name,str(F/f)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
ink=colors.HexColor('#273736');teal=colors.HexColor('#17665c');muted=colors.HexColor('#556763');pale=colors.HexColor('#eef4f1')
tonecolors={'supportive':'#116245','challenging':'#9a312b','mixed':'#926012','neutral':'#52636d','undetermined':'#52636d'}
styles={}
for name,font,size,lead,col,after in [('title','Display',34,38,ink,15),('h1','Display',24,28,teal,10),('h2','Bold',14,17,teal,6),('h3','Bold',11,13,ink,3),('body','Body',10.5,13,ink,6),('small','Body',9.1,11.4,muted,5),('year','Body',9.1,11.1,ink,2.7),('cell','Body',9,10.8,ink,0),('head','Bold',9,10.8,colors.white,0)]:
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
p('VEDIC JYOTISH ENGINE / AGENT149','small')
p('Age-aware lifetime Phaladesh','title')
p('Hemanshu • Native A','h2')
p('7 October 1977, 23:45, Mumbai, India (IST). Swiss Ephemeris, Lahiri sidereal, mean nodes. Selected-date reference: '+fmt(m['reference'],True)+' IST.')
p('Natal strength, body features and age-aware Varshaphala','h1')
p('The report integrates actual partial classical Shadbala components with natal house analysis, separate Mahadasha and Antardasha phases, and all 120 solar-year chapters from birth to age 120. A strong planet may support or compete with a particular house; capacity is not a promise of favorable outcomes.')
p('Reading the results','h2')
p('Supportive (green), challenging (red), mixed (amber), neutral or unavailable (grey). These labels describe traditional rule evidence, not empirical event probabilities. A date range indicates a calculated Dasha or solar year, not a guaranteed event. The age-stage lens prioritizes age-relevant life themes without assuming relationships, particular events or survival to any age. A full Shadbala ratio is unavailable where components or certification are missing.')
p('Professional and business themes','h2')
p('Profession shortlist: '+L(m['typeSummary']['profession'])+'. Business shortlist: '+L(m['typeSummary']['business'])+'. These are traditional categories, not a vocational assessment.')
p('Current period','h2')
p('MD / AD / PD / SD: '+L(m['current']['lords'])+'. Current SD interval: '+rng(m['current'],True)+'.')
p('Contents','h2')
p('House overview • Planetary strength audit • 12 natal chapters • Mahadasha phases and yoga context • Event and news evidence • 120 age-aware annual chapters (1977–2096), each with a period and relationship companion page • Independent retrospective validation.')
p('Optional traditional practices: prayer, meditation and charity within one’s means. For actual medical, legal, security or financial decisions use relevant evidence and qualified advice. No prediction of death, theft, criminal culpability, illness, lottery winners or investment outcomes.')
page()
p('Life-stage reading method','h1')
p('The age boundaries are editorial and use completed solar age, not absolute predictions. Exact return dates and the existing Mudda convention supply annual context.')
table(['Completed ages','Life-stage focus'],[[str(x['ageContext']['min'])+' to <'+str(x['ageContext']['max']),x['ageContext']['stage']] for x in j['years'] if x['age']==x['ageContext']['min']],[145,362],True)
p('Annual reading: annual Lagna sets the 12 house signs and lords. Examine the house lord’s dignity, actual annual occupants and a fixed 5-degree angular contact screen (60/120 degrees supportive; 90/180 competing; conjunction neutral). Muntha, Muntha lord and heuristic year lord identify emphasized topics. Annual and natal evidence are separate. Each listed Mudda period is an actual annual interval linked by house lord or occupant; its intersection with natal MD/AD is shown without guaranteeing an event.')
p('Family relationships are conditional. A derived house counts inclusively from its relationship anchor; alternate traditions exist. No timing of illness, death, fertility, litigation or prize outcomes. Separate care, continuity and actual historical records from timing claims.')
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
 if h['house']==1:
  b=m['bodyProfile'];p('Body and appearance archetype: '+b['text']+' Lagna element '+b['element']+', '+b['mode']+' sign, Moon '+str(b['moonSign'])+', Navamsa '+str(b['navamsa'])+'.','small')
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
# Two pages per solar year: a house narrative, then intervals and relatives.
for y in j['years']:
 page();p(f"{y['year']}–{y['year']+1}  •  Solar age {y['age']}",'h1')
 if y['status']!='calculated':p(y['reason']);continue
 v=y['ageContext'];p(v['stage'],'h2')
 p(rng(y,True)+' IST | Annual Lagna '+v['asc']+' | Muntha H'+str(v['muntha']['house'])+' ('+v['muntha']['lord']+' H'+str(v['munthaLordHouse'])+') | Year lord '+str(v['yearLord'])+' H'+str(v['yearLordHouse'])+' (heuristic).','small')
 p('Body symbolism: '+v['bodyRegion']+'; '+v['bodyPresentation']+'. No observed body or health trait is established.','small')
 p('Natal MD/AD: '+'; '.join(s['lord']+' ('+rng(s)+')' for s in y['segments'])+'. Midpoint '+fmt(y['mid'])+': '+L(y['natal'])+'; Chara '+(str(y['chara']['sign']) if y['chara'] else 'unavailable')+'.','small')
 table(['Gochar','Sign','Lagna/Moon H','BAV','SAV'],[[x['g'],x['sign'],f"{x['house']}/{x['moonHouse']}",str(x['bav']) if x['bav'] is not None else '—',str(x['sav']) if x['sav'] is not None else '—'] for x in (y['gochar'] or [])],[89,132,126,80,80],True)
 contacts=[next((z for z in y['bnn'] if z['g']==g),None) for g in ['Jupiter','Saturn']]
 bnn='; '.join(z['g']+' / natal '+z['h']+' ('+z['relation']+')' for z in contacts if z)
 divs=next((z['rows'] for z in y['houses'][0]['division'] if z['d']==9),[])
 d9='; '.join(z['g']+' H'+str(z['house'])+' '+z['sign'] for z in divs)
 p('Midpoint examples: BNN '+(bnn or 'no sampled contact')+'. Natal D9 MD/AD '+(d9 or 'unavailable')+'. Full topic-varga and BNN detail in app.','small')
 for x in v['houses']:
  n=y['houses'][x['house']-1]
  evidence='Annual '+x['sign']+'; '+x['lord']+' H'+str(x['lordHouse'])+' ('+x['dignity']+'). '
  if x['support']:evidence+='Support: '+L(x['support'][:1])+'. '
  if x['challenge']:evidence+='Competing: '+L(x['challenge'][:1])+'. '
  if x['flags']:evidence+='Focus: '+x['flags'][0]+'. '
  kp=L([z['g'] for z in (n['kp'] or []) if z['K']['SL'] is True])
  extra='Natal period '+n['tone']+'; SL '+kp+'.'
  p(f"<b>H{x['house']}</b> · {badge(x['tone'])}. "+escape(x['topics']+'. '+evidence+extra+' '+x['caution']+'.'),'year',True)
 p('Annual house evidence and the natal period are independent symbolic screens. Slow Gochar and KP sample are midpoint context, not event dates. See companion page for annual intervals.','small')
 page();p(f"{y['year']}–{y['year']+1}  •  Annual intervals & relatives",'h2')
 p(v['stage']+' | Solar age '+str(y['age'])+' | '+rng(y),'small')
 rows=[]
 for w in v['periods']:
  hits=[q for q in v['houses'] if any(a['lord']==w['lord'] and a['start']==w['start'] and a['end']==w['end'] for a in q['periods'])]
  ovs=next((a['overlaps'] for q in hits for a in q['periods'] if a['lord']==w['lord'] and a['start']==w['start'] and a['end']==w['end']),[])
  md='; '.join(a['lord']+' '+rng(a) for a in ovs)
  rows.append([w['lord'],rng(w),H([q['house'] for q in hits]),md or 'No house or MD/AD overlap recorded'])
 table(['Mudda','Interval (IST date)','Annual houses','Natal MD/AD intersections (clipped)'],rows,[63,130,94,220],True)
 p('Family & relationship frames (conditional)','h3')
 table(['Relative / relationship','Derived anchor','Annual lord / H','Annual / natal'],[[a['name'],'H'+str(a['anchor'])+' · '+a['source'],a['annualLord']+' / H'+str(a['annualLordHouse']),a['annualTone']+' / '+a['natalTone']] for a in v['relatives']],[192,128,91,96],True)
 p('Relative anchors are a derived-house convention, not claims about the person’s real relationships or future events. H6/H8/H12 relative care/transition/rest anchors are available in the app.','small')
page();p('Retained retrospective validation (v148)','h1')
v=json.loads((base/'docs/agent148/validation/study.json').read_text());ev,pre=v['records']
p('Jessica Biel: wedding date 19 Oct 2012. Reported AA birth data. Sixteen fixed existing methods tested using noon of each local date in the event year; prior 2011 comparison is not a verified event-free period. Date was known to the investigator, but daily candidates were archived before scoring.')
table(['Fixed method','Actual day','2012 flagged days','2011 flagged days'],[[k,'Matched' if z['hit'] else 'Missed',ev['methods'][k]['met'],pre['methods'][k]['met']] for k,z in ev['result'].items()],[200,98,105,104],True)
p('The strict production route missed the wedding date. Methods with very broad coverage have low timing specificity. No event probability, accuracy rank or revised weighting is justified by one case.')
p('Birth source: https://www.astro.com/astro-databank/Biel%2C_Jessica','small')
p('Wedding source: https://globalnews.ca/news/299104/jessica-biel-and-justin-timberlake-marry-in-private-ceremony-in-italy/','small')
def footer(c,doc):
 c.setStrokeColor(teal);c.setLineWidth(.5);c.line(44,38,A4[0]-44,38);c.setFont('Body',8);c.setFillColor(muted);c.drawString(44,27,'VEDIC JYOTISH  •  AGENT149  /  HEMANSHU');c.drawRightString(A4[0]-44,27,str(doc.page))
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=44,rightMargin=44,topMargin=37,bottomMargin=48,title='Complete lifetime Phaladesh - Hemanshu',author='Vedic Jyotish Engine').build(story,onFirstPage=footer,onLaterPages=footer)
