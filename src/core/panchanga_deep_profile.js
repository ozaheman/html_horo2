/* Agent72: single birth profile presentation; source text remains in existing catalogues. */
(function(root){'use strict';
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n360=x=>((x%360)+360)%360;
const F=Number.isFinite;
const styles='<style>'+
'.a72-deep{--a72-gold:var(--gold,#875c12);--a72-violet:var(--violet,#6b438f);--a72-cyan:var(--cyan,#17696a);--a72-text:var(--text,#192b3c);--a72-muted:var(--muted,#576b7d);--a72-line:var(--border2,#d9e3e9);--a72-green:var(--green,#167342);--a72-rose:var(--rose,#b53946);color:var(--a72-text);border-left:3px solid var(--a72-violet);margin-top:20px;padding:12px;line-height:1.5;font-family:inherit}' +
'.a68 .a72-deep{--a72-gold:#875c12;--a72-violet:#6b438f;--a72-cyan:#17696a;--a72-text:#192b3c;--a72-muted:#576b7d;--a72-line:#d9e3e9;--a72-green:#167342;--a72-rose:#b53946;background:#fff;border-top:1px solid var(--a72-line);border-right:1px solid var(--a72-line);border-bottom:1px solid var(--a72-line);border-radius:8px;margin-left:0;margin-right:0}' +
'.a72-deep .a72-title{font-size:14px!important;color:var(--a72-violet)!important;font-weight:700;text-align:center;margin:0 0 6px!important;letter-spacing:normal}' +
'.a72-deep .a72-subtitle{font-size:10px;color:var(--a72-muted);text-align:center;margin:0 0 12px}' +
'.a72-deep .a72-stack{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}' +
'.a72-deep .a72-card,.a72-deep .a71-karana{background:rgba(128,128,128,.035)!important;border:1px solid var(--a72-line)!important;border-radius:8px!important;padding:12px!important;margin:0!important;color:var(--a72-text)!important;font-size:11px;line-height:1.5;font-family:inherit}' +
'.a72-deep .a72-card h3,.a72-deep .a71-karana h3{color:var(--a72-gold)!important;line-height:1.5;font-family:inherit;font-size:12px!important; font-weight:700;letter-spacing:normal;margin:0 0 6px!important;text-align:left}' +
'.a72-deep .a72-card p,.a72-deep .a71-karana p{font-size:11px!important;color:var(--a72-text)!important;line-height:1.5;margin:5px 0 8px!important}' +
'.a72-deep .a72-meta{font-size:10.5px!important;color:var(--a72-cyan)!important;margin-bottom:8px}' +
'.a72-deep .a72-hindi{font-size:10px!important;font-style:italic;color:var(--a72-muted)!important}' +
'.a72-deep .a72-footer{font-size:9.5px;color:var(--a72-gold);border-top:1px dashed var(--a72-line);padding-top:6px;margin-top:6px}' +
'.a72-deep .a72-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:8px;margin:8px 0}' +
'.a72-deep .a72-grid>div{border:1px solid var(--a72-line);border-radius:6px;padding:8px;font-size:10.5px;min-width:0;overflow-wrap:anywhere}' +
'.a72-deep .a72-label{color:var(--a72-gold);font-weight:700}.a72-deep .a72-strength{color:var(--a72-green);font-weight:700}.a72-deep .a72-caution{color:var(--a72-rose);font-weight:700}' +
'.a72-deep .a71-karana{font-size:11px!important}.a72-deep .a71-karana .a71-theme{font-size:11px!important;color:var(--a72-cyan)!important}.a72-deep .a71-karana .a71-field{border-color:var(--a72-line)!important;font-size:10.5px!important}.a72-deep .a71-karana .a71-field>b{color:var(--a72-gold)}' +
'.a72-deep .a71-karana h4{font-size:12px!important;color:var(--a72-gold)!important;margin:12px 0 4px!important;letter-spacing:normal}.a72-deep .a71-karana details,.a72-deep .a71-karana table{font-size:10.5px!important}.a72-deep .a71-karana a{color:var(--a72-cyan)}.a72-deep .a71-karana .a71-quality{color:var(--a72-gold)!important;border-color:currentColor!important}.a72-deep .a71-karana .a71-quality[data-tone="supportive"]{color:var(--a72-green)!important}.a72-deep .a71-karana .a71-quality[data-tone="challenging"]{color:var(--a72-rose)!important}' +
'.a72-deep .a72-audit{font-size:11px;overflow-wrap:anywhere}.a72-deep .a72-audit summary{cursor:pointer;color:var(--a72-cyan);font-weight:700}.a72-deep .a72-audit table{border-collapse:collapse;width:100%;font-size:10.5px}.a72-deep .a72-audit th,.a72-deep .a72-audit td{padding:6px;border-bottom:1px solid var(--a72-line);vertical-align:top;text-align:left}' +
'</style>';
const rows=[
 ['Natal D1 + event Vargas','Applied','D4/D7/D9/D10/D12/D20/D30/D60 and others; all 23 calculated. Event-specific/transit mapping exists.','a56_vargas.js; a65_varga_transits.js; a67_event_finder.js'],
 ['KP promises, CSL, SL, SSL, event windows','Applied','Placidus cusps and role-based evidence; MD/AD/PD intervals and candidate intersections.','kundli_report.js; KP_prediction_13.js; a67_event_finder.js'],
 ['Strength / Graha Yuddha / BAV & SAV','Partial','BAV/SAV and war checks present; complete Shadbala totals remain explicitly unavailable.','ashtakvarga_core.js; strength_profile.js'],
 ['Vimshottari, five tiers / favorable Tara','Partial','Five-tier active chain and natal lord Tara map in Advanced timing; not an independently verified forecast.','a73_advanced_timing.js; kundli_report.js'],
 ['Conditional Nakshatra Dashas','Partial','Advanced timing tests seven D1 eligibility rules and calculates exploratory angular-balance dates for eligible clocks.','a73_advanced_timing.js; independent reference date fixtures pending; six divisional clocks in Agent74'],
 ['Jaimini Rashi Dashas','Partial','Chara Dasha and Karakamsha exist; Sudasha, Shoola and Moola clocks not verified.','jemini_prediction.js; event_verification.js'],
 ['Tamil Zodiacal Yogini','Gap','Standard Yogini is separate; exact 768-segment method not verified.','Document gives conflicting angular subdivisions; definitions needed'],
 ['Arudha / UL / Darapada / sensitive Arudhas','Partial','Arudha and Upapada plus Vivaha Saham exist; exact Surya/Matru variants not verified.','jemini_prediction.js; marriage.js'],
 ['Indu / Dhana Lagna','Partial','Inclusive Moon-count kala approach exists; separate ILJ/ILP variants and comparison not verified.','wealth_profile.js; step2step_panchang.js'],
 ['Bhrigu Bindu, JU5/JUM/JUL','Partial','Directed Rahu-to-Moon midpoint and selected-instant geometric transit contact added. JU5/JUM/JUL remain pending.','a73_advanced_timing.js'],
 ['SBC anchors + motion + Vedha','Applied','Includes 27/28-star schemes, source-specific speed/direction, 2× retrograde and other dignity/motion multipliers.','sarvatobhadra_engine.js; sarvatobhadra_refinement.js'],
 ['27-year Tara, Sapta Nadi, Latta, Upagrahas','Partial','Annual Tara cycle, Nadi and Latta helpers exist; exact named 112-amsha catalogue and full document rule overlays not verified.','sarvatobhadra_extended.js; upagraha_engine.js'],
 ['Progressed Saturn (3°/year)','Research preview','Advanced timing adds exact numerical star entry/exit and separate geometric Vedha contacts. No event weighting.','panchanga_deep_profile.js'],
 ['Annual return, Tithi Pravesha, Kota / Sanghatta','Partial','Agent74 adds separate lunar-phase return, 28-star Kota rings and 27-star Sanghatta pairs as exploratory checks.','varshaphala.js; a74_unified_timing.js'],
 ['Marriage 14-rule mapper / D7 48-point matrix','Partial','Existing relationship/child indicators and transit timing differ from those exact research models; no 136-case or 48-point reproduction verified.','relationship_profile.js; marriage_rules_ext.js; a62_family_travel_property.js'],
 ['Muhurta / naming / geographic methods','Partial','Panchanga and SBC event-specific time search exist. No verified LP/Hoda/Katapayadi or comparative-city algorithm from this source.','muhurta_panchanga.js; sarvatobhadra_finder.js'],
 ['Clinical, mortality, crisis and risk models','Not adopted','No new medical diagnosis, disease-risk percentage, mortality or aviation-safety prediction from this document.','Astrology is not a validated medical or safety assessment'],
 ['Reported case results and future dates','Unverified','Source is a narrative compendium, not case-level workbook or controls. No new accuracy percentage or probability assigned.','Require dated, independently sourced holdout cases and baseline comparison']
];
function preview(saturn,moon,at,reference){
 if(![saturn,moon,at,reference].every(F)||reference<at)return null;
 const years=(reference-at)/(365.256364*86400000),longitude=n360(saturn+3*years);
 const span=360/27,index=Math.min(26,Math.floor(longitude/span)),target=root.ASTRO_CONSTANTS?.NAKSHATRAS?.[index]?.name??('Nakshatra '+(index+1));
 const base=Math.min(26,Math.floor(n360(moon)/span));
 return {years,longitude,target,index,offset:(index-base+27)%27+1};
}
function audit({planets,at,reference}={}){
 const ps=preview(planets?.Saturn?.sid,planets?.Moon?.sid,at,reference);
 return '<details class="a72-audit a72-card"><summary>Research methods review · supplied Vedic astrology compendium</summary>'+
 '<p>Coverage audit of implemented code, not confirmation of reported case outcomes. Repetition across shared planetary inputs is correlated evidence, not independent statistical validation.</p>'+
 (ps?'<p><b>Progressed Saturn · research preview:</b> '+esc(ps.longitude.toFixed(3))+'° sidereal · '+esc(ps.target)+' · '+ps.offset+' stars counted inclusively from birth Moon. Reference: '+esc(new Date(reference).toISOString().slice(0,10))+' UTC. Rate: 3° per 365.256364-day year; no event score.</p>':'')+
 '<div style="overflow:auto"><table><thead><tr><th>Method</th><th>Status</th><th>Review</th></tr></thead><tbody>'+rows.map(([m,s,t])=>'<tr><td>'+esc(m)+'</td><td><b style="color:var(--a72-'+(s==='Applied'?'green':s==='Gap'?'rose':'gold')+')">'+esc(s)+'</b></td><td>'+esc(t)+'</td></tr>').join('')+'</tbody></table></div><p>Timing weights and existing candidate windows have not been changed. Source: vedic-astrology-events-methods-predictions.md.</p></details>';
}
function card(key,title,meta,body,hindi,remedy){
 return '<article class="a72-card" data-a72-part="'+esc(key)+'"><h3>'+esc(title)+'</h3>'+(meta?'<div class="a72-meta">'+meta+'</div>':'')+'<p>'+esc(body??'No source interpretation available')+'</p>'+(hindi?'<p class="a72-hindi"><b>हिंदी में:</b> '+esc(hindi)+'</p>':'')+(remedy?'<div class="a72-footer"><b>Traditional practice:</b> '+esc(remedy)+'</div>':'')+'</article>';
}
function nakCard(moon){
 if(!F(moon))return card('nakshatra','Birth Nakshatra Deep Profile — unavailable','','Birth Moon longitude is required.');
 const span=360/27,x=n360(moon),idx=Math.min(26,Math.floor(x/span)),pada=Math.min(4,Math.floor((x-idx*span)/(span/4))+1);
 const e=root.ASTRO_CONSTANTS?.NAKSHATRAS?.[idx];
 if(!e)return card('nakshatra','Birth Nakshatra Deep Profile — unavailable','','Nakshatra source catalogue unavailable.');
 const f=(label,value,cls='a72-label')=>'<div><b class="'+cls+'">'+esc(label)+':</b> '+esc(value)+'</div>';
 return '<article class="a72-card" data-a72-part="nakshatra"><h3>Birth Nakshatra Deep Profile — '+esc((e.num??idx+1)+'. '+e.name)+'</h3><div class="a72-meta">'+esc(e.spanText)+' · Pada '+pada+' · Lord: '+esc(e.lord)+' · Deity: '+esc(e.deity)+'</div>'+
 '<div class="a72-grid">'+f('Symbol',e.symbol)+f('Gana / Nature',[e.gana,e.nature].filter(Boolean).join(' / '))+f('Key traits',e.keyTraits)+f('Strengths',e.strengths,'a72-strength')+f('Watchpoints',e.weaknesses,'a72-caution')+f('Traditional compatibility themes',e.compatibility)+f('Profession themes',e.professions)+f('Favorable aspects',e.favorableAspects)+f('Cautions',e.unfavorableAspects,'a72-caution')+'</div><p><b class="a72-label">Detailed analysis:</b> '+esc(e.profile||e.interpretation)+'</p></article>';
}
function render({sun,moon,day,karana,selected,selectedLabel,planets,at,reference}={}){
 const k=karana??root.JANMA_KARANA?.calculate(sun,moon),t=k?.tithi,y=F(sun)&&F(moon)?Math.min(27,Math.floor(n360(sun+moon)/(360/27))+1):null;
 const d=root.AP_PREDICTION_DAY?.get?.(day),tp=root.AP_PREDICTION_TITHI?.get?.(t),yp=root.AP_PREDICTION_YOGA?.get?.(y);
 const name=(r,fallback)=>[r?.name_en||r?.name||fallback,r?.name_hi].filter(Boolean).join(' / ');
 const body=r=>r?.prediction_en||r?.prediction,rem=r=>r?.remedy_en||r?.remedy;
 const meta=(label,value)=>'<b>'+esc(label)+':</b> '+esc(value);
 return styles+'<section class="pred-item a72-deep"><h2 class="pred-title a72-title">🔮 Panchang Deep Personality Predictions</h2><div class="a72-subtitle">Birth Vara (civil weekday), Tithi, Yoga, Karana and Nakshatra · traditional personality context</div><div class="a72-stack">'+
 card('day','Day of Birth: '+name(d,'Unavailable'),d?meta('Lord',d.lord_en||d.lord)+' · '+meta('Traditional colors',d.lucky_color_en||d.luckyColor):'',body(d),d?.prediction_hi,rem(d))+
 card('tithi','Tithi: '+name(tp,k?.tithiName||'Unavailable')+(k?' ('+k.paksha+')':''),tp?meta('Presiding deity',tp.devata_en||tp.devata):'',body(tp),tp?.prediction_hi,rem(tp))+
 card('yoga','Yoga: '+name(yp,'Unavailable'),yp?meta('Presiding deity',yp.devata_en||yp.devata)+' · '+meta('Kind',yp.kind)+' · '+meta('Meaning',yp.meaning):'',body(yp),yp?.prediction_hi)+
 (root.JANMA_KARANA?.render(karana,{selected,selectedLabel})??'')+nakCard(moon)+audit({planets,at,reference})+
 '<p class="a72-subtitle">Traditional interpretations only; no verified personality, outcome or event probability follows from birth Panchanga.</p></div></section>';
}
const api=Object.freeze({render,nakCard,audit,preview,rows});root.PANCHANGA_DEEP_PROFILE=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
