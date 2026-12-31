/* Agent149: age-appropriate Varshaphala narrative.
 * Life stage is a configurable editorial lens, not a natal promise or timing gate.
 * Annual dignity and 5° Tajika angular contact screen are separate from natal evidence.
 */
(function(root){'use strict';
const F=Number.isFinite,mod=(x,m=12)=>((x%m)+m)%m,G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),SIG=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],LORD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),list=a=>Array.isArray(a)?a.join(', ')||'none':'unavailable',h=x=>Number.isInteger(x)?'H'+x:'unavailable',sg=x=>F(x)?Math.floor(mod(x,360)/30):null,rel=(anchor,n)=>mod(anchor+n-2)+1;
const stageDefs=[
 [0,6,'Infancy and early childhood',[
 ['Physical development, comfort, appearance, caregiver-assisted well-being','Safe play, rest, predictable routines'],
 ['Family bonding, feeding routines, speech and early language','Responsive communication and caregiver support'],
 ['Siblings, play, sensory exploration, early movement','Gentle supervision, communication and safe outings'],
 ['Mother and caregivers, home, housing, comfort, attachment','Stable nurturing environment and home arrangements'],
 ['Play, creativity, learning through curiosity, early wisdom','Age-appropriate play and encouragement'],
 ['Daily care, maternal uncle, care routines and support','Health concerns require pediatric assessment; no chart diagnosis'],
 ['Relationships with caregivers and familiar people','Attachment and respectful interaction; no spouse forecast'],
 ['Family adjustments and changes in care arrangements','Support during transitions; no illness or mortality forecast'],
 ['Father, grandparents, elders, family traditions, luck-related family support and guidance','Supportive elder contact and family values'],
 ['Parents’ work, household routine and parental example','Caregiving arrangements and consistent structure'],
 ['Family support, older siblings and play companions','Encourage safe social contact'],
 ['Sleep, rest, quiet time, travel with parents','Maintain routines and supervision']]],
 [6,12,'Primary education and discovery',[
 ['Physical confidence, personal habits and play','Comfortable routines, self-esteem'],
 ['Speech, reading aloud, family, early money awareness','Practice expression and healthy family communication'],
 ['Writing, handwriting, siblings, courage and short journeys','Encouraging practice and safe travel'],
 ['Home, mother, learning space and preliminary education','Support study routines and a secure home'],
 ['Creativity, wisdom, games, memory, school interests','Encourage curiosity and learning at the child’s pace'],
 ['Homework routines, school responsibilities, maternal uncle','Balanced workload and truthful feedback'],
 ['Classmates, friendship, cooperation and shared play','Teach boundaries and inclusion'],
 ['Adjustment to school or family changes, learning resilience','Provide reassurance and adult support'],
 ['Father, grandparents, teachers, values, learning opportunities and educational outings','Mentoring, reading and opportunities to explore'],
 ['School achievement, responsibility and teacher guidance','Encourage effort rather than predicting rank'],
 ['Friends, teams, clubs and older siblings','Inclusive peer relationships'],
 ['Rest, holidays, quiet activities and family travel','Regular sleep and safe supervision']]],
 [12,18,'Adolescence and secondary education',[
 ['Self-image, appearance, identity, personal interests','Respect changing body image and privacy'],
 ['Family communication, speech, financial literacy','Discuss expectations and budgeting appropriately'],
 ['Courage, travel, writing, siblings and skills','Promote safe exploration and effective communication'],
 ['Home environment, mother, comfort and study space','Protect stability and study time'],
 ['Creativity, wisdom, exams, hobbies and friendships','Support interests without academic outcome guarantees'],
 ['School routine, competition, mentors and responsibilities','Balance commitments and seek help when needed'],
 ['Peer relationships, teamwork and age-appropriate social boundaries','No marriage or adult partnership projection'],
 ['Life changes, uncertainty and emotional support','Encourage support from trusted adults'],
 ['Father, teachers, grandfather, higher-study choices, luck themes and travel','Explore interests and evidence-based education options'],
 ['Skills, achievement, leadership and career exploration','Career interests, not a career guarantee'],
 ['Friends, clubs, group activity and aspirations','Healthy relationships and attainable goals'],
 ['Rest, privacy, family journeys and reflective interests','Allow healthy independence with appropriate safeguards']]],
 [18,26,'Early adulthood and independence',[
 ['Appearance, identity, courage, personal initiative and well-being','Build independent habits and realistic priorities'],
 ['Wealth, savings, speech, family and financial independence','Review actual resources and obligations'],
 ['Short travel, writing, siblings, contracts and skills','Check documents and commitments'],
 ['Home environment, mother, property, heritage, comfort','Discuss family circumstances and feasible arrangements'],
 ['Wisdom, creativity, love, learning, examinations and children-related context if applicable','Respect choices; no fertility or medical forecast'],
 ['Work routines, service, job competition, disputes, maternal uncle, domestic helpers and subordinate relationships','Use verified information for health and disputes'],
 ['Partner, marriage if relevant, business cooperation and in-laws if applicable','Discuss mutual expectations; no assumption of marriage'],
 ['Shared assets, inheritance, insurance, investment, setbacks and uncertainty','Verify documents; no prediction of gains, disease or death'],
 ['Father, grandparents, teacher, luck, pilgrimage, long travel and donation','Explore opportunities and values based on real circumstances'],
 ['Career, job, boss, professional direction and recognition','Use skills, feedback and actual opportunities'],
 ['Income, friends, networks, aspirations and gains','Separate real earnings from symbolic expectations'],
 ['Foreign travel, expenses, reflection, charity and rest','Plan practical arrangements and account for costs']]],
 [26,30,'Establishing work, family and assets',[
 ['Identity, body presentation, personal responsibility and comfort','Balance responsibilities and daily routines'],
 ['Wealth, income, family, savings and speech','Review actual commitments and family needs'],
 ['Courage, contracts, siblings, short journeys and communication','Check agreements and deadlines'],
 ['Home, mother, property, heritage, house purchase and vehicles','Verify tenure, title and affordability'],
 ['Love, wisdom, creativity, children and education if relevant','Support learning and family choices'],
 ['Career routine, job, services, colleagues, maternal uncle, court-case context, domestic helpers and disputes','Actual employment, health and court matters require relevant evidence'],
 ['Marriage, spouse, parents-in-law, family gifts or contributions (no coercive dowry), and business partnerships if applicable','Mutual consent, agreements and existing relationships'],
 ['Inheritance, insurance, shared property, family transitions and investment context','Check verified claims and obligations; no mortality or disease prediction'],
 ['Father, grandparents, mentors, distant travel, pilgrimage and luck themes','Explore real opportunities and family obligations'],
 ['Career, business, projects, fame, boss, staff and professional transitions','Maintain documented professional commitments'],
 ['Gains, income, network, friends and goals','Track actual results and receipts'],
 ['Foreign travel, expenses, donations, prayer and reflection','Verify travel and financial arrangements']]],
 [30,45,'Building household, career and enterprise',[
 ['Identity, appearance, energy management and leadership','Balance commitments and personal time'],
 ['Income, savings, family, communication and resource planning','Review records and obligations'],
 ['Contracts, communication, siblings, short journeys and courage','Check documentation and commitments'],
 ['Home, mother, property, vehicles, comfort and family arrangements','Verify property documents and maintenance'],
 ['Children’s education if applicable, creativity, learning, love and mentoring','Support chosen family and learning decisions'],
 ['Work, staff, competitors, obligations, uncle and disputes','Seek qualified help where needed'],
 ['Marriage, partner, clients, in-laws and business relations if applicable','Maintain mutual dialogue and clear agreements'],
 ['Insurance, inheritance, joint assets and restructuring','Verify claims and liabilities; no prognosis'],
 ['Father, elders, mentoring, long travel, values and pilgrimage','Make time for family and personal values'],
 ['Career progression, business, projects, team leadership and public work','Evaluate actual skills and contracts'],
 ['Income, clients, networks, gains and aspirations','Track documented outcomes'],
 ['Foreign affairs, expenses, donations, retreat and rest','Plan actual travel and resources']]],
 [45,60,'Consolidation, family responsibilities and professional direction',[
 ['Self-image, appearance, personal routines and leadership','Balance work and rest'],
 ['Income, savings, family responsibilities and communication','Organize records and obligations'],
 ['Contracts, siblings, skills, local travel and communication','Manage documentation'],
 ['Home, property, mother, vehicles and family heritage','Verify arrangements and care needs'],
 ['Children or younger relatives if relevant, mentoring, creativity and wisdom','Support without assuming family circumstances'],
 ['Service, work routine, colleagues, disputes and care obligations','Qualified support for real matters'],
 ['Spouse, partnership, clients, in-laws and shared work if applicable','Clarify expectations and agreements'],
 ['Insurance, shared resources, inheritance and transition planning','Document actual terms; no death or disease prediction'],
 ['Father, elders, teachers, long travel, pilgrimage and personal philosophy','Consider values and family contact'],
 ['Career, enterprise, leadership, succession and recognition','Review professional responsibilities and skills'],
 ['Networks, income, gains, goals and support','Use documented results'],
 ['Expenses, foreign trips, charity, rest and reflection','Plan practical commitments']]],
 [60,75,'Later adulthood and mentoring',[
 ['Personal independence, appearance, comfort and daily routine','Respect preferences and seek professional care when needed'],
 ['Household resources, family and communication','Keep records accessible and updated'],
 ['Siblings, writing, communication and local travel','Plan accessibility and communication'],
 ['Home, comfort, accessibility, family and mother-related context if relevant','Review living arrangements'],
 ['Mentoring, creativity, grandchildren or younger relatives if applicable','Respect chosen family circumstances'],
 ['Daily routines, support arrangements, service and disputes','Qualified support for actual needs'],
 ['Companionship, partner, shared responsibilities and clients if relevant','Respect agency and communication'],
 ['Insurance, shared assets, inheritance planning and life transitions','Professional guidance for real decisions; no mortality forecast'],
 ['Values, teachers, pilgrimage, long journeys and elders','Choose safe and meaningful activities'],
 ['Professional experience, voluntary roles, consulting or retirement if relevant','Assess preferences and actual circumstances'],
 ['Friends, networks, resources, interests and goals','Maintain desired social connections'],
 ['Rest, reflection, charity, travel and expenses','Plan accessibility and practical arrangements']]],
 [75,90,'Elder years and continuity',[
 ['Comfort, identity, appearance, mobility preferences and daily autonomy','Support the person’s preferences; health evaluation is clinical'],
 ['Family communication, household resources and continuity','Accessible records and respectful assistance'],
 ['Contact with siblings, messages, writing and local outings','Arrange desired communication and transport'],
 ['Home, accessibility, comfort and caregivers if relevant','Respect living preferences'],
 ['Creativity, memories, mentorship and descendants if applicable','Enjoy chosen interests and relationships'],
 ['Care routines, service, helpers, obligations and administrative matters','Seek qualified help for actual needs'],
 ['Companionship, family cooperation and shared arrangements','Respect consent and independence'],
 ['Continuity of shared assets, insurance and legacy planning','Use factual documentation; no end-of-life timing'],
 ['Values, spiritual interests, teachers and family traditions','Respect beliefs and accessibility'],
 ['Experience, voluntary contribution and legacy of work','Honor individual choices'],
 ['Friends, family gatherings, support networks and wishes','Promote desired social contact'],
 ['Rest, reflection, quiet interests, travel if desired and expenses','Maintain comfortable arrangements']]],
 [90,120,'Advanced elder years and personal preferences',[
 ['Comfort, identity, appearance and personal autonomy','Respect preferences, not a forecast of reaching this age'],
 ['Family and household communication, resources and support','Ensure accessible information and mutual respect'],
 ['Conversation, writing, contact with relatives and outings if desired','Adapt to individual preferences'],
 ['Home, familiar surroundings, comfort and assistance','Respect agency and actual needs'],
 ['Memories, interests, creativity and younger relatives if applicable','Encourage meaningful chosen activities'],
 ['Daily care arrangements and administrative support','Clinical or practical needs require real assessment'],
 ['Companionship and family relationships if applicable','Consent, privacy and respectful assistance'],
 ['Shared resources, continuity and legacy arrangements','No forecast of death, illness or cause of death'],
 ['Beliefs, guidance, family traditions and reflection','Respect personal beliefs'],
 ['Recognition of experience and valued contributions','Respect individual interests'],
 ['Family contact, networks and support','Facilitate desired relationships'],
 ['Rest, quiet interests, spiritual reflection and expenses','Support comfort and practical preferences']]]
];
const stages=stageDefs.map(([min,max,label,houses])=>({min,max,label,houses:houses.map(([topics,caution],i)=>({house:i+1,topics,caution}))}));
const family=[
 {name:'Mother / caregiver',anchor:4,source:'H4',karaka:['Moon'],min:0},{name:'Father / caregiver',anchor:9,source:'H9 (H10 cross-check)',karaka:['Sun'],min:0},
 {name:'Younger sibling',anchor:3,source:'H3',karaka:['Mars'],min:0},{name:'Elder sibling',anchor:11,source:'H11',karaka:['Jupiter'],min:0},
 {name:'Maternal uncle (younger sibling of mother)',anchor:rel(4,3),source:'3rd from H4',karaka:['Mercury'],min:0},{name:'Maternal elder sibling',anchor:rel(4,11),source:'11th from H4',karaka:['Mercury'],min:0},
 {name:'Paternal uncle (younger sibling of father)',anchor:rel(9,3),source:'3rd from H9',karaka:['Sun','Mars'],min:0},{name:'Paternal elder sibling',anchor:rel(9,11),source:'11th from H9',karaka:['Sun'],min:0},
 {name:'Maternal grandfather',anchor:rel(4,9),source:'9th from H4',karaka:['Sun'],min:0},{name:'Maternal grandmother',anchor:rel(4,4),source:'4th from H4',karaka:['Moon'],min:0},
 {name:'Paternal grandfather',anchor:rel(9,9),source:'9th from H9',karaka:['Sun'],min:0},{name:'Paternal grandmother',anchor:rel(9,4),source:'4th from H9',karaka:['Moon'],min:0},
 {name:'Teacher / mentor',anchor:9,source:'H9',karaka:['Jupiter'],min:6},{name:'Friends / networks',anchor:11,source:'H11',karaka:['Mercury'],min:6},
 {name:'Partner / spouse (if applicable)',anchor:7,source:'H7',karaka:['Venus'],min:18},{name:'Father-in-law (if applicable)',anchor:rel(7,9),source:'9th from H7',karaka:['Sun'],min:18},
 {name:'Mother-in-law (if applicable)',anchor:rel(7,4),source:'4th from H7',karaka:['Moon'],min:18},{name:'Child / younger relative (if applicable)',anchor:5,source:'H5',karaka:['Jupiter'],min:18},
 {name:'Boss / authority',anchor:10,source:'H10',karaka:['Sun','Saturn'],min:18},{name:'Staff / service relationships',anchor:6,source:'H6',karaka:['Saturn'],min:18},
 {name:'Grandchild (if applicable)',anchor:rel(5,5),source:'5th from H5',karaka:['Jupiter'],min:30}
];
const bodySymbols=[
 ['Head / face','Animated expression, direct or energetic presentation'],['Face / neck / voice','Steady presentation, composed expression'],['Shoulders / arms / hands','Expressive gestures, animated communication'],['Chest / torso','Gentle or protective presentation'],['Upper back / chest','Visible, expressive or confident bearing'],['Abdomen','Orderly or precise presentation'],['Waist / lower back','Balanced or poised presentation'],['Pelvis','Reserved, focused or intense expression'],['Hips / thighs','Open, active or expansive presentation'],['Knees / skeletal frame','Reserved, structured or composed bearing'],['Calves / ankles','Individualistic or unconventional presentation'],['Feet','Soft, adaptable or reflective expression']
];
function stage(age){return Number.isInteger(age)&&age>=0&&age<120?stages.find(s=>age>=s.min&&age<s.max):null;}
function bodyProfile(ctx){const a=sg(ctx?.natal?.asc?.sid),m=ctx?.life?.houses?.[0]??ctx?.houses?.[0];if(a===null)return {status:'unavailable'};const lord=LORD[a],p=ctx.natal.planets?.[lord],n=ctx.natal.planets?.Moon,d=ctx.charts?.[9]?.asc;return {status:'calculated',sign:SIG[a],lord,element:['Fire','Earth','Air','Water'][a%4],mode:['Movable','Fixed','Dual'][a%3],ascDegree:mod(ctx.natal.asc.sid,30),lordHouse:F(p?.sid)?rel(1,mod(sg(p.sid)-a)+1):null,moonSign:SIG[sg(n?.sid)]??null,navamsa:Number.isInteger(d)?SIG[d]:null,occupants:m?.occupants??[],aspects:m?.aspects??[],region:bodySymbols[a][0],appearance:bodySymbols[a][1],text:SIG[a]+' Lagna is traditionally associated with '+bodySymbols[a][0]+' symbolism and '+bodySymbols[a][1].toLowerCase()+'. This describes interpretive archetypes, not observed anatomy, skin colour, height, body size, health or physical development. Actual appearance and health cannot be inferred from a natal chart.'};}
const tone=(pos,neg,known=true)=>!known?'undetermined':pos.length&&neg.length?'mixed':pos.length?'supportive':neg.length?'challenging':'neutral';
function direction(p,g){return F(p?.sid)?root.NATAL_HOUSE_SYNTHESIS?.dignity(g,sg(p.sid))??'Undetermined':'Undetermined';}
function contacts(v,lord){const q=v.planets?.[lord];if(!C.includes(lord)||!F(q?.sid))return [];return C.filter(g=>g!==lord&&F(v.planets?.[g]?.sid)).flatMap(g=>{const distance=Math.min(mod(v.planets[g].sid-q.sid,360),mod(q.sid-v.planets[g].sid,360)),a=[0,60,90,120,180].find(x=>Math.abs(distance-x)<=5);return a===undefined?[]:[{g,angle:a,distance,orb:Math.abs(distance-a),tone:[60,120].includes(a)?'supportive':[90,180].includes(a)?'challenging':'neutral'}];});}
function build(v,{mudda=[],natalHouses=[],method='mudda',start=null,end=null,natalSegments=[]}={}){const st=stage(v?.age),asc=sg(v?.asc?.sid);if(!st||asc===null||!v?.planets)return {status:'unavailable',reason:'Valid solar-return chart and age required.'};
 const lords=Array.from({length:12},(_,i)=>LORD[mod(asc+i)]),periods=mudda.filter(x=>F(x.start)&&F(x.end)&&x.end>x.start).map(x=>({lord:x.lord,start:F(start)?Math.max(start,x.start):x.start,end:F(end)?Math.min(end,x.end):x.end,house:v.planets[x.lord]?.house??null,dignity:direction(v.planets[x.lord],x.lord)})).filter(x=>x.end>x.start);
 const houses=st.houses.map(t=>{const n=t.house,s=mod(asc+n-1),lord=lords[n-1],pl=v.planets[lord],d=direction(pl,lord),occ=G.filter(g=>v.planets[g]?.house===n),asp=contacts(v,lord),support=[],challenge=[];
 if(['Own sign','Exalted'].includes(d))support.push(lord+' '+d);if(d==='Debilitated')challenge.push(lord+' debilitated');
 for(const a of asp){if(a.tone==='supportive')support.push(a.g+' '+a.angle+'° to '+lord);if(a.tone==='challenging')challenge.push(a.g+' '+a.angle+'° to '+lord);}
 const flags=[];if(v.muntha?.house===n)flags.push('Muntha in house');if(v.muntha?.lord===lord)flags.push('Muntha lord also house lord');if(v.planets[v.yearLord]?.house===n)flags.push('Year lord in house');if(v.yearLord===lord)flags.push('Year lord also house lord');if(v.planets[v.muntha?.lord]?.house===n)flags.push('Muntha lord occupies house');
 const linked=periods.filter(w=>w.lord===lord||w.house===n).map(w=>({...w,overlaps:natalSegments.filter(a=>a.start<w.end&&a.end>w.start).map(a=>({lord:a.lord,start:Math.max(a.start,w.start),end:Math.min(a.end,w.end),tone:a.houses?.[n-1]?.tone??null})),reason:[w.lord===lord?'annual house lord':null,w.house===n?'annual occupant':null].filter(Boolean).join(' + ')}));
 const nat=natalHouses[n-1],sahams=Object.entries(v.sahams??{}).filter(([k,x])=>x.house===n&&k!=='Roga'&&(v.age>=18||['Punya','Vidya','Yashas'].includes(k))).map(([k])=>k);
 const result=tone(support,challenge,d!=='Undetermined');
 const statement=(result==='supportive'?'Constructive annual rule context. ':result==='challenging'?'Competing annual rule context. ':result==='mixed'?'Both constructive and competing annual indicators. ':result==='undetermined'?'Annual evidence incomplete. ':'No directional annual dignity/contact signal. ')+t.topics+'. '+t.caution+'.';
 return {...t,sign:SIG[s],lord,lordHouse:pl?.house??null,dignity:d,occupants:occ,contacts:asp,support,challenge,tone:result,flags,periods:linked,natalTone:nat?.tone??'undetermined',sahams,statement};});
 const relatives=family.filter(r=>v.age>=r.min).map(r=>{const a=houses[r.anchor-1];return {...r,annualLord:a.lord,annualLordHouse:a.lordHouse,annualTone:a.tone,natalTone:a.natalTone,relativeCare:rel(r.anchor,6),relativeTransitions:rel(r.anchor,8),relativeRest:rel(r.anchor,12)};});
 return {status:'calculated',tajika150:root.AGENT150_TAJIKA?.select(v)??null,age:v.age,stage:st.label,min:st.min,max:st.max,asc:SIG[asc],ascDegree:mod(v.asc.sid,30),yearLord:v.yearLord,yearLordHouse:v.yearLordHouse??v.planets[v.yearLord]?.house??null,yearLordMethod:v.yearLordMethod??'heuristic',muntha:v.muntha,munthaLordHouse:v.planets[v.muntha?.lord]?.house??null,method,periods,houses,relatives,tajika:(v.tajikaYogas??[]).map(x=>({name:x.name,quality:x.quality})),doubleJanma:!!v.doubleJanma,bodyRegion:bodySymbols[asc][0],bodyPresentation:bodySymbols[asc][1],boundary:'Stage is an editorial context only. Annual 5° angular contacts and dignity are symbolic screens, not certified Tajika yogas or event probability; Muntha and year lord are topic contacts, not automatic positive/negative outcomes. Relationships are conditional; no prediction of illness, death, actual physical traits, fertility or court/financial outcomes.'};
}
const para=x=>'<p>'+E(x)+'</p>',badge=t=>'<span class="a68badge a68-'+E(t)+'">'+E(t)+'</span>',date=(t,o)=>F(t)?new Date(t+o*3600000).toISOString().slice(0,10):'—',table=(heads,rows)=>'<div class="a68table"><table><thead><tr>'+heads.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+E(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function bodyHTML(x){if(x?.status!=='calculated')return '';return '<h3>Body and appearance — natal archetype</h3>'+para(x.text)+para(x.sign+' · '+x.element+' · '+x.mode+' · Lagna lord '+x.lord+' '+h(x.lordHouse)+' · Moon '+(x.moonSign??'unavailable')+' · D9 Lagna '+(x.navamsa??'unavailable')+'. H1 occupants '+list(x.occupants)+'; natal aspects '+list(x.aspects.map(a=>a.planet+' ('+a.tone+')'))+'.');}
function header(x){if(x?.status!=='calculated')return para(x?.reason??'Age-specific context unavailable.');return '<h3>Age '+x.age+' · '+E(x.stage)+'</h3>'+para('Annual Lagna '+x.asc+'; Muntha '+h(x.muntha?.house)+' and Muntha lord '+x.muntha?.lord+' '+h(x.munthaLordHouse)+'; year lord '+x.yearLord+' '+h(x.yearLordHouse)+' ('+x.yearLordMethod+'). Body symbolism: '+x.bodyRegion+'; '+x.bodyPresentation+'.')+para('Existing Tajika yoga screens: '+list(x.tajika.map(t=>t.name+' ('+(t.quality??'unverified')+')'))+'. Dwijanma screen: '+(x.doubleJanma?'present':'not present')+'. These are heuristic chart checks, not outcomes.')+para(x.boundary)+(x.tajika150?.status==='calculated'?para('Tajika five-dignity comparison: '+x.tajika150.ruler+' (legacy '+x.tajika150.legacy+'); see Annual resultant Phaladesh for strength, Sahama and monthly detail. No production timing change.'):'');}
function houseHTML(x,offset=0){if(!x)return '';return '<p>Annual house '+h(x.house)+' '+E(x.sign)+' · '+E(x.lord)+' '+h(x.lordHouse)+' · '+E(x.dignity)+' · '+badge(x.tone)+' · natal '+badge(x.natalTone)+'</p>'+para('Occupants '+list(x.occupants)+'; supportive angular/dignity evidence '+list(x.support)+'; competing '+list(x.challenge)+'; topic contacts '+list(x.flags)+'; Saham placements (existing exploratory formulas) '+list(x.sahams)+'.')+para('Relevant '+(x.periods.length?'annual periods (not event dates): '+x.periods.map(w=>w.lord+' '+date(w.start,offset)+'–'+date(w.end,offset)+' ('+w.reason+(w.overlaps?.length?'; natal MD/AD '+w.overlaps.map(a=>a.lord+' '+date(a.start,offset)+'–'+date(a.end,offset)+(a.tone?' '+a.tone:'')).join(', '):'')+')').join('; '):'annual periods: no direct house-lord or occupant link')+'.')+para(x.statement);}
function relativeHTML(x){return '<details class="a78details"><summary>Family, relatives and relationship context</summary>'+para('Derived-house convention is counted inclusively from the relationship anchor; alternate traditions exist. The derived care, change and rest houses are descriptive only; no health or mortality forecast.')+table(['Relationship (if relevant)','Anchor / derivation','Karaka','Annual lord / placement','Annual / natal evidence','Derived 6 / 8 / 12'],x.relatives.map(r=>[r.name,h(r.anchor)+' · '+r.source,list(r.karaka),r.annualLord+' '+h(r.annualLordHouse),r.annualTone+' / '+r.natalTone,[r.relativeCare,r.relativeTransitions,r.relativeRest].map(h).join(' / ')]))+'</details>';}
function render(x,offset=0){if(x?.status!=='calculated')return header(x);return header(x)+x.houses.map(a=>'<details class="a78details"><summary>'+h(a.house)+' · '+E(a.topics)+' '+badge(a.tone)+'</summary>'+houseHTML(a,offset)+'</details>').join('')+relativeHTML(x);}
root.AGENT149_AGE=Object.freeze({stages,stage,family,rel,bodySymbols,bodyProfile,bodyHTML,build,header,houseHTML,relativeHTML,render,contacts});if(typeof module!=='undefined')module.exports=root.AGENT149_AGE;
})(typeof window!=='undefined'?window:globalThis);
