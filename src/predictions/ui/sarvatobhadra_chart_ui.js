/* Agent 23: reference-style chart facade, separate Tara and transcript views.
   81 cells / ordinary 108 quarters / Abhijit overlap. No change to the
   underlying Rau calculation convention or the natal Dasha state. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,X=root.SBC_EXTENDED;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const signHindi=['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
const starsHindi=['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्व फाल्गुनी','उत्तर फाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्व भाद्रपद','उत्तर भाद्रपद','रेवती'];
const starsShort=['Asw','Bha','Kri','Roh','Mri','Ard','Pun','Pus','Asl','Mag','PPa','UPa','Has','Cit','Swa','Vis','Anu','Jye','Mul','PAs','UAs','Sra','Dha','Sat','PBa','UBa','Rev'];
const starLords=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const signLords=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const palette={Ketu:'#c4c6c6',Venus:'#efb1ee',Sun:'#fff193',Moon:'#ffe1c4',Mars:'#f4a7a4',Rahu:'#d1d4d5',Jupiter:'#ffd19a',Saturn:'#a9def1',Mercury:'#c8e6a0',Abhijit:'#e4b3a2'};
const grades={supportive:'#c9efc8',challenging:'#ffc6c3',neutral:'#e2e8f0',conditional:'#f5dd9e',undetermined:'#e2e8f0'};
const names=['Janma','Sampath','Vipath','Kshemya','Pratwara','Sadhaka','Naidhana','Maitra','Parama Maitra'];
const themes=['Danger / caution (traditional)','Wealth & prosperity','Loss / accident symbolism','Prosperity','Loss in business (traditional)','Success','Mortality symbolism (not literal)','Friendship','Intimate friendship'];
const hTithi={Nanda:'नन्दा',Bhadra:'भद्रा',Jaya:'जया',Rikta:'रिक्ता',Purna:'पूर्णा'};
const hLetters={'1:2':'अ','1:3':'व / ब','1:4':'क','1:5':'ह','1:6':'ड','2:1':'ल','2:7':'म','3:1':'च','3:7':'ट','4:1':'ध','4:7':'प / श / न','5:1':'स','5:7':'र','6:1':'ग','6:7':'त','7:2':'ख','7:3':'ज','7:4':'भ','7:5':'य','7:6':'न'};
const abb={Sun:'Su',Moon:'Mo',Mars:'Ma',Mercury:'Me',Jupiter:'Ju',Venus:'Ve',Saturn:'Sa',Rahu:'Ra',Ketu:'Ke'};
const mod=(a,b)=>(a%b+b)%b;
function tara(base,target,policy='table'){
 const t=X.tara(base,target);if(!t)return null;
 const i=(t.count-1)%9;
 return {...t,name:names[i],grade:i===0?(policy==='video'?'supportive':policy==='agarwal'?'neutral':'challenging'):t.grade,theme:i===0?(policy==='video'?'Birth / supportive':policy==='agarwal'?'Birth / neutral':themes[0]):themes[i]};
}
function starInfo(c){
 const i=E.nakshatras27.indexOf(c.label);
 return i>=0?{number:i+1,short:starsShort[i],hindi:starsHindi[i],lord:starLords[i%9]}:c.label==='Abhijit'?{number:0,short:'Abh',hindi:'अभिजित्',lord:'Abhijit'}:null;
}
function color(c,report,theme='reference',policy='table'){
 if(theme==='contact')return '';
 const s=starInfo(c),i=signs.indexOf(c.label);
 if(s){const t=tara(report?.moon?.index,E.nakshatras27.indexOf(c.label),policy);return theme==='tara'?(t?grades[t.grade]:'#edd9cb'):palette[s.lord];}
 if(i>=0)return palette[signLords[i]];
 return c.type==='swara'?'#fffdf6':c.type==='akshara'?'#d6e6f4':c.type==='tithi'?'#f9dfc4':'#fff';
}
function label(c,theme='reference'){
 if(theme==='contact')return esc(c.referenceLabel);
 const s=starInfo(c),i=signs.indexOf(c.label);
 if(s)return '<span class="sbc-ref-star">'+String(s.number).padStart(2,'0')+' '+esc(s.short)+'</span><span class="sbc-ref-hindi" lang="hi">'+esc(s.hindi)+'</span><span class="sbc-ref-full">'+esc(c.label)+'</span>';
 if(i>=0)return '<span class="sbc-ref-zodiac">'+String.fromCodePoint(0x2648+i)+'</span><span class="sbc-ref-hindi" lang="hi">'+signHindi[i]+'</span><span class="sbc-ref-full">'+esc(c.label)+'</span>';
 if(c.type==='tithi')return esc(c.label)+'<span class="sbc-ref-hindi" lang="hi">'+hTithi[c.label]+'</span>';
 return esc(c.referenceLabel.split(' (')[0])+'<span class="sbc-ref-hindi" lang="hi">'+esc(hLetters[c.id]||c.referenceLabel.match(/\(([^)]+)\)/)?.[1]||'')+'</span>';
}
function taraBadge(c,report,policy='table'){
 if(c.type!=='nakshatra')return '';
 const t=tara(report?.moon?.index,E.nakshatras27.indexOf(c.label),policy);
 return t?'<span class="sbc-tara-chip sbc-tara-'+t.grade+'" title="'+esc(t.name+' · '+t.theme+' · inclusive count '+t.count)+'">'+esc(t.name)+' '+t.count+'</span>':'<span class="sbc-tara-chip sbc-tara-neutral">Abhijit · no Tara</span>';
}
function quarters(c){
 if(c.label==='Abhijit')return [];
 let q=E.padaNavamsas(c.label).map(p=>{
 const i=E.nakshatras27.indexOf(c.label),n=E.nak((i*4+p.pada-.5)*360/108,false);
 return {...p,syllable:E.birthSounds(n).syllable||'?',index:i,cellId:c.id};
 });
 if(c.side==='West'||c.side==='North')q.reverse();
 return q;
}
function quarterLabel(q){return 'P'+q.pada+' · D1 '+signs[q.sign-1]+' ('+q.sign+') · D9 '+signs[q.navamsa-1]+' ('+q.navamsa+') · '+q.syllable;}
function marks(reports,c,q){
 return reports.flatMap(({report,tag,kind})=>(report?.[kind]||[]).filter(p=>p.gridCell===c.id&&(!q||p.pada===q.pada)).map(p=>'<span class="sbc-quarter-marker" title="'+esc(tag+' '+p.planet+' · '+(q?quarterLabel(q):'Abhijit overlap'))+'">'+esc(tag+abb[p.planet])+'</span>')).join('');
}
function band(side,reports=[]){
 const horizontal=side==='East'||side==='West';
 const list=E.cells.filter(c=>c.side===side);
 return '<div class="sbc-ref-band sbc-band-'+side.toLowerCase()+'" aria-label="'+side+' pada, Navamsa, Rashi and sound band">'+
 '<div class="sbc-band-key">D1 · D9 · P · Sound</div>'+list.map(c=>{
 const qs=quarters(c);
 if(!qs.length)return '<div class="sbc-band-star sbc-band-abhijit" title="Abhijit spans 276°40′–280°53′20″; ordinary quarter numbering unavailable.">Abhijit · overlap'+marks(reports,c,null)+'</div>';
 return '<div class="sbc-band-star" data-band-star="'+c.id+'">'+qs.map(q=>'<div class="sbc-band-quarter" data-quarter="'+q.index+':'+q.pada+'" title="'+esc(c.label+' · '+quarterLabel(q))+'"><span class="sbc-band-sign" style="background:'+palette[signLords[q.sign-1]]+'">'+q.sign+'</span><span class="sbc-band-d9" style="background:'+palette[signLords[q.navamsa-1]]+'">'+q.navamsa+'</span><b class="sbc-band-pada">'+q.pada+'</b><span class="sbc-band-sound">'+esc(q.syllable)+'</span><span class="sbc-quarter-markers">'+marks(reports,c,q)+'</span></div>').join('')+'</div>';
 }).join('')+'<div class="sbc-band-key">'+(horizontal?side.toUpperCase():side)+'</div></div>';
}
function frame(inner,{bands=true,reports=[]}={}){
 return '<div class="sbc-reference-frame'+(bands?'':' sbc-frame-no-bands')+'">'+(bands?band('East',reports)+band('North',reports)+band('South',reports)+band('West',reports):'')+'<div class="sbc-reference-core">'+inner+'</div></div>';
}
function matrix(report,policy='table'){
 const base=report?.moon?.index;if(!Number.isInteger(base))return '';
 const rows=names.map((name,i)=>{
 const samples=[i,i+9,i+18].map(k=>tara(base,mod(base+k,27),policy));
 return '<tr><th scope="row">'+esc(name)+'</th><td>'+esc(samples[0].theme)+'</td>'+samples.map(t=>'<td class="sbc-tara-'+t.grade+'"><b>'+t.count+'</b> '+esc(t.star)+'</td>').join('')+'<td><span class="sbc-tara-chip sbc-tara-'+samples[0].grade+'">'+esc({supportive:'Benefic',challenging:'Malefic / caution',neutral:'Neutral'}[samples[0].grade])+'</span></td></tr>';
 }).join('');
 const moon=report.points?.find(p=>p.planet==='Moon'),mt=moon?tara(base,moon.index,policy):null;
 return '<div class="sbc-meta"><strong>Navatara · birth Moon '+esc(E.nakshatras27[base])+'</strong>'+(mt?' · Transit Moon '+esc(mt.star+' / '+mt.name+' ('+mt.count+')'):'')+'</div><div class="sbc-table-wrap"><table class="sbc-table sbc-tara-matrix"><thead><tr><th>Tara</th><th>Traditional theme</th><th>1st series</th><th>2nd series</th><th>3rd series</th><th>Nature</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="sbc-muted">Inclusive ordinary 27-star count. Abhijit has no separate Tara. Janma convention is display-only; existing prediction scores retain their source-specific rules. Traditional themes are not predictions of accidents, mortality or investment outcomes.</p>';
}
function legend(){
 return '<div class="sbc-ref-legend"><strong>Reference lord palette (not a nature score)</strong>'+Object.entries(palette).map(([lord,bg])=>'<span style="background:'+bg+'">'+esc(lord)+'</span>').join('')+'</div><p class="sbc-muted">D1 / D9 sign numbering: '+signs.map((s,i)=>(i+1)+' '+s).join(' · ')+'</p>';
}
function controls(prefix='sbc'){
 return '<label>Chart colours<select id="'+prefix+'ChartTheme"><option value="reference">Reference · star/sign lords</option><option value="tara">Tara · benefic / malefic</option><option value="contact">Previous · Vedha colours</option></select></label><label>Janma Tara<select id="'+prefix+'TaraPolicy"><option value="table">Your table · caution</option><option value="video">Video · supportive</option><option value="agarwal">Agarwal · neutral</option></select></label>';
}
function transcript(report){
 const r=report,base=r?.moon;if(!base)return '';
 const count28=(star,n)=>{const i=E.nakshatras28.indexOf(star);return i<0?'—':E.nakshatras28[mod(i+n-1,28)];};
 const sun=r.points?.find(p=>p.planet==='Sun');
 const sensitiveNames={1:'Janma',10:'Karma',16:'Sanghatika',18:'Samudayika',19:'Adhana',23:'Vinasa',26:'Jati (video order)',27:'Desha (video order)',28:'Abhisheka'};
 const positions=Object.keys(sensitiveNames).map(Number).map(n=>'<tr><td>'+n+'</td><td>'+esc(sensitiveNames[n])+'</td><td>'+esc(count28(base.gridStar,n))+'</td><td>'+esc(r.sensitive?.find(s=>s.offset===n)?.name||'Not same offset in selected scheme')+'</td></tr>').join('');
 const upa=sun?Object.entries(E.constants.UPA).map(([n,name])=>'<tr><td>'+esc(name)+'</td><td>'+n+'</td><td>'+esc(E.nakshatras27[mod(sun.index+Number(n)-1,27)])+'</td><td>'+esc(r.upagrahas?.find(u=>u.offset===Number(n))?.star||'—')+'</td></tr>').join(''):'';
 const speed=r.points?.filter(p=>['Mars','Mercury'].includes(p.planet)).map(p=>{const threshold=p.planet==='Mars'?39/60+1/3600:1.7;return '<tr><td>'+p.planet+'</td><td>'+esc(Number.isFinite(p.speed)?p.speed.toFixed(5):'—')+'</td><td>'+threshold.toFixed(5)+'</td><td>'+esc(!Number.isFinite(p.speed)?'Unknown':p.speed<0?'Retrograde · right':p.speed>threshold?'Fast · left':'Direct · front')+'</td><td>'+esc(p.motion)+'</td></tr>';}).join('')||'';
 return '<details class="sbc-details"><summary>Transcript cross-check · video vs selected engine</summary><p class="sbc-muted">4:18–7:11: 81 cells; 16 vowels, 20 consonants, 28 stars, 12 signs and 5 weekday/tithi cells. 15:14–17:30: seven Nadi groups. 17:37–18:43: Janma described positively; Vipat, Pratyari, Naidhana challenging. 26:04–28:17: Sun, Moon, Rahu and Ketu cast all three directions; direct front, fast left, retrograde right. Front star only; diagonal cells traversed. These match the geometric engine.</p><h5>Measured speed examples (19:04–25:54)</h5><p class="sbc-muted">Video gives Mars 39′01″/day, Mercury about 1.7°/day. Remaining speed thresholds not reliably recoverable from the automatic transcript. Solar-distance heuristic is not used as measured speed.</p><div class="sbc-table-wrap"><table class="sbc-table"><thead><tr><th>Planet</th><th>°/day</th><th>Video fast cutoff</th><th>Video classification</th><th>Selected engine</th></tr></thead><tbody>'+speed+'</tbody></table></div><h5>Sensitive stars · 28-star comparison (30:09–32:53)</h5><p class="sbc-muted">Transcript appears to list these offsets. 16/18 and the names of 26/27 are imperfectly transcribed; the traditional labels shown are cross-referenced to the supplied books, not independently certified video wording. These are reference comparisons, not additional scored contacts.</p><div class="sbc-table-wrap"><table class="sbc-table"><thead><tr><th>Inclusive offset</th><th>Traditional label</th><th>Video 28-star count</th><th>Selected scheme at same offset</th></tr></thead><tbody>'+positions+'</tbody></table></div><h5>Solar Upagrahas · 27 vs selected count (32:03–32:53)</h5><div class="sbc-table-wrap"><table class="sbc-table"><thead><tr><th>Upagraha</th><th>Offset</th><th>Video 27 stars</th><th>Selected engine</th></tr></thead><tbody>'+upa+'</tbody></table></div><p class="sbc-muted">33:01–34:13: Latta counts from transit graha, forwards/backwards (Rau mode already supports these). 28:17–30:02: natural planetary nature, Moon phase and Mercury association; exact phase and association cutoffs differ among sources. Reference modes are retained separately; no double-counted Vedha or fabricated threshold.</p></details>';
}
root.SBC_REFERENCE_CHART=Object.freeze({tara,starInfo,color,label,taraBadge,quarters,quarterLabel,band,frame,matrix,controls,legend,transcript,palette});
})(typeof window!=='undefined'?window:globalThis);
