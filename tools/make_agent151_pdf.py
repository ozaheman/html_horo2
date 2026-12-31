"""Print-style sample from exact generated range HTML. No new inference."""
from pathlib import Path
from lxml import html
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4,landscape
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,LongTable,TableStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape
import sys
root=Path(__file__).resolve().parents[1]
source=root/'docs/agent151/Native_A_2027-01-01.html'
target=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'Native_A_Selected_Period_Phaladesh_v151.pdf'
for name,path in [('DejaVu','DejaVuSans.ttf'),('DejaVuBold','DejaVuSans-Bold.ttf')]:
 pdfmetrics.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/'+path))
W,H=landscape(A4); doc=SimpleDocTemplate(str(target),pagesize=(W,H),leftMargin=35,rightMargin=35,topMargin=40,bottomMargin=35,title='Selected period Phaladesh · Native A · Jan–Mar 2027',author='Jyotish Engine v151')
ink=colors.HexColor('#1b2f40'); teal=colors.HexColor('#146c69'); muted=colors.HexColor('#536978')
styles={k:ParagraphStyle(k,fontName='DejaVuBold' if k.startswith('h') else 'DejaVu',fontSize=size,leading=lead,textColor=teal if k.startswith('h') else ink,spaceBefore=before,spaceAfter=after,keepWithNext=k.startswith('h')) for k,size,lead,before,after in [('h1',21,26,0,10),('h2',17,21,12,8),('h3',14,18,10,6),('h4',11,15,8,5),('p',9,13,0,5),('cell',7.8,10.6,0,0),('th',8,11,0,0)]}
styles['th'].textColor=colors.white;styles['th'].fontName='DejaVuBold'
story=[]
def para(text,style='p'):
 text=' '.join(text.split())
 return Paragraph(escape(text),styles[style])
def render(node):
 tag=node.tag
 if tag in ['h1','h2','h3','h4','p']:
  story.append(para(node.text_content(),tag))
 elif tag=='table':
  trs=node.xpath('.//tr'); rows=[];lengths=[]
  for i,tr in enumerate(trs):
   data=[c.text_content() for c in tr.xpath('./th|./td')];lengths.append(data)
   rows.append([para(x,'th' if i==0 else 'cell') for x in data])
  if not rows:return
  if len(rows)==1:return
  n=len(rows[0]); widths=[]
  for i in range(n):
   m=max(len(r[i]) for r in lengths if len(r)>i)
   widths.append(max(15,min(m,105))**.59)
  widths=[doc.width*v/sum(widths) for v in widths]
  t=LongTable(rows,colWidths=widths,repeatRows=1,hAlign='LEFT',splitByRow=1)
  t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('VALIGN',(0,0),(-1,-1),'TOP'),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#f0f6f7')]),('GRID',(0,0),(-1,-1),.35,colors.HexColor('#d4e0e4')),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6)]))
  story.extend([t,Spacer(1,7)])
 elif tag not in ['style','head','title','meta']:
  for child in node:render(child)
tree=html.parse(str(source));render(tree.getroot())
def footer(canvas,doc):
 canvas.setStrokeColor(colors.HexColor('#cdd9df'));canvas.line(35,28,W-35,28);canvas.setFont('DejaVu',8);canvas.setFillColor(muted);canvas.drawString(35,16,'Jyotish Engine v151  |  Native A  |  Selected date report  |  Traditional rule evidence')
 canvas.drawRightString(W-35,16,f'Page {doc.page}')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(target)
