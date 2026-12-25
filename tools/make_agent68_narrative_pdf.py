"""PDF companion to the HTML report (12 house narrative only)."""
import json,sys,html
from pathlib import Path
from lxml import html as lh
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak,KeepTogether
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
fontdir=Path('/usr/share/fonts/truetype/dejavu')
if (fontdir/'DejaVuSans.ttf').exists():
 pdfmetrics.registerFont(TTFont('ReportSans',str(fontdir/'DejaVuSans.ttf')))
 pdfmetrics.registerFont(TTFont('ReportSansBold',str(fontdir/'DejaVuSans-Bold.ttf')))
 font='ReportSans'; bold='ReportSansBold'
else:font='Helvetica';bold='Helvetica-Bold'
ink=colors.HexColor('#213747'); teal=colors.HexColor('#166763'); muted=colors.HexColor('#506779'); line=colors.HexColor('#DCE6EB')
styles={
 'title':ParagraphStyle('title',fontName=bold,fontSize=24,leading=29,textColor=ink,spaceAfter=9),
 'head':ParagraphStyle('head',fontName=bold,fontSize=18,leading=23,textColor=ink,spaceAfter=8),
 'label':ParagraphStyle('label',fontName=bold,fontSize=11,leading=15,textColor=teal,spaceAfter=5),
 'body':ParagraphStyle('body',fontName=font,fontSize=12,leading=18,textColor=ink,spaceAfter=11),
 'note':ParagraphStyle('note',fontName=font,fontSize=10,leading=14.5,textColor=muted,spaceAfter=8),
 'cell':ParagraphStyle('cell',fontName=font,fontSize=10.3,leading=14,textColor=ink),
 'th':ParagraphStyle('th',fontName=bold,fontSize=10,leading=14,textColor=colors.white)
}
def para(text,style='body'):
 return Paragraph(html.escape(str(text)).replace('—',' - ').replace('–',' - '),styles[style])
def tbl(rows,widths):
 if not rows:return Spacer(1,1)
 q=Table([[para(x,'th' if i==0 else 'cell') for x in row] for i,row in enumerate(rows)],colWidths=widths,repeatRows=1,hAlign='LEFT')
 q.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('VALIGN',(0,0),(-1,-1),'TOP'),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F1F6F7')]),('LINEBELOW',(0,0),(-1,-1),.35,line),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7)]))
 return q
def tx(x):return ' '.join(x.text_content().split())
def draw(c,d):
 w,h=A4;c.setStrokeColor(line);c.line(18*mm,h-16*mm,w-18*mm,h-16*mm);c.setFillColor(teal);c.setFont(bold,9);c.drawString(18*mm,h-12*mm,'JYOTISH  |  HOUSE-BY-HOUSE NARRATIVE');c.setFillColor(muted);c.setFont(font,8);c.drawString(18*mm,12*mm,'Traditional symbolic interpretation  •  not a reliable event forecast');c.drawRightString(w-18*mm,12*mm,str(d.page))
reports=json.load(open(sys.argv[1]));story=[];width=A4[0]-36*mm
for ri,r in enumerate(reports):
 if ri:story.append(PageBreak())
 story.extend([para(r['name'].upper(),'label'),para('Natal Kundli | House-by-house narrative','title'),para(r['birthLabel']+' · Lahiri sidereal · Mumbai birth profile','note'),para('This reading is organized by the twelve natal houses. It combines the D1 house and lord, Bhavat Bhavam, topical divisional charts, KP cusp evidence, planetary conditions, and the selected Dasha chain. It explains observed placements without claiming that events are guaranteed.'),para('Selected period','head')])
 for d in r['dasha']:
  from datetime import datetime,timezone,timedelta
  f=lambda t:datetime.fromtimestamp(t/1000,timezone(timedelta(hours=r['offset']))).strftime('%d %b %Y %H:%M')
  story.append(para(d['level']+' '+d['lord']+' | '+f(d['start'])+' to '+f(d['end'])+' (exclusive)','body'))
 story.extend([para('Coverage','head'),tbl([['Calculation','Result'],['Divisional charts',str(r['stats']['divisions'])],['Registered KP promises matched',str(r['stats']['matchedPromises'])+' of '+str(r['stats']['promiseCount'])],['Ashtakavarga SAV total',str(r['stats']['av'])],['Classical yoga screens matched',str(r['stats']['yogas'])],['Shadbala','Seven planets, partial components only']],[width*.55,width*.45]),Spacer(1,12),para('For every chart, the full KP, Jaimini, SBC, Varshaphal, career, wealth, marriage and education analysis is available in the interactive report centre. The PDF companion contains the twelve house narratives only.','note')])
 root=lh.fragment_fromstring(r['sections']['kundli_report'],create_parent='div')
 articles=root.xpath('.//article[contains(@class,"a68-house")]')
 assert len(articles)==12
 for a in articles:
  story.append(PageBreak());story.append(para(r['name'].upper()+'  /  NATAL HOUSE READING','label'));story.append(para(tx(a.xpath('.//h3')[0]),'head'))
  badge=a.xpath('.//span[contains(@class,"a68badge")]')
  if badge:story.append(para('Traditional evidence: '+tx(badge[0]),'label'))
  for p in a.xpath('./p[not(contains(@class,"a68-note"))]'):story.append(para(tx(p)))
  tabs=a.xpath('.//table')
  if tabs:
   story.append(para('Relevant divisional chart links','label'))
   for tab in tabs:
    rows=[[tx(x) for x in row.xpath('./th|./td')] for row in tab.xpath('.//tr')];story.append(tbl(rows,[width*.24,width*.25,width*.20,width*.31]))
  for p in a.xpath('./p[contains(@class,"a68-note")]'):story.extend([Spacer(1,8),para(tx(p),'note')])
doc=SimpleDocTemplate(sys.argv[2],pagesize=A4,leftMargin=18*mm,rightMargin=18*mm,topMargin=23*mm,bottomMargin=20*mm,title='Native and Partner | Jyotish house narrative',author='Jyotish report centre')
doc.build(story,onFirstPage=draw,onLaterPages=draw)
print(sys.argv[2])
