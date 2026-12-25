/* Agent74 — source-grounded Nakshatra analysis for Step-by-Step.
 * Uses the uploaded nakshatra-predictions.md master table and narrative framework.
 * Calculated items: star/pada/navamsa and Navtara distances from natal sidereal Moon.
 * Interpretive statements remain traditional/source-derived, not deterministic forecasts.
 */
(function(g){
'use strict';
const NAKS = [{"name":"Ashwini","lord":"Ketu","deity":"Ashwini Kumaras","sampat":"Venus","atimitra":null},{"name":"Bharani","lord":"Venus","deity":"—","sampat":null,"atimitra":null},{"name":"Krittika","lord":"Sun","deity":"Agni","sampat":"Moon","atimitra":null},{"name":"Rohini","lord":"Moon","deity":"Brahma","sampat":null,"atimitra":null},{"name":"Mrigashira","lord":"Mars","deity":"Moon","sampat":null,"atimitra":null},{"name":"Ardra","lord":"Rahu","deity":"Rudra","sampat":"Jupiter","atimitra":"Mars"},{"name":"Punarvasu","lord":"Jupiter","deity":"Aditi","sampat":"Saturn","atimitra":"Rahu"},{"name":"Pushya","lord":"Saturn","deity":"Brihaspati","sampat":null,"atimitra":null},{"name":"Ashlesha","lord":"Mercury","deity":"Naga","sampat":"Ketu","atimitra":"Saturn"},{"name":"Magha","lord":"Ketu","deity":"Pitris","sampat":null,"atimitra":null},{"name":"Purva Phalguni","lord":"Venus","deity":"—","sampat":null,"atimitra":null},{"name":"Uttara Phalguni","lord":"Sun","deity":"Aryaman","sampat":null,"atimitra":null},{"name":"Hasta","lord":"Moon","deity":"Savita","sampat":"Mars","atimitra":"Sun"},{"name":"Chitra","lord":"Mars","deity":"Tvashta (Vishwakarma)","sampat":"Rahu","atimitra":null},{"name":"Swati","lord":"Rahu","deity":"Vayu","sampat":"Jupiter","atimitra":"Mars"},{"name":"Vishakha","lord":"Jupiter","deity":"Indra","sampat":"Saturn","atimitra":"Rahu"},{"name":"Anuradha","lord":"Saturn","deity":"Mitra","sampat":"Mercury","atimitra":"Jupiter"},{"name":"Jyeshtha","lord":"Mercury","deity":"Indra","sampat":"Ketu","atimitra":"Saturn"},{"name":"Mula","lord":"Ketu","deity":"Nirriti Devi","sampat":"Venus","atimitra":"Mercury"},{"name":"Purva Ashadha","lord":"Venus","deity":"Apah","sampat":"Sun","atimitra":"Ketu"},{"name":"Uttara Ashadha","lord":"Sun","deity":"Vishwadevas","sampat":"Moon","atimitra":"Venus"},{"name":"Shravana","lord":"Moon","deity":"Vishnu","sampat":null,"atimitra":null},{"name":"Dhanishta","lord":"Mars","deity":"Ashta Vasus","sampat":"Rahu","atimitra":"Moon"},{"name":"Shatabhisha","lord":"Rahu","deity":"—","sampat":null,"atimitra":null},{"name":"Purva Bhadrapada","lord":"Jupiter","deity":"Aja Ekapada (Rudra)","sampat":"Saturn","atimitra":"Rahu"},{"name":"Uttara Bhadrapada","lord":"Saturn","deity":"—","sampat":"Mercury","atimitra":null},{"name":"Revati","lord":"Mercury","deity":"Pushan","sampat":"Ketu","atimitra":"Saturn"}];

const TRAD = {
 'Krittika':{paya:'Loha',mukh:'Adhomukh',guna:'Rajas',varna:'Kshatriya',prakriti:'Ugra / Tejasvi',bird:'Peacock',herb:'Adusa (Vasa)'},
 'Rohini':{paya:'Loha',mukh:'Urdhvamukh',guna:'Rajas',varna:'Vaishya',prakriti:'Mridu',yoni:'Sarpa'},
 'Mrigashira':{paya:'Loha',guna:'Tamas',varna:'Shikari',prakriti:'Mridu / Chara',yoni:'Sarpa'},
 'Ardra':{paya:'Rajat',mukh:'Urdhvamukh',guna:'Tamas',varna:'Shudra',prakriti:'Tikshna',symbol:'Teardrop / storm cloud',animal:'Dog'},
 'Punarvasu':{guna:'Sattva',varna:'Kshatriya',symbol:'Quiver of arrows',animal:'Male cat'},
 'Pushya':{paya:'Rajat',mukh:'Urdhvamukh',guna:'Sattva',varna:'Kshatriya',symbol:'Cow udder / lotus',animal:'Goat'},
 'Magha':{gandamool:true},
 'Ashlesha':{paya:'Rajat',mukh:'Adhomukh',gandamool:true},
 'Uttara Phalguni':{paya:'Rajat',mukh:'Urdhvamukh',element:'Fire',guna:'Sattva',gana:'Manushya',yoni:'Cow',nadi:'Madhya',varna:'Kshatriya',direction:'North',symbol:'Back leg of a bed'},
 'Hasta':{paya:'Rajat',mukh:'Tiryangmukh',element:'Fire',guna:'Rajas',gana:'Deva',yoni:'Buffalo',nadi:'Madhya',varna:'Vaishya',direction:'South',symbol:'Open palm'},
 'Chitra':{paya:'Rajat',mukh:'Tiryangmukh',element:'Fire',guna:'Rajas',gana:'Rakshasa',yoni:'Tiger',nadi:'Madhya',varna:'Shudra',direction:'West',symbol:'Pearl'},
 'Vishakha':{element:'Fire',guna:'Rajas',gana:'Rakshasa',yoni:'Tiger',nadi:'Antya',varna:'Vaishya',direction:'South',symbol:'Victory arch / branched tree'},
 'Anuradha':{element:'Fire',guna:'Sattva',gana:'Deva',yoni:'Deer',nadi:'Madhya',varna:'Shudra',direction:'South',symbol:'Lotus'},
 'Jyeshtha':{gandamool:true,element:'Fire',guna:'Rajas',gana:'Rakshasa',yoni:'Deer',nadi:'Antya',varna:'Shudra',direction:'North',symbol:'Umbrella / Vajra'},
 'Mula':{paya:'Tamra',mukh:'Adhomukh',gandamool:true,element:'Fire',guna:'Tamas',prakriti:'Tikshna / Ugra',nadi:'Adi',varna:'Shudra',direction:'South-West',symbol:'Tied roots / uprooted tree',bird:'Vulture',tree:'Peepal'},
 'Purva Ashadha':{paya:'Tamra',mukh:'Adhomukh',guna:'Sattva-Rajas',prakriti:'Ugra / Sthira',nadi:'Madhya'},
 'Uttara Ashadha':{element:'Fire',guna:'Sattva',prakriti:'Sthira',nadi:'Adi',direction:'North',symbol:'Elephant tusk',bird:'Garuda'},
 'Dhanishta':{paya:'Tamra',mukh:'Urdhvamukh',element:'Fire',guna:'Rajas',prakriti:'Chara',nadi:'Adi',direction:'South',symbol:'Drum / Mridanga',bird:'Rooster',tree:'Shami'},
 'Purva Bhadrapada':{paya:'Tamra',element:'Fire',guna:'Sattva-Tamas',prakriti:'Ugra',nadi:'Adi',direction:'South',symbol:'Two-edged sword',bird:'Eagle / vulture',tree:'Neem'},
 'Revati':{paya:'Swarna',mukh:'Tiryangmukh',element:'Akasha',prakriti:'Mridu / Chara',nadi:'Antya',direction:'North-East',symbol:'Two fishes',bird:'Parrot',tree:'Mahua'}
};


const MANTRAS = {
 'Ashwini':'Om Ashwini Kumaraya Namah; Om Nasatyaya Vidmahe Dasraya Dhimahi Tanno Ashwino Prachodayat.',
 'Krittika':'Om Am Agnaye Namah; Om Agnimile Purohitam; Om Agni Devaya Namah.',
 'Ardra':'Om Rudraya Namah.',
 'Punarvasu':'Om Adityai Namah; Om Shri Adityai Namah; Aditya Hriday Stotra.',
 'Hasta':'Om Aim Hastaya Namah; Om Savitre Namah (1 mala daily).',
 'Swati':'Om Vayave Vidmahe Mahabalaaya Dhimahi Tanno Vayu Prachodayat (108x).',
 'Anuradha':'Om Mitraya Namah (1 mala daily); Om Mitraya Vidmahe Sauhardaya Dhimahi Tanno Mitra Prachodayat.',
 'Jyeshtha':'Om Bum Budhaya Namah (108x); Om Indraya Namah.',
 'Mula':'Om Nirritaye Namah (108x daily); Om Namah Shivaya; Om Gam Ganapataye Namah.',
 'Purva Ashadha':'Om Apah Swaraya Namah (108x daily); Om Shum Shukraya Namah; Om Namo Bhagavate Varunaya.',
 'Uttara Ashadha':'Om Vishwadevebhyo Namah (108x); Om Adityaya Vidmahe Divakaraya Dhimahi Tanno Surya Prachodayat.',
 'Dhanishta':'Om Ashta Vasubhyo Namah (108x daily); Om Dham Dhanishthayai Namah.',
 'Purva Bhadrapada':'Om Gram Grim Graum Sah Gurave Namah (108x); Om Aja Ekapadaya Namah (108x).',
 'Revati':'Om Bram Brim Braum Sah Budhaya Namah (108x); Om Pushne Namah (108x).'
};

const TARA = [
 {name:'Janma',nature:'Neutral / self-pattern',quality:'neutral',desc:'Birth-star baseline; vitality, identity and recurring personal themes.'},
 {name:'Sampat',nature:'Wealth and resources',quality:'support',desc:'Traditionally associated with resources, prosperity and material support.'},
 {name:'Vipat',nature:'Obstacles and disruption',quality:'caution',desc:'Traditionally treated as a period requiring care, review and risk control.'},
 {name:'Kshema',nature:'Wellbeing and protection',quality:'support',desc:'Traditionally associated with comfort, security and preservation.'},
 {name:'Pratyari',nature:'Resistance and opposition',quality:'caution',desc:'Traditionally associated with friction, delays or competing interests.'},
 {name:'Sadhaka',nature:'Achievement and fulfilment',quality:'support',desc:'Traditionally associated with accomplishment and goal completion.'},
 {name:'Naidhana / Vadha',nature:'Strain and endings',quality:'caution',desc:'Traditionally treated as a sensitive category; not a literal prediction of harm.'},
 {name:'Mitra',nature:'Friendship and cooperation',quality:'support',desc:'Traditionally associated with allies, helpful people and cooperation.'},
 {name:'Atimitra',nature:'Strong friendship and protection',quality:'support',desc:'Traditionally associated with strong support, protection and assistance.'}
];
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>((Number(x)%360)+360)%360;
function starAt(lon){const x=norm(lon), span=360/27, i=Math.min(26,Math.floor(x/span)), within=x-i*span;return {index:i,name:NAKS[i].name,pada:Math.min(4,Math.floor(within/(span/4))+1),within,degree:x};}
function navamsa(lon){const ix=Math.floor(norm(lon)/(360/108))%108, sign=ix%12;return {sign:SIGNS[sign],lord:SIGN_LORDS[sign],index:sign};}
function taraGroups(birthIndex){
 return TARA.map((t,k)=>{
  const stars=[0,1,2].map(rep=>(birthIndex+k+rep*9)%27);
  return {...t,stars:stars.map(i=>NAKS[i].name),lords:stars.map(i=>NAKS[i].lord),planet:[...new Set(stars.map(i=>NAKS[i].lord))]};
 });
}
function allyFor(birthIndex, taraNo){const ix=(birthIndex+taraNo-1)%27;return {star:NAKS[ix].name,planet:NAKS[ix].lord};}
function render(ctx){
 const moon=ctx&&ctx.planets&&ctx.planets.Moon;
 const lon=moon&&(moon.sid!==undefined?moon.sid:moon.longitude);
 if(!Number.isFinite(Number(lon))) return '<section class="pred-item" style="border-left:3px solid var(--violet);margin-top:14px"><b>🌙 Nakshatra analysis</b><p>Sidereal Moon longitude is unavailable. Recalculate the natal chart to generate this analysis.</p></section>';
 const p=starAt(lon), d=NAKS[p.index], nav=navamsa(lon), groups=taraGroups(p.index);
 const samp=allyFor(p.index,2), ati=allyFor(p.index,9);
 const personality=(g.NAKSHATRA_PERSONALITY||[]).find(x=>x.name===p.name)||{};
 const traditional=TRAD[p.name]||{};
 const rules=g.NAKSHATRA_RULES_EXT||{};
 const color=q=>q==='support'?'#55c98a':q==='caution'?'#e5a64b':'var(--muted)';
 const taraRows=groups.map((t,i)=>`<tr><td style="padding:6px;border-bottom:1px solid var(--border2)"><b>${i+1}. ${esc(t.name)}</b><div style="color:${color(t.quality)};font-size:10px">${esc(t.nature)}</div></td><td style="padding:6px;border-bottom:1px solid var(--border2)">${t.stars.map((s,j)=>`${esc(s)} <span style="color:var(--muted)">(${esc(t.lords[j])})</span>`).join('<br>')}</td><td style="padding:6px;border-bottom:1px solid var(--border2);color:${color(t.quality)}">${esc(t.desc)}</td></tr>`).join('');
 const card=(title,body)=>`<div style="padding:10px;border:1px solid var(--border2);border-radius:7px;background:rgba(255,255,255,.025)"><div style="font-weight:700;color:var(--cyan);margin-bottom:5px">${title}</div>${body}</div>`;
 const field=(label,val)=>val&&val!=='—'?`<div><b style="color:var(--muted)">${label}:</b> ${esc(val)}</div>`:'';
 const detail=personality.detail&&personality.detail!=='brief';
 let html=`<section class="pred-item" style="border-left:3px solid var(--violet);margin-top:15px">
 <div class="pred-title" style="color:var(--violet);font-size:14px;text-align:center">🌙 Agent74 · Detailed Janma Nakshatra & Navtara Analysis</div>
 <p style="font-size:10px;color:var(--muted)">Calculated from the natal sidereal Moon longitude. Interpretive meanings below are traditional/source-derived guidance, not deterministic outcomes.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:10px 0">
 ${card('Janma Nakshatra',`<div style="font-size:17px;font-weight:700">${esc(p.name)}</div><div>${esc(d.lord)} · ${esc(d.deity)}</div>`)}
 ${card('Pada / Charan',`<div style="font-size:17px;font-weight:700">${p.pada} / 4</div><div>Navamsa: ${esc(nav.sign)} · ${esc(nav.lord)}</div>`)}
 ${card('Sampat ally',`<div style="font-size:16px;font-weight:700">${esc(samp.planet)}</div><div>${esc(samp.star)} (2nd Tara)</div>`)}
 ${card('Atimitra ally',`<div style="font-size:16px;font-weight:700">${esc(ati.planet)}</div><div>${esc(ati.star)} (9th Tara)</div>`)}
 </div>
 <details open style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 1 · Birth-star calculation</summary>
 <div style="padding:8px;line-height:1.65;font-size:11px">
 ${field('Sidereal Moon longitude',norm(lon).toFixed(6)+'°')}
 ${field('Nakshatra lord',d.lord)} ${field('Presiding deity',d.deity)}
 ${field('Pada',p.pada+' / Charan '+p.pada)} ${field('Navamsa sign',nav.sign)} ${field('Navamsa lord',nav.lord)}
 <div><b style="color:var(--muted)">Span:</b> 13°20′ per Nakshatra; 3°20′ per Pada.</div>
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 2 · Nakshatra nature and life themes</summary>
 <div style="padding:8px;line-height:1.6;font-size:11px">
 ${field('Core theme',personality.theme||'The uploaded source gives a planetary lord and deity; a detailed personality narrative is not available for this star in the personality dataset.')}
 ${field('Career themes',personality.career)}
 ${field('Traditional milestones',personality.milestones)}
 ${field('Cautions',personality.caution)}
 ${field('Health themes in source',personality.health)}
 <p style="color:var(--muted);font-size:10px">These are descriptions from the supplied interpretive material, not medical guidance or guaranteed life outcomes.</p>
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 3 · Four Pada / Charan analysis</summary>
 <div style="padding:8px;line-height:1.6;font-size:11px">
 <p>Current placement: <b>${p.name} Pada ${p.pada}</b>, with Navamsa ${nav.sign} ruled by ${nav.lord}.</p>
 <p>The Pada refines the Nakshatra through its Navamsa sign and lord. The supplied reference contains specific Charan combinations for some Nakshatras only; where a specific combination is not documented, the engine reports the computed Navamsa rather than inventing a narrative.</p>
 ${field('Available Charan-specific source note',personality['pada'+p.pada]||'No dedicated Charan narrative is recorded in the supplied personality dataset for this Pada.')}
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 4 · Nine-fold Navtara Chakra</summary>
 <div style="padding:8px"><div style="font-size:11px;margin-bottom:8px">Count inclusively from ${p.name} as Tara 1. The nine Tara categories repeat across all 27 stars.</div>
 <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:10px"><thead><tr><th style="text-align:left;padding:6px">Tara</th><th style="text-align:left;padding:6px">Stars and lords</th><th style="text-align:left;padding:6px">Traditional indication</th></tr></thead><tbody>${taraRows}</tbody></table></div>
 <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
 ${card('Sampat · 2 / 11 / 20',`<b>${esc(samp.planet)}</b> is the Sampat lord from ${esc(samp.star)}.`)}
 ${card('Atimitra · 9 / 18 / 27',`<b>${esc(ati.planet)}</b> is the Atimitra lord from ${esc(ati.star)}.`)}
 </div>
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 5 · Paya, Mukh, Gana, Yoni, Nadi and Gandamool</summary>
 <div style="padding:8px;line-height:1.6;font-size:11px">
 <p>The following values are displayed only where the supplied reference explicitly provides them.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:6px">
 ${Object.entries({Paya:traditional.paya,Mukh:traditional.mukh,Element:traditional.element,Guna:traditional.guna,Varna:traditional.varna,Prakriti:traditional.prakriti,Gana:traditional.gana,Yoni:traditional.yoni,Nadi:traditional.nadi,Direction:traditional.direction,Symbol:traditional.symbol,Bird:traditional.bird,Animal:traditional.animal,Tree:traditional.tree,Herb:traditional.herb}).filter(x=>x[1]).map(x=>`<div style="padding:6px;background:rgba(255,255,255,.03);border-radius:4px"><b style="color:var(--muted)">${esc(x[0])}:</b> ${esc(x[1])}</div>`).join('')}
 </div>
 ${traditional.gandamool?'<p style="color:#e5a64b"><b>Gandamool:</b> Identified in the supplied source. Treat this as a traditional classification, not a prediction of harm; consult a qualified practitioner for lineage-specific shanti practice.</p>':'<p>Gandamool is not assigned to this birth star in the supplied series.</p>'}
 <p>Any attribute not listed above is not supplied for this Nakshatra in the reference; it is not inferred.</p>
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 6 · Remedies, deity and practical discipline</summary>
 <div style="padding:8px;line-height:1.6;font-size:11px">
 ${field('Presiding deity',d.deity)}
 ${field('Nakshatra mantra',MANTRAS[p.name]||personality.mantra||'No specific Nakshatra mantra is recorded in the supplied reference for this star.')}
 ${field('Sampat planet (source master table)',d.sampat)}
 ${field('Atimitra planet (source master table)',d.atimitra)}
 ${field('Practical focus',personality.caution?'Work consciously with: '+personality.caution:'Use ethical conduct, consistency and self-observation as general reflective practices.')}
 <p>Remedies in the source are traditional devotional practices. They are optional and should not replace medical, legal or financial advice.</p>
 </div></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">Step 7 · Prediction integration and evidence</summary>
 <div style="padding:8px;line-height:1.6;font-size:11px">
 <p><b>Use in event timing:</b> Janma Nakshatra and Navtara classify the natal lunar reference. For an event date, calculate the transiting Moon's Nakshatra and count inclusively from Janma Nakshatra; compare its Tara category with active Vimshottari MD/AD/PD, relevant divisional chart promises and KP significators.</p>
 <p><b>Evidence rule:</b> Navtara is a supporting traditional factor, not a standalone event trigger. The report should display both supportive and conflicting indicators and should not convert Tara categories into probability percentages.</p>
 <p><b>Current implementation:</b> Natal Nakshatra, Pada, Navamsa and full 27-star Navtara matrix are calculated here. Exact event-date Moon transit windows and historical accuracy calibration remain separate validation tasks.</p>
 </div></details>
 </section>`;
 return html;
}
g.NAKSHATRA_STEP2STEP_EXT={render,starAt,taraGroups,allyFor};
})(window);
