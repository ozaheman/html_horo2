"""Print current year monthly comparison, from exact saved Swiss samples."""
import json,sys,datetime as dt
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Table,TableStyle,Spacer,PageBreak
base=Path(__file__).resolve().parents[1];profiles=json.loads((base/'docs/agent150/tajika_samples.json').read_text());replay=json.loads((base/'docs/agent150/reused_event_replay.json').read_text());out=Path(sys.argv[1])
F=Path('/usr/share/fonts/truetype/artifacts')
for name,f in [('Body','carlito/Carlito_400Regular.ttf'),('Bold','carlito/Carlito_700Bold.ttf'),('Display','bodoni-moda/BodoniModa_400Regular.ttf')]:pdfmetrics.registerFont(TTFont(name,str(F/f)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
teal=colors.HexColor('#17665c');ink=colors.HexColor('#233835');gray='#5b6b66';pale=colors.HexColor('#eef4f1');tones={'supportive':'#116245','challenging':'#9a312b','mixed':'#926012','neutral':'#52636d'}
styles={};story=[]
for n,f,s,l,c,a in [('cover','Display',31,35,teal,13),('h1','Display',23,27,teal,8),('h2','Bold',14,17,teal,7),('body','Body',10.5,13.2,ink,7),('small','Body',9,11.5,gray,5),('cell','Body',8.7,10.2,ink,0),('head','Bold',9,11,colors.white,0),('month','Body',10.1,12.2,ink,6)]:
 styles[n]=ParagraphStyle(n,fontName=f,fontSize=s,leading=l,textColor=c,spaceAfter=a,keepWithNext=n in ['h1','h2','cover'])
def P(t,n='body',rich=False):return Paragraph(str(t) if rich else escape(str(t)),styles[n])
def p(t,n='body',rich=False):story.append(P(t,n,rich))
def table(head,rows,widths):
 t=Table([[P(v,'head') for v in head]]+[[P(v,'cell') for v in r] for r in rows],colWidths=widths,repeatRows=1)
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,pale]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5)]));story.append(t);story.append(Spacer(1,8))
def page():story.append(PageBreak())
def fmt(t,o,full=False):return (dt.datetime.fromtimestamp(t/1000,dt.timezone.utc)+dt.timedelta(hours=o)).strftime('%d %b %Y %H:%M' if full else '%d %b %Y')
def rng(m,o,full=False):return fmt(m['start'],o,full)+' - '+fmt(m['end'],o,full)
def n(x):return f'{x:.2f}'
def ls(x):return '; '.join(x) or 'none'
def badge(x):return '<font color="'+tones.get(x,'#52636d')+'"><b>'+escape(x.capitalize())+'</b></font>'
p('VEDIC JYOTISH ENGINE  /  AGENT150','small')
p('Annual & monthly Phaladesh','cover')
p('2026–2027 solar years | Hemanshu and partner','h2')
p('Personalised Tajika five-dignity comparison, Sahama contacts, and 12 age-aware monthly chapters for each native. The return is calculated at Mumbai, the birth city, using the bundled Swiss Ephemeris, Lahiri sidereal convention and mean nodes. Dates and times are IST.')
p('How to read this report','h2')
p('Each annual chart supplies annual Lagna, Muntha and a five-candidate comparison year lord. Vishwabala (VB) measures five dignity components on a 0–20 scale; it is distinct from Shadbala. Monthly solar-return charts are separately calculated for each 30° increment of the sidereal Sun from its natal longitude. A monthly Bhava score counts supporting conditions minus competing conditions; it is not a percentage or forecast. When the same score recurs, every tied month is shown.')
p('The original annual ruler, KP event gates and other natal timing systems have not been altered. Natal MD/AD and annual Mudda intervals are shown separately as exact intersections, not automatic event confirmations. The report gives age-appropriate symbolic themes, not actual future legal, medical, financial or relationship outcomes.')
table(['Calculation audit','Count'],[['Native profiles','2'],['Solar years computed','22'],['Exact monthly returns','264'],['House-month results','3,168'],['Comparison year-ruler differences','8 of 22'],['Independent new event cases','0']],[254,253])
p('The previous full lifetime report is retained. This companion focuses on the current solar year for both profiles and on the new monthly method. The complete application retains the previous KP, BNN, Gochar, Shadbala and divisional-chart detail.','small')
for pr in profiles:
 o=pr['birth']['offset'];y=next(q for q in pr['years'] if q['year']==2026);a=y['tajika150'];ctx=y['ageContext'];name='Hemanshu' if pr['name']=='Native A' else 'Partner'
 page();p(name+' | 2026–2027','h1');p('Solar age '+str(y['age'])+' · '+ctx['stage'],'h2')
 p(rng(y,o,True)+' IST | Annual Lagna '+ctx['asc']+' | Muntha H'+str(ctx['muntha']['house'])+' · '+ctx['muntha']['lord']+'.')
 p('Comparison Varshesh: '+a['ruler']+' · legacy: '+str(a['legacy'])+'. '+('Different results; retained separately.' if a['changed'] else 'Both methods agree.'))
 table(['Graha','Sign /30','Exalt /20','Hadda /15','Decan /10','D9 /5','VB /20','Class'],[[r['g'],*[n(z['points']) for z in r['parts']],n(r['vb']),r['classification']] for r in a['rows']],[79,63,65,65,65,59,61,50])
 table(['Candidate','Roles','Annual H','VB','Aspect / gap'],[[c['g'],ls(c['roles']),str(c['house']),n(c['vb']),n(c['orb'])+'°' if c['aspect'] else 'No sign aspect'] for c in a['candidates']],[73,218,66,61,89])
 p('The comparison selects an aspect-bearing contender by strength, then gap and number of roles. Where there is no aspect, claims and strength are used. This is an explicitly selected convention; classical texts differ.','small')
 page();p(name+' | monthly calendar','h1');table(['Solar month','Interval IST','Monthly Lagna','Lord','Annual H'],[[str(m['index']),rng(m,o,True),m['asc'],m['lord'],str(m['annualHouse'])] for m in a['months']],[63,245,96,62,41])
 p('Strongest and weakest relative months by Bhava','h2')
 table(['Bhava','Strongest month(s)','Weakest month(s)','Net range'],[['H'+str(r['house'])+' '+r['topics'],'All tied' if r['same'] else ', '.join(map(str,r['strong'])),'All tied' if r['same'] else ', '.join(map(str,r['weak'])),str(r['min'])+' to '+str(r['max'])] for r in a['ranking']],[244,100,100,63])
 page();p(name+' | Sahamas and family','h1')
 table(['Topic point','Sign / house','Formula','Lord / VB'],[[s['name']+' · '+s['topic'],s['sign']+' '+n(s['longitude']%30)+'° H'+str(s['house']),s['formula'],s['lord']+' / '+n(s['annualVb'])] for s in a['lots']],[162,109,161,75])
 p('D12 lineage and family Karakas','h2')
 table(['Relationship','D1 anchor','D12 Karaka positions'],[[r['name'],'H'+str(r['anchor']),ls([z['g']+' '+str(z['sign'])+' H'+str(z['house'])+' ('+str(z['dignity'])+')' for z in r['karakas']])] for r in a['d12']],[171,62,274])
 p('The Sahama formula applies an explicit sign-arc +30° correction where indicated. The D12 table is contextual, not a forecast about relatives.','small')
 for m in a['months']:
  page();p(name+' | solar month '+str(m['index']),'h1');p(rng(m,o,True)+' IST','h2')
  p('Monthly Lagna '+m['asc']+' / '+m['lord']+' · occupies annual H'+str(m['annualHouse'])+'. Solar longitude residual '+f"{abs(m['residual']):.6f}"+'°.','small')
  p('Mudda intersections: '+ls([z['lord']+' '+rng(z,o) for z in m['mudda']])+'. Natal MD/AD: '+ls([z['lord']+' '+rng(z,o) for z in m['natal']])+'.','small')
  p('Annual Sahama contacts at the monthly return: '+ls([c['name']+' ('+', '.join(z['g'] for z in c['g'])+')' for c in m['sahamContacts']])+'.','small')
  for h in m['houses']:
   label='H'+str(h['house'])+' · '+h['topics']
   sentence='Monthly '+h['lord']+' occupies H'+str(h['lordHouse'])+'; VB '+n(h['vb'])+'. '+('Constructive: '+ls(h['support'])+'. ' if h['support'] else 'No constructive scoring condition. ')+('Competing: '+ls(h['competition'])+'. ' if h['competition'] else 'No competing scoring condition. ')+('Activation: '+ls(h['links'])+'.' if h['links'] else 'No direct annual lord/occupant activation in this screen.')
   p('<b>'+escape(label)+'</b> · '+badge(h['tone'])+' ('+f"{h['score']:+d}"+'). '+escape(sentence),'month',True)
  p('Net values are a transparent rule count. They do not determine whether an event will occur.','small')
page();p('Historical replay | known dates','h1');p(replay['protocol'],'small')
table(['Record','Topic H','Observed solar M','Score / max','Top tied?','Top exposure'],[[r['name']+' · '+r['event']+' · '+r['date'],'H'+str(r['house']),str(r['month']),str(r['score'])+' / '+str(r['max']),'Yes' if r['top'] else 'No',f"{100*r['topExposure']:.1f}%"] for r in replay['records']],[176,50,67,75,60,79])
p('Only one of seven profile-date observations landed in a top-ranked month. The wedding appears twice for two charts; business registrations are proxies; childbirth is record only. This is not a representative sample or a verified accuracy rate. The other six did not land in a top-ranked month. The scoring system remains an exploratory comparative reading, not an event-timing gate.')
p('Textual reference','h2')
for title,url in profiles[0]['years'][0]['tajika150']['refs']:p(title+'\n'+url,'small')
p('Consult the implementation report for precise method conventions, unresolved variants and regression results. No calibrated event probabilities are supplied.','small')
def footer(c,d):
 c.setStrokeColor(teal);c.setLineWidth(.5);c.line(44,38,A4[0]-44,38);c.setFont('Body',8);c.setFillColor(teal);c.drawString(44,27,'VEDIC JYOTISH · AGENT150 | MONTHLY PHALADESH');c.drawRightString(A4[0]-44,27,str(d.page))
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=44,rightMargin=44,topMargin=36,bottomMargin=48,title='Annual and monthly Phaladesh 2026–27',author='Vedic Jyotish Engine').build(story,onFirstPage=footer,onLaterPages=footer)
