"""Create a full-wording print edition from the actual narrative JSON, not the reference PDF."""
import json, re, sys
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.platypus.tableofcontents import TableOfContents
BASE=Path(__file__).resolve().parents[1]
s=json.loads((BASE/'docs/agent146/profile_samples.json').read_text())[0]
x=s['narrative']
output=Path(sys.argv[1]) if len(sys.argv)>1 else BASE.parent/'Hemanshu_Narrative_Phaladesh_v146.pdf'
fontroot=Path('/usr/share/fonts/truetype/artifacts')
# Use fonts with full degree, punctuation and symbols.
for name,file in [('Body','carlito/Carlito_400Regular.ttf'),('BodyBold','carlito/Carlito_700Bold.ttf'),('BodyItalic','carlito/Carlito_400Regular_Italic.ttf'),('Display','bodoni-moda/BodoniModa_400Regular.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(fontroot/file)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='BodyBold',italic='BodyItalic',boldItalic='BodyBold')
ink=colors.HexColor('#223235');teal=colors.HexColor('#17665c'); muted=colors.HexColor('#4f6463');gold=colors.HexColor('#a1753b'); paper=colors.HexColor('#f3f7f3')
status={'supportive':'Supportive indication','challenging':'Competing indication','mixed':'Mixed indications','neutral':'Context only','undetermined':'Incomplete'}
tones={'supportive':'#17665c','challenging':'#9b4237','mixed':'#8a611e','neutral':'#4f6463','undetermined':'#646b71'}
styles={
'cover':ParagraphStyle('cover',fontName='Display',fontSize=31,leading=37,textColor=ink,spaceAfter=13),
'cover_sub':ParagraphStyle('cover_sub',fontName='Body',fontSize=15,leading=20,textColor=muted,spaceAfter=14),
'kicker':ParagraphStyle('kicker',fontName='BodyBold',fontSize=10,leading=13,textColor=teal,spaceAfter=7),
'h1':ParagraphStyle('h1',fontName='Display',fontSize=22,leading=27,textColor=teal,spaceBefore=12,spaceAfter=10,keepWithNext=True),
'h2':ParagraphStyle('h2',fontName='BodyBold',fontSize=14,leading=18,textColor=ink,spaceBefore=11,spaceAfter=5,keepWithNext=True),
'h3':ParagraphStyle('h3',fontName='BodyBold',fontSize=12,leading=15,textColor=teal,spaceBefore=9,spaceAfter=4,keepWithNext=True),
'body':ParagraphStyle('body',fontName='Body',fontSize=10.4,leading=13.8,textColor=ink,spaceAfter=7,splitLongWords=True,allowWidows=0,allowOrphans=0),
'small':ParagraphStyle('small',fontName='Body',fontSize=9,leading=12,textColor=muted,spaceAfter=5),
'badge':ParagraphStyle('badge',fontName='BodyBold',fontSize=9,leading=12,spaceAfter=5,keepWithNext=True),
'contents':ParagraphStyle('contents',fontName='Body',fontSize=11,leading=15,textColor=ink,spaceAfter=4),
}
story=[]
def p(t,sty='body'):
    story.append(Paragraph(escape(t),styles[sty]))
def head(t,l=1):
    story.append(Paragraph(escape(t),styles['h'+str(l)]))
def paras(txts):
    for q in txts:
        # Separate six compact AD domains into readable full sentences.
        if q.startswith('Income and wealth:') and 'Career and profession:' in q:
            for line in re.split(r' (?=(?:Career and profession|Business and partnerships|Marriage and family|Property and vehicles|Happiness and personal life):)',q):p(line)
        else:p(q)
def section(t,tone=None,l=2):
    head(t,l)
    if tone in status:
        story.append(Paragraph('<font color="'+tones[tone]+'">'+escape(status[tone])+'</font>',styles['badge']))
def onpage(c,d):
    w,h=A4;c.setFillColor(teal);c.rect(0,h-5*mm,w,5*mm,fill=1,stroke=0)
    if d.page!=1:
        c.setFont('BodyBold',9);c.setFillColor(teal);c.drawString(18*mm,h-12*mm,'JYOTISH  /  NATAL & DASHA PHALADESH')
        c.setFont('Body',9);c.setFillColor(muted);c.drawRightString(w-18*mm,h-12*mm,'Native A  ·  v146.0.0')
    c.setStrokeColor(colors.HexColor('#c3d0c9'));c.line(18*mm,15*mm,w-18*mm,15*mm)
    c.setFont('Body',8.5);c.setFillColor(muted);c.drawString(18*mm,10*mm,'Traditional symbolic interpretation  ·  not a validated outcome forecast')
    c.drawRightString(w-18*mm,10*mm,str(d.page))
class Doc(SimpleDocTemplate):
    def afterFlowable(self,f):
        if isinstance(f,Paragraph) and f.style.name=='h1':
            title=f.getPlainText();
            if title=='Contents': return
            key='section-'+str(self.page)+'-'+str(len(title)); self.canv.bookmarkPage(key);self.canv.addOutlineEntry(title,key,level=0,closed=False)
            self.notify('TOCEntry',(0,title,self.page,key))
p('VEDIC JYOTISH ENGINE  /  PERSONAL REPORT','kicker')
p('Complete Natal Kundli & Mahadasha Phaladesh','cover')
p('Hemanshu · Native A','cover_sub')
p('Born 7 October 1977, 11:45 PM  |  Mumbai, India  |  Lahiri sidereal chart','body')
p('Selected moment: 31 December 2026, 12:00 PM Dubai / 1:30 PM Mumbai','small')
p('Full wording · 12 traditional life chapters, six life areas, all calculated Mahadashas and Antardashas, plus a selected-date KP and multi-system review.','body')
rows=[['12','10','82','23'],['Natal chapters','Mahadashas','Antardashas','Divisional charts']]
tab=Table([[Paragraph(escape(z),styles['h2'] if i==0 else styles['small']) for z in row] for i,row in enumerate(rows)],colWidths=[43*mm]*4)
tab.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),paper),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),6),('TOPPADDING',(0,0),(-1,-1),6)]))
story.append(tab);story.append(Spacer(1,10*mm))
p('Reading guide','h2')
p('This is an original generated reading, using the chapter approach of the supplied Kundli excerpt. The underlying astronomical and period calculations are taken from the application, while the wording communicates traditional rule interpretations. No shloka is invented, and no deterministic health, legal, mortality or financial forecasts are made. All times within the chapter tables use the chart’s fixed birth timezone, UTC+5:30.','body')
p('The color labels identify supportive, competing, mixed, contextual or incomplete symbolic observations. They are not event probabilities. Coverage and independent validation are different: a feature can calculate correctly without demonstrating reliable prediction.','body')
story.append(PageBreak())
head('Contents')
toc=TableOfContents();toc.levelStyles=[styles['contents']];story.append(toc)
story.append(PageBreak())
head('Overall life reading');paras(x['overview'])
story.append(PageBreak())
head('Natal chapters · Houses 1–12')
for h in x['houses']:
    section(h['title'],h['tone'])
    paras(h['paragraphs'])
story.append(PageBreak())
head('Selected date · MD–AD–PD–SD');paras(x['selected'])
for row in x['rows']:
    section(row['title'],row['tone']);paras(row['paragraphs'])
head('Cross-verification');paras(x['crosschecks'])
story.append(PageBreak())
head('Whole-life Mahadasha readings')
p('Each major period has an individual interpretation in six life domains. Period boundaries follow the calculated Vimshottari tree, including already elapsed and future intervals. The final period is clipped to the application’s lifetime domain. These are symbolic emphasis periods, not guaranteed events.')
for m in x['phases']:
    section(m['title']+(' · selected period' if m['active'] else ''),m['tone']);paras(m['paragraphs'])
story.append(PageBreak())
head('Antardasha readings · complete chronology')
p('All 82 calculated sub-periods are included below. Each reading separates a period lord’s natal condition, cumulative SL coverage, the six life areas and matched yoga conditions. The report does not print every lifetime PD or SD as a separate narrative; select a date in the app to calculate the finer period chain.')
for m in x['phases']:
    section(m['title'],m['tone'])
    for a in m['ads']:
        head(a['title']+(' · selected period' if a['active'] else ''),3);paras(a['paragraphs'])
story.append(PageBreak())
head('Method, evidence and limitations')
p('The calculation uses the existing application’s Swiss Ephemeris sidereal natal chart, the existing KP cusps and house significator layers, Vimshottari periods, 23 divisional charts, classical Phaladesh and yoga engines, BNN and Jaimini, Ashtakavarga, Varshaphala and SBC. The report is an added presentation layer. The production event gates and weights were not changed. The existing strict CSL screen and the minimum one matching core SL house in Mahadasha are retained; subsequent periods add remaining houses.')
p('References in the module are the existing rule labels for Phaladeepika and BPHS, not newly verified translations or verbatim Sanskrit verses. Directional chains, planetary classification, combustion thresholds, divisional conventions and yoga rules are application model choices. High-order vargas are birth-time sensitive. Complete Shadbala is not assumed when unavailable. The app’s print/report center has further source details.')
p('Earlier independent historical audits have limited samples and no calibrated event probability. This version adds no new independent outcome cases or event-free controls and must not be interpreted as demonstrating predictive accuracy. Dates in this document are mathematical Dasha boundaries or a selected chart instant, not a promise of when an event will occur.')
doc=Doc(str(output),pagesize=A4,leftMargin=19*mm,rightMargin=19*mm,topMargin=20*mm,bottomMargin=22*mm,title='Hemanshu | Complete Natal & Mahadasha Phaladesh v146',author='Vedic Jyotish Engine')
doc.multiBuild(story,onFirstPage=onpage,onLaterPages=onpage)
print(output)
