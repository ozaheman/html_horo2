"""Print edition from the Agent147 actual Swiss-ephemeris sample data."""
import json,sys,math,datetime as dt
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.graphics.shapes import Drawing, Polygon, String
base=Path(__file__).resolve().parents[1]
j=json.loads((base/'docs/agent147/annual_samples.json').read_text())[0]
output=Path(sys.argv[1]) if len(sys.argv)>1 else base.parent/'Hemanshu_Annual_Resultant_Phaladesh_v147.pdf'
F=Path('/usr/share/fonts/truetype/artifacts')
for name,f in [('Body','carlito/Carlito_400Regular.ttf'),('Bold','carlito/Carlito_700Bold.ttf'),('Display','bodoni-moda/BodoniModa_400Regular.ttf')]:pdfmetrics.registerFont(TTFont(name,str(F/f)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
ink=colors.HexColor('#263534');teal=colors.HexColor('#17665c');muted=colors.HexColor('#516360');gold=colors.HexColor('#9a7139');pale=colors.HexColor('#eef4f1')
styles={}
for name,font,size,lead,col,after in [('title','Display',31,36,ink,14),('h1','Display',22,27,teal,10),('h2','Bold',14,18,teal,7),('h3','Bold',11.5,14,ink,5),('body','Body',10.1,12.6,ink,5),('small','Body',9.2,11.5,muted,5),('cell','Body',9,11,ink,0),('head','Bold',9,11,colors.white,0)]:
 styles[name]=ParagraphStyle(name,fontName=font,fontSize=size,leading=lead,textColor=col,spaceAfter=after,keepWithNext=name in ('h1','h2','h3','title'))
story=[]
def P(t,sty='body'):return Paragraph(escape(str(t)),styles[sty])
def p(t,sty='body'):story.append(P(t,sty))
def page():story.append(PageBreak())
def table(head,rows,widths):
 t=Table([[P(v,'head') for v in head]]+[[P(v,'cell') for v in r] for r in rows],colWidths=widths,repeatRows=1)
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,pale]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),('LINEBELOW',(0,0),(-1,0),0.5,teal)]));story.append(t);story.append(Spacer(1,7))
def fmt(x,t=False):return (dt.datetime.fromtimestamp(x/1000,dt.timezone.utc)+dt.timedelta(hours=j['birth']['offset'])).strftime('%d %b %Y %H:%M' if t else '%d %b %Y')
def rng(x,t=False):return fmt(x['start'],t)+' – '+fmt(x['end'],t)
def hs(a):return ', '.join('H'+str(x) for x in a) if a else 'none'
def yes(x):return 'met' if x is True else 'not met' if x is False else 'unavailable'
def strength(a):
 return '; '.join(x['lord']+' '+rng(x)+' ('+('+' if x['net']>0 else '')+str(x['net'])+')' for x in a) if a else 'No qualifying period'
p('VEDIC JYOTISH ENGINE / AGENT147','small')
p('Annual resultant\nPhaladesh','title')
p('Hemanshu • Native A','h2')
p('Birth: 7 October 1977, 23:45 • Mumbai, India (IST). Lahiri sidereal / mean nodes / Swiss Ephemeris.')
p('2018 reference comparison and 2024–2031 solar years','h1')
p('This edition follows the supplied annual horoscope format: solar-return chart, Muntha, Dasha chronology, dated prose and the reasons supporting or competing with each interpretation. It supplements the earlier full natal report.')
p('How to read this report','h2')
p('The five domains are income and savings, career, business, marriage, and property. A stronger or weaker label is a comparison of traditional rule evidence, not a prediction of actual gain, loss or event probability. MD/AD changes split each annual period; PD, SD, slow-planet transits, BNN and bindus are sampled at the midpoint. Dates are local IST, with exclusive ending boundaries. The annual chart uses the birth location, not a chosen relocation city.')
p('Reference-method distinction','h2')
p('The supplied 2018 PDF lists the Sun at the opening and end of the year. The annual-Moon convention produces the same lord sequence, whereas the existing age-based Mudda method begins with Mars. The 2018 chapter uses annual-Moon to compare format and method; all later chapters use the existing Mudda convention. The dates are close but not identical; no forced adjustment was made.')
p('Life-area period rankings','h2')
p('Separate MD and combined MD/AD rankings follow. Each net value counts unique D1 topic houses with constructive classical links minus those with competing classical links. The same house may appear on both sides. KP and varga checks are separate and do not inflate the count. No event probabilities have been calibrated.')
page()
for a in j['base']['areas']:
 p(a['name'],'h2')
 p('Topic houses: '+hs(a['houses'])+'; cross-check charts '+', '.join('D'+str(d) for d in a['charts'])+'.','small')
 table(['Level','Stronger examples','Weaker examples'],[[k.upper(),strength(a[k]['strong']),strength(a[k]['weak'])] for k in ('md','ad')],[18*mm,78*mm,78*mm])
 p(a['actions'])
page()
p('2018 reference check','h1')
p('The supplied PDF labels Sagittarius annual Lagna and Muntha H12. The calculated return agrees on those two categorical placements. In the actual recalculation the Lagna is Sagittarius 7.1319°, compared with 4°54′11″ in the reference. The solar longitude is Virgo 20.8165° versus 20°48′53″. Differences in calculation conventions, precise return time or settings may account for discrepancies; the source settings are not fully established.')
source=[('Sun','08 Oct 2018 – 10 Oct 2018'),('Moon','11 Oct 2018 – 09 Nov 2018'),('Mars','10 Nov 2018 – 30 Nov 2018'),('Rahu','01 Dec 2018 – 24 Jan 2019'),('Jupiter','25 Jan 2019 – 14 Mar 2019'),('Saturn','15 Mar 2019 – 11 May 2019'),('Mercury','12 May 2019 – 02 Jul 2019'),('Ketu','03 Jul 2019 – 24 Jul 2019'),('Venus','25 Jul 2019 – 23 Sep 2019'),('Sun','24 Sep 2019 – 09 Oct 2019')]
table(['Lord','Reference (day labels)','Recalculated annual-Moon (exclusive end)'],[[g,r,rng(x)] for (g,r),x in zip(source,j['referenceComparison']['mudda'])],[26*mm,74*mm,74*mm])
p('The standard Mudda sequence instead starts with Mars, followed by Rahu, Jupiter, Saturn, Mercury, Ketu, Venus, Sun and Moon. The actual event dates and financial outcomes in the sample PDF were not confirmed; this is a calculation and format comparison, not a validation of the historical prose.')

def annual_chart(y):
 size=190;scale=size/480
 # Reuse fixed-house North Indian geometry from the report center.
 cells=[([(120,120),(240,0),(360,120),(240,240)],240,120),
 ([(0,0),(240,0),(120,120)],120,37), ([(0,0),(120,120),(0,240)],42,120),
 ([(0,240),(120,120),(240,240),(120,360)],120,240),
 ([(0,240),(120,360),(0,480)],42,360), ([(0,480),(120,360),(240,480)],120,443),
 ([(240,240),(360,360),(240,480),(120,360)],240,360),
 ([(240,480),(360,360),(480,480)],360,443), ([(480,240),(480,480),(360,360)],438,360),
 ([(240,240),(360,120),(480,240),(360,360)],360,240),
 ([(480,0),(480,240),(360,120)],438,120), ([(240,0),(480,0),(360,120)],360,37)]
 d=Drawing(size,size);signs=['Ar','Ta','Ge','Ca','Le','Vi','Li','Sc','Sa','Cp','Aq','Pi'];full=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];asc=full.index(y['planets'][0]['sign']);abbr={'Sun':'Su','Moon':'Mo','Mars':'Ma','Mercury':'Me','Jupiter':'Ju','Venus':'Ve','Saturn':'Sa','Rahu':'Ra','Ketu':'Ke'}
 for i,(coords,x,z) in enumerate(cells):
  flat=[n for xx,yy in coords for n in (xx*scale,(480-yy)*scale)]
  d.add(Polygon(flat,fillColor=pale if i==0 else colors.white,strokeColor=teal,strokeWidth=.4))
  gs=[abbr[q['g']] for q in y['planets'][1:] if q['house']==i+1];lines=[' '.join(gs[k:k+3]) for k in range(0,len(gs),3)]
  d.add(String(x*scale,(480-z)*scale+len(lines)*4-2, f'H{i+1} {signs[(asc+i)%12]}',fontName='Bold',fontSize=6.4,textAnchor='middle',fillColor=ink))
  for k,line in enumerate(lines):d.add(String(x*scale,(480-z)*scale+len(lines)*4-9-7*k,line,fontName='Body',fontSize=6.4,textAnchor='middle',fillColor=teal))
 d.hAlign='CENTER';return d

years=[j['referenceComparison']]+j['years'][1:]
tonecolors={'supportive':'#17665c','challenging':'#9b4237','mixed':'#986d25','neutral':'#526461','undetermined':'#696969'}
for y in years:
 page();p(f"Solar year {y['year']}–{y['year']+1}",'h1')
 p(f"{rng(y,True)} IST • Age {y['age']} • {'Annual-Moon' if y['method']=='annual-moon' else 'Mudda'} • Mumbai",'small')
 p(f"Muntha: {y['muntha']['sign']}, H{y['muntha']['house']}; lord {y['muntha']['lord']}. Heuristic year lord: {y['yearLord']} (not full Tajika Panchavargiya Bala).")
 table(['Planet','Sign','Degree','H','Nakshatra / Pada','RL / NL / SL','Avastha / mode'],[[x['g'],x['sign'],f"{x['longitude']%30:.4f}°",str(x['house']),f"{x['star']} / {x['pada']}",' / '.join((x.get(k) or '—')[:3] for k in ('rashiLord','starLord','subLord')),str(x.get('avastha','—'))+' / '+('—' if x['g']=='Ascendant' else 'R' if x['retro'] else 'D')] for x in y['planets']],[25*mm,24*mm,22*mm,9*mm,37*mm,32*mm,25*mm])
 story.append(annual_chart(y));p('Annual Rashi · fixed-house North Indian chart','small');page()
 p('Annual overview','h2')
 for a in y['summary']:
  p(a['text'])
  p('Relatively stronger: '+strength(a['rank']['strong'][:1])+'. Relatively weaker: '+strength(a['rank']['weak'][:1])+'.','small')
 p('Period chronology (beginning and exclusive ending times)','h2')
 table(['Annual lord','Dates, IST','House / dignity'],[[x['lord'],rng(x,True),f"H{x['house']} / {x['dignity']}"] for x in y['mudda']],[26*mm,102*mm,46*mm])
 for i,w in enumerate(y['points']):
  page();p(f"{y['year']}–{y['year']+1} / {w['mudda']} annual period",'h1')
  p(rng(w,True)+' IST','h2')
  p('Annual lord occupies H'+str(w['muddaHouse'])+' ('+w['muddaDignity']+'). Natal MD / AD / PD / SD at '+fmt(w['t'],True)+': '+' / '.join(w['natal'])+'. The following are the observations at the segment midpoint, not an exact event date.')
  table(['Gochar','Sign','Lagna / Moon H','BAV /8','SAV'],[[g['g'],g['sign'],str(g['house'])+' / '+str(g['moonHouse']),str(g['bav']) if g['bav'] is not None else 'N/A',str(g['sav'])] for g in w['gochar']],[33*mm,40*mm,45*mm,27*mm,29*mm])
  for a,b in zip(w['areas'],j['base']['areas']):
   text=f"Support {hs(a['support'])}; competing {hs(a['competition'])}. "+a['interpretation'].replace('Traditional constructive themes concern ','This favors reflection on ').replace('Competing indications concern ','Counter-evidence concerns ').replace('; these qualify rather than cancel the supportive themes. ','. ')
   for g in dict.fromkeys(w['natal'][:2]):
    v=b['planets'][g]['v'];text+=g+' has '+', '.join(f"D{x['d']} H{x['house']} ({x['dignity']})" for x in v)+'. '
   text+='Topic SL coverage is '+hs(a['covered'])+'; still missing '+hs(a['missing'])+'. '
   r=a['route']
   if r:text+='For '+r['id'].replace('_',' ')+' ('+hs(r['core'])+'): natal '+yes(r['strict'])+', MD '+yes(r['md'])+', SD completion '+yes(r['complete'])+', production '+yes(r['production'])+'; opposing '+hs(r['opposing'])+'. '
   text+='Annual-house overlap: '+('yes' if a['annualOverlap'] else 'no')+'. '
   if a['gochar']:text+='Slow transit contacts: '+', '.join(a['gochar'])+'. '
   if a['bnn']:text+='BNN contacts: '+', '.join(a['bnn'][:2])+('.' if len(a['bnn'])<=2 else '; see app for all.')+' '
   text+=b['actions']
   story.append(Paragraph('<b>'+escape(a['name'])+'</b> <font color="'+tonecolors[a['tone']]+'">['+escape(a['tone'].title())+']</font> — '+escape(text),styles['body']))
page();p('Classical methodology and validation','h1')
for r in j['base']['references']:p(r['id']+' — '+r['meaning']);p(r['url'],'small')
p('Divisional-chart check: 10,260 one-sided boundary and interior samples across 16 charts; reference mapping and widths checked according to the available notes. Higher division sign starts not fully specified in the source. D60 alternate conventions are displayed in the application; D150 is not calculated from incomplete tables.')
p('Historical evidence','h2')
p('A new retrospective chart for Michael J. Fox was run using sixteen existing fixed comparison methods before revealing the recorded marriage date of 16 July 1988. Complete SL flagged 164 of 366 days; SL plus divisional transit flagged 39 days and included the recorded date. Strict production missed it. The prior year also contained flags and is not a verified event-free control. This case is not independent prospective validation and does not support probability calibration.')
p('Readings are descriptions of traditional astrological symbolism. They do not determine medical conditions, legal outcomes, investments, the behavior of another person, or a guaranteed life event. Use real-world information and qualified professional advice for consequential decisions.')
def header(canvas,doc):
 w,h=A4;canvas.setStrokeColor(teal);canvas.setLineWidth(.6);canvas.line(18*mm,h-13*mm,w-18*mm,h-13*mm);canvas.setFont('Body',8.5);canvas.setFillColor(muted);canvas.drawString(18*mm,h-10*mm,'AGENT147  /  HEMANSHU  /  ANNUAL PHALADESH');canvas.drawRightString(w-18*mm,10*mm,str(doc.page));canvas.drawString(18*mm,10*mm,'Traditional rule evidence · not calibrated probability')
doc=SimpleDocTemplate(str(output),pagesize=A4,leftMargin=18*mm,rightMargin=18*mm,topMargin=18*mm,bottomMargin=17*mm,title='Hemanshu Annual Resultant Phaladesh v147',author='Jyotish Engine Agent147')
doc.build(story,onFirstPage=header,onLaterPages=header)
print(output)
