"""Append a BNN section to the supplied Agent68 PDF, preserving its 26 original pages."""
import sys,json,html,fitz
from datetime import datetime,timezone,timedelta
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak
from io import BytesIO
signs='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()
fontPath=Path('/usr/share/fonts/truetype/dejavu')
pdfmetrics.registerFont(TTFont('R',str(fontPath/'DejaVuSans.ttf')))
pdfmetrics.registerFont(TTFont('B',str(fontPath/'DejaVuSans-Bold.ttf')))
ink=colors.HexColor('#213747');teal=colors.HexColor('#166763');muted=colors.HexColor('#506779');line=colors.HexColor('#DCE6EB')
styles={k:ParagraphStyle(k,fontName=font,fontSize=size,leading=leading,textColor=color,spaceAfter=after) for k,font,size,leading,color,after in [('title','B',21,26,ink,9),('label','B',10,14,teal,5),('sub','B',13,18,teal,7),('body','R',10.8,15.6,ink,9),('note','R',9,13,muted,8),('cell','R',9,13,ink,0),('th','B',9,12,colors.white,0)]}
def p(s,k='body'):return Paragraph(html.escape(str(s)).replace('—',' - ').replace('–',' - '),styles[k])
width=A4[0]-36*mm
def table(rows,weights):
 q=Table([[p(s,'th' if i==0 else 'cell') for s in row] for i,row in enumerate(rows)],colWidths=[width*w for w in weights],repeatRows=1,hAlign='LEFT')
 q.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),teal),('VALIGN',(0,0),(-1,-1),'TOP'),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F1F6F7')]),('LINEBELOW',(0,0),(-1,-1),.35,line),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6)]));return q
def ls(x):return ', '.join(map(str,x)) if x else 'None'
def dates(w,o):
 fmt=lambda t:datetime.fromtimestamp(t/1000,timezone(timedelta(hours=o))).strftime('%d %b %Y')
 return fmt(w['start'])+' - '+fmt(w['end'])
base=fitz.open(sys.argv[1]);reports=json.load(open(sys.argv[2]));story=[]
def page(r,title,first=False):
 if not first:story.append(PageBreak())
 story.extend([p(r['name'].upper()+'  /  BHRIGU NANDI NADI','label'),p(title,'title')])
def onpage(c,d):
 w,h=A4;c.setStrokeColor(line);c.line(18*mm,h-16*mm,w-18*mm,h-16*mm);c.setFillColor(teal);c.setFont('B',9);c.drawString(18*mm,h-12*mm,'JYOTISH  |  BNN ANALYSIS APPENDIX');c.setFillColor(muted);c.setFont('R',8);c.drawString(18*mm,12*mm,'Traditional source-rule screening  |  not a reliable event forecast');c.drawRightString(w-18*mm,12*mm,str(len(base)+d.page))
for i,r in enumerate(reports):
 b=r['bnn'];x=b['positions'];st=b['stats']
 page(r,'BNN overview and natal chains',i==0)
 story.extend([p(r['birthLabel']+' · Lahiri sidereal','note'),p('BNN here uses sign relationships and within-sign degrees: 12th behind; same, fifth and ninth sign core; second ahead. Seventh sign is separate context. The terms behind and ahead are symbolic ordering, not dated events.'),p('Source coverage: '+str(st['matchedPairs'])+' unique ordered pair keys matched out of '+str(st['sourcePairs'])+'; '+str(st['careerMatched'])+' matched profession screens of '+str(st['careerEvaluated'])+' evaluable. Two complex source expressions are not automatically evaluated. These are counts of rules, not probabilities.'),p('Planetary chain calculations','sub')])
 def seq(gg):return ' → '.join(g+' '+format(x[g]['degree'],'.1f')+'°'+(' R' if x[g]['retro'] else '') for g in gg) or 'None'
 rows=[['Anchor / sign','12th behind','1, 5, 9 core','2nd ahead','7th opposite']]
 for g,a in b['paths'].items():rows.append([g+' / '+signs[x[g]['sign']],seq(a['behind']),seq(a['core']),seq(a['ahead']),ls(a['opposite'])])
 story.extend([table(rows,[.18,.15,.34,.20,.13]),Spacer(1,9),p('Retrograde projection (separate, not counted in natal chain): '+ls([g+': '+ls(a['retroProjection']) for g,a in b['paths'].items() if a['retroProjection']]),'note'),p('Mutual sign exchanges: '+ls([' / '.join(a) for a in b['exchanges']]),'note')])
 page(r,'Ordered combinations and career')
 seen={}
 for a in b['paths'].values():
  for e in a['edges']:
   if e['status']=='matched':seen[e['key']]=e
 story.extend([p('The ordered pair is looked up by its exact source key. Topic labels identify the subjects discussed by a source; selected statements are summarized as traditional themes, not guaranteed events.'),table([['Ordered pair / key','Traditional theme / indexed topics']]+[[v['from']+' → '+v['to']+' ('+k+')',(v.get('reading') or 'Source topic context only.')+' Topics: '+ls(v['topics'])] for k,v in seen.items()],[.27,.73]),Spacer(1,8),p('Career and business lens','sub')])
 story.extend([p('Saturn in '+signs[x['Saturn']['sign']]+'. Core and adjacent links: '+('; '.join(v['g']+' ('+v['relation']+'): '+v['theme'] for v in b['careerThemes']) or 'None')+'. Adjacent links are contextual rather than core formula matches.'),p('Specific profession screens: '+ls([v['category']+' ['+v['expression']+']' for v in b['career'] if v['status']=='matched'])+'. A match does not establish the actual profession.','note')])
 for idx in [0,6]:
  page(r,'Life-area Phaladesh · houses '+str(idx+1)+' to '+str(idx+6))
  for a in b['areas'][idx:idx+6]:
   story.extend([p('H'+str(a['house'])+' · '+a['title'],'sub'),p('BNN karakas: '+ls(a['anchors'])+'. Core links: '+ls(a['links'])+'. Active Dasha links: '+ls(a['active'])+'.','body'),p('KP: '+(' ; '.join(v['name']+' '+('matched' if v['matched'] else 'not matched')+' / '+('active' if v['active'] else 'not active') for v in a['kp']) or 'No mapped cusp rule')+'. Varga: '+('; '.join('D'+str(v['d'])+' '+v['anchors'] for v in a['vargas']) or 'Unavailable')+'.','note')])
 page(r,'Education, timing and progression')
 edu=b['education']
 story.extend([p('Mercury and education','sub'),p('Promoter links: '+ls(edu['promoters'])+'. Alternative-study or adjustment themes: '+ls(edu['streamChanges'])+'. Research expression (Sun or Jupiter plus Rahu): '+('matched' if edu['research'] else 'not matched')+'. Same-sign Jupiter and Sun contact to natal Mercury: '+('matched' if edu['transit'] else 'not matched')+'.'),p('Jupiter / Saturn sampled same-sign contact windows','sub')])
 windows=[w for w in b['scan']['windows'] if w['g'] in ['Jupiter','Saturn'] and w['relation']=='Same sign']
 if windows:
  story.append(table([['Transit / natal anchor','Sampled date window (end exclusive)','Mapped KP overlap']]+[[w['g']+' → '+w['h'],dates(w,r['offset']),ls(sorted(set(v for a in b['areas'] for q in a['windows'] if q['g']==w['g'] and q['h']==w['h'] and q['start']==w['start'] for v in q['kpOverlap'])))] for w in windows],[.26,.34,.40]))
 else:story.append(p('No same-sign contact in sampled interval.'))
 story.extend([Spacer(1,7),p('Scan: '+str(b['scan']['samples'])+' samples at '+str(b['scan']['stepDays'])+' day intervals. A sampled interval is not an exact ingress or an event date. KP overlap is only co-occurrence of rule windows.','note'),p('Jupiter symbolic progression: supplied six 12-year rounds','sub'),table([['Age','Focus sign / lord','Linked planets','Active']]+[[v['years'],signs[v['sign']]+' / '+v['lord'],ls(v['all']),'Yes' if v['active'] else 'No'] for v in b['rounds']],[.12,.29,.47,.12]),Spacer(1,7),p('This progression convention is not an observed Jupiter return calculation. The source specifies ages 0 - 72; age beyond these rounds is not inferred.','note')])
buffer=BytesIO();doc=SimpleDocTemplate(buffer,pagesize=A4,leftMargin=18*mm,rightMargin=18*mm,topMargin=23*mm,bottomMargin=20*mm);doc.build(story,onFirstPage=onpage,onLaterPages=onpage)
appendix=fitz.open(stream=buffer.getvalue(),filetype='pdf');base.insert_pdf(appendix);base.set_metadata({'title':'Native and Partner | Natal Kundli and BNN analysis','author':'Jyotish report centre','subject':'Agent68 narrative and Agent69 BNN appendix'});base.save(sys.argv[3],garbage=3,deflate=True);print('Pages:',len(base),'appendix:',len(appendix))
