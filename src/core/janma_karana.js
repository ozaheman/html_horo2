/* Agent71. Astronomical half-tithi calculation and traditional, non-calibrated birth-Karana interpretation. */
(function(root){
'use strict';
const MOVABLE=['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
const FIXED=['Shakuni','Chatushpada','Naga'];
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const TITHIS=['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
const HOUSES=['identity and initiative','family, speech and resources','skills, communication and short journeys','home, property and domestic responsibilities','creativity, education and children','service, routines and problem-solving','partnerships, clients and agreements','shared resources and transitions','higher learning, philosophy and teachers','career, responsibility and public roles','networks and aspirations','reflection, expenditure and closure'];
// graha = convention in supplied lecture, not the deity list in Brihat Samhita.
const rows=[
['Bava','Indra','Sun','Leadership and initiative','Independent, expressive approach; seeks recognition and clear ownership.','Leadership, design presentation, project direction and entrepreneurial initiative.','Values appreciation; may prefer to make decisions independently.','Resource themes: independent effort, responsibility and recognition rather than guaranteed gains.','Confidence, initiative, visibility.','Avoid pride, comparison and taking sole credit; delegate and acknowledge contributors.','General constructive and lasting work','supportive'],
['Balava','Brahma','Moon','Adaptability and care','Responsive, imaginative, receptive to changing people and circumstances.','People-facing assignments, hospitality, creative work and varied responsibilities.','Values emotional connection and cooperation; may absorb others’ concerns.','Resource themes: household priorities and balancing changing commitments.','Adaptability, empathy, creativity.','Maintain regular routines, emotional boundaries and a manageable workload.','Learning, ceremonies and constructive activities','supportive'],
['Kaulava','Mitra','Mars','Connections and independent action','Sociable yet independent, with a practical, active style.','Networking, technical assignments, tools, engineering and teamwork.','Builds trust through shared interests; respects room for personal independence.','Resource themes: collaboration and practical skills; distinguish friendship from commercial obligations.','Initiative, rapport, technical interest.','Avoid overcommitment; verify assumptions and maintain confidentiality.','Friendship and cooperative undertakings','supportive'],
['Taitila','Aryaman','Mercury','Communication and problem-solving','Curious, articulate and versatile; enjoys solving unfamiliar problems.','Negotiation, commerce, design, writing, administration and varied projects.','Likes constructive dialogue; may change interests or plans quickly.','Resource themes: negotiation, information, contracts and communication.','Learning, persuasion, analysis.','Finish tasks, confirm details and keep records before taking on new commitments.','Formal responsibilities and constructive work','supportive'],
['Gara','Bhū','Jupiter','Building and steady growth','Methodical, purposeful and interested in durable results and learning.','Planning, construction, property-related work, teaching and operational organization.','Takes responsibility and may naturally mentor others.','Resource themes: stewardship, systematic planning and long-term projects.','Discernment, consistency, generosity.','Stay flexible; avoid overconfidence or giving advice when it is not requested.','Cultivation, building and practical undertakings','supportive'],
['Vanija','Śrī','Venus','Exchange, value and aesthetics','Commercially oriented, diplomatic, creative and attentive to presentation.','Trade, client relations, design, consultancy, negotiation and collaborative enterprise.','Enjoys reciprocity and harmony; relationships benefit from trust beyond transactions.','Resource themes: value creation, pricing and exchange; not a profit prediction.','Diplomacy, aesthetics, negotiation.','Put expectations in writing; distinguish fair exchange from excessive people-pleasing.','Commerce and commercial exchange','supportive'],
['Vishti','Yama','Saturn','Discipline under pressure','Persistent, independent and drawn to demanding problems or exacting work.','Research, supervision, risk review, operations and resolving difficult assignments.','May prefer space and direct communication; shared responsibility is important.','Resource themes: sustained effort, deadlines and careful obligations; not an indication of inevitable loss.','Persistence, diligence, resilience.','Avoid excessive isolation, inflexibility and overwork; build sustainable routines.','Traditionally caution for ordinary auspicious beginnings; check event-specific Bhadra rules','challenging'],
['Shakuni','Kali','Rahu','Observation and strategy','Alert, investigative and comfortable with complex or unusual ideas.','Analysis, research, planning and strategic problem-solving.','May prefer to observe before committing; clarity helps prevent misunderstandings.','Resource themes: due diligence and complex decisions, not a windfall forecast.','Observation, learning, strategy.','Check evidence, ethics and risk limits; avoid speculation based only on intuition.','Specialized or reflective work; event-specific review','mixed'],
['Chatushpada','Vṛṣa (bull)',null,'Stewardship and stability','Practical, patient, self-directed and interested in tangible responsibilities.','Land, facilities, animal or elder care, resource management and operations.','May value loyalty, familiar surroundings and dependable habits.','Resource themes: maintenance and practical stewardship; no guarantee of wealth.','Stability, care, persistence.','Avoid inertia; make space for cooperation and new approaches.','Specialized duties; event-specific review','mixed'],
['Naga','Sarpa', 'Ketu','Depth and patient investigation','Private, persistent and attentive to hidden complexities.','Research, documentation, detailed technical work and independent investigation.','May need privacy; explicit communication supports mutual understanding.','Resource themes: careful review, confidentiality and continuity.','Focus, patience, attention to detail.','Avoid unnecessary suspicion or withdrawal; test conclusions with evidence.','Specialized duties; event-specific review','mixed'],
['Kimstughna','Vāyu',null,'Completion and renewal','Reflective, helpful and open to starting afresh after completing a task.','Support roles, transition management, problem resolution and collaborative service.','Values mutual support; balance helping others with personal needs.','Resource themes: closing obligations, organizing priorities and renewed effort.','Adaptability, cooperation, completion.','Avoid neglecting personal needs or moving forward without closing commitments.','Constructive or ceremonial work in some conventions; check other Muhurta factors','mixed']
];
const CATALOG=Object.freeze(Object.fromEntries(rows.map(([name,deity,graha,theme,nature,work,relationship,resources,strength,caution,election,tone])=>[name,Object.freeze({name,deity,graha,theme,nature,work,relationship,resources,strength,caution,election,tone})])));
const norm=x=>{const n=x%360;return n<0?n+360:(n===0?0:n);};
function calculate(sun,moon){
 if(!Number.isFinite(sun)||!Number.isFinite(moon))return null;
 const elongation=norm(moon-sun);
 const index=Math.min(59,Math.floor(elongation/6));
 const name=index===0?'Kimstughna':index<=56?MOVABLE[(index-1)%7]:FIXED[index-57];
 const tithi=Math.floor(index/2)+1, ofPaksha=(tithi-1)%15+1, paksha=tithi<=15?'Shukla':'Krishna';
 return {name,index,position:index+1,type:index>=1&&index<=56?'Movable (Chara)':'Fixed (Sthira)',elongation,start:index*6,end:(index+1)*6,progress:(elongation-index*6)/6*100,tithi,ofPaksha,paksha,tithiName:ofPaksha===15?(paksha==='Shukla'?'Purnima':'Amavasya'):TITHIS[ofPaksha-1],half:index%2===0?'First':'Second'};
}
function sid(p){return Number.isFinite(p?.sid)?p.sid:Number.isFinite(p?.longitude)?p.longitude:null;}
function evaluate(sun,moon,ctx={}){
 const k=calculate(sun,moon);if(!k)return null;
 const data=CATALOG[k.name], pl=ctx.planets?.[data.graha], lon=sid(pl), asc=Number.isFinite(ctx.asc)?ctx.asc:sid(ctx.asc);
 const sign=lon==null?null:Math.floor(norm(lon)/30),house=sign!=null&&asc!=null?(sign-Math.floor(norm(asc)/30)+12)%12+1:null;
 const status=typeof pl?.status==='string'&&pl.status.trim()?pl.status:(data.graha&&sign!=null?root.NATAL_HOUSE_SYNTHESIS?.dignity?.(data.graha,sign)??null:null);
 const chain=Array.isArray(ctx.dasha)?ctx.dasha.filter(x=>x&&typeof x.lord==='string'&&typeof x.level==='string'):[];
 return {...k,data,placement:data.graha&&sign!=null?{sign:SIGNS[sign],house,topic:house?HOUSES[house-1]:null,dignity:status}:null,
   dashaAvailable:chain.length>0,active:chain.filter(x=>x.lord===data.graha).map(x=>x.level),
   vishtiHouseRule:k.name==='Vishti'&&house!=null?([2,5,11].includes(house)?'Matched':'Not matched'):null};
}
const esc=x=>String(x??'Not available').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>x.toFixed(3);
function summary(k){return k? k.name+' · '+k.paksha+' '+k.tithiName+' · '+k.half.toLowerCase()+' half · '+k.position+'/60':'Karana unavailable';}
function render(r,{selected=null,selectedLabel='Selected Panchanga instant'}={}){
 if(!r)return '<div class="pred-item">Janma Karana unavailable — birth Sun and Moon longitudes are required.</div>';
 const d=r.data;
 const symbol={Bava:'Lion',Gara:'Elephant',Chatushpada:'Four-legged animal',Naga:'Serpent',Kimstughna:'Wind'}[r.name];
 const cl={supportive:'#16803c',challenging:'#bf3e47',mixed:'#a86b12'}[d.tone];
 const field=(name,value)=>'<div class="a71-field" style="min-width:0;padding:9px;border:1px solid var(--border2,#ccd6dc);border-radius:7px"><b>'+esc(name)+'</b><div style="margin-top:4px">'+esc(value)+'</div></div>';
 const sourceLinks='<a href="https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/varAhamihiraH/bRhatsaMhitA/en_iyer/10/" target="_blank" rel="noopener noreferrer">Brihat Samhita, Ch. 100 vv. 4–5</a> · <a href="https://www.nmcny.org/resources/learn-astrology" target="_blank" rel="noopener noreferrer">NMCNY Karana Phala</a> · Supplied Panchanga Karana transcript (modern interpretive convention).';
 return '<section class="a71-karana pred-item" style="margin:12px 0;padding:13px;border:1px solid var(--border2,#ccd6dc);border-radius:10px;line-height:1.55;font-size:13px;color:inherit">'+
 '<h3 style="margin:0 0 6px">Janma Karana · '+esc(r.name)+'</h3><div class="a71-theme" style="font-size:15px;font-weight:700">'+esc(d.theme)+'</div><p style="margin:6px 0">'+esc(summary(r))+' · '+esc(r.type)+'</p>'+
 (selected?'<p style="padding:8px;border:1px solid var(--border2,#ccd6dc);border-radius:6px"><b>'+esc(selectedLabel)+':</b> '+esc(summary(selected))+' — separate from birth Karana.</p>':'')+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px">'+field('Temperament',d.nature)+field('Profession & business',d.work)+field('Relationships & communication',d.relationship)+field('Wealth & resources',d.resources)+field('Traditional strengths',d.strength)+field('Practical watchpoints',d.caution)+'</div>'+
 '<h4 style="margin:12px 0 4px">Natal chart cross-check</h4><p>Classical deity: <b>'+esc(d.deity)+'</b> · Transcript graha association: <b>'+esc(d.graha||'Not specified')+'</b>'+(symbol?' · Transcript symbol: '+esc(symbol):'')+'.</p>'+
 (r.placement?'<p>'+esc(d.graha)+' in D1 '+esc(r.placement.sign)+(r.placement.house?' · H'+r.placement.house+' ('+esc(r.placement.topic)+')':' · D1 house unavailable')+(r.placement.dignity?' · Chart status: '+esc(r.placement.dignity):'')+'. Review these house themes alongside KP and divisional evidence.</p>': '<p>Planetary cross-check unavailable or not specified by the transcript.</p>')+
 (d.graha&&r.dashaAvailable?'<p><b>Selected MD / AD / PD:</b> '+esc(r.active.length?'Direct lord link: '+r.active.join(', '):'No direct Karana-graha link in the available chain')+'. This is contextual, not an event trigger.</p>':'')+
 (r.vishtiHouseRule?'<p><b>Lecture-specific Saturn in H2/H5/H11 check:</b> '+esc(r.vishtiHouseRule)+'. A hypothesis about independent work, not a validated outcome.</p>':'')+
 '<h4 style="margin:12px 0 4px">Muhurta context (not natal quality)</h4><p><span class="a71-quality" data-tone="'+esc(d.tone)+'" style="border:1px solid '+cl+';color:'+cl+';padding:2px 7px;border-radius:5px;font-weight:700">'+esc(d.tone==='supportive'?'Generally supportive':d.tone==='challenging'?'Caution':'Event-dependent')+'</span> '+esc(d.election)+'. Do not classify a person as good or bad from their birth Karana.</p>'+
 '<details><summary style="cursor:pointer;font-weight:600">How calculated · source & all 11 Karanas</summary><p>Normalize Moon − Sun to 0°–360°. Divide by 6°, take the integer floor (zero-based), then add one for the displayed position. Each half-Tithi spans 6° of elongation; clock duration varies. 56 movable positions (7 × 8) plus 4 fixed positions.</p><p>Birth elongation: <b>'+fmt(r.elongation)+'°</b> · interval ['+r.start+'°, '+r.end+'°) · '+fmt(r.progress)+'% angular progress.</p>'+
 '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr><th>Karana</th><th>Traditional deity</th><th>Lecture graha</th><th>Interpretive theme</th></tr></thead><tbody>'+Object.values(CATALOG).map(x=>'<tr style="border-top:1px solid var(--border2,#ccd6dc)"><td style="padding:4px">'+esc(x.name)+'</td><td>'+esc(x.deity)+'</td><td>'+esc(x.graha||'—')+'</td><td>'+esc(x.theme)+'</td></tr>').join('')+'</tbody></table></div><p>'+sourceLinks+'</p></details>'+
 '<p style="font-size:12px;opacity:.82;margin-bottom:0">Traditional symbolic reading; not a scientifically validated forecast, diagnostic tool, financial recommendation or probability model. Use factual evidence for decisions. Planet associations are source-specific, separate from classical deities.</p></section>';
}
function dashaContext(date){
 try{
   const di=root.PREDICTION_FORECASTING?.getCurrentDashaInfo?.(date);
   return [['MD',di?.mahadasha],['AD',di?.antardasha],['PD',di?.pratyantar]].filter(x=>typeof x[1]?.lord==='string').map(([level,x])=>({level,lord:x.lord}));
 }catch(e){return [];}
}
const api={CATALOG,calculate,evaluate,render,summary,dashaContext};
root.JANMA_KARANA=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
