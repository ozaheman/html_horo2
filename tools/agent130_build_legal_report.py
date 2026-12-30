"""Report from Agent130's frozen retrospective tests. No production changes."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
folder=root/'docs'/'agent130'
models={'Lahiri':json.loads((folder/'legal_study.json').read_text()),'Krishnamurti':json.loads((folder/'legal_study_krishnamurti.json').read_text())}
d=models['Lahiri']
lines=[]
def add(s=''):lines.append(s)
def houses(x):return ', '.join(map(str,x)) or '—'
def table(headers, rows):
 add('| '+' | '.join(headers)+' |'); add('| '+' | '.join(['---']*len(headers))+' |')
 for row in rows:add('| '+' | '.join(str(x).replace('|','\\|') for x in row)+' |')
 add()
names={'entry':'Arrest / custody entry','release':'Physical release','bail':'Bail granted','bail_denied':'Bail denied','bail_no_release':'Bail / suspension without physical release','acquittal_no_release':'Acquittal without physical release'}
types={'entryUser':'entry','entryGuide':'entry','releaseUser':'release','releaseGuide':'release','bailUser':'bail','bailGuide':'bail'}
add('# Agent130 — Historical legal-stage chart comparison')
add('30 December 2026 | Jyotish Engine v129 research companion; no production rule changes.')
add()
add('## Summary')
add('Five named people reviewed. 52 dated records: 32 from two Rodden A profiles (Dutt and Nehru), 14 from Gandhi (rectified C), six from Imran Khan (X, birth time unknown). Modi’s claimed 1971 detention has no established exact entry/release dates in the reviewed source and is not counted. Records are not independent people. Cases include arrests, admissions, bail orders, denied bail, physical releases, and favourable court decisions without release. Political detention is not evidence of criminal conduct. These are historical symbolic screens, not forecasts or legal advice.')
add()
add('**Result:** none of the tested combinations reliably separates custody entry from physical release. The user’s minimum-one-SL-house Mahadasha gate retains more cases, but the complete cumulative SL rule remains weak. No predictive probability or legal risk label is justified.')
add()
add('## Calculation settings')
add('- App Swiss WASM tropical longitudes, app Lahiri and Krishnamurti ayanamsa separately, mean lunar nodes, numeric Placidus cusps; 365.25-day Vimshottari year. Compare against direct Swiss ayanamsa and Placidus calculations. Maximum nominal cusp difference: %.3f arcminutes across both models and all five scenarios.' % max(p['numericalCheck']['cuspMaxDiffArcmin'] for a in models.values() for p in a['profiles']))
add('- Historical birth offsets: Gandhi 04:38:24 east (Porbandar LMT); Nehru 05:21:10 east (Madras mean time); Dutt and Modi +05:30; Imran +05:00. Event-day noon uses IST/Pakistan time as applicable.')
add('- Each natal chart displays cusp 12 CSL and separate NL/SL/SSL links. For each Dasha lord, Combined means the planet’s own combined significator set; NL means its star lord’s direct occupancy/ownership; SL and SSL mean the combined houses of its sub-lord and sub-sub-lord respectively. NL+SL is their union. These are the app’s definitions, not a claimed unique KP convention.')
add('- For each candidate combination, MD must touch at least one listed house at the selected layer. All listed houses must be covered cumulatively by MD/AD/PD/SD at that layer. Test at every exact SD interval overlapping the local historical day as well as at noon. The counts below are day-any-overlap and do not require a separate all-house natal CSL gate.')
add('- Nearby exposure is measured over ±30 days plus the event day. This is background rule exposure, not verified event-free controls. No birth time is rectified from outcomes. Discrete sensitivity shifts are not confidence intervals.')
add('- Jupiter/Saturn BAV points at local noon are descriptive cross-checks, not legal-outcome weights. No BNN, SBC or divisional legal prediction has been asserted.')
add()
add('## Candidate rules (fixed before chart calculations)')
table(['Candidate','Core houses','Historical meaning in supplied KP material'],[
 ('Entry A',houses(d['rules']['entryUser']),'Arrest/confinement'),('Entry B',houses(d['rules']['entryGuide']),'Existing Agent85 guide'),
 ('Release A',houses(d['rules']['releaseUser']),'Freedom / ending confinement'),('Release B',houses(d['rules']['releaseGuide']),'Return to home/family; fulfilment'),
 ('Bail A',houses(d['rules']['bailUser']),'Relief / legal process'),('Bail B',houses(d['rules']['bailGuide']),'Existing Agent85 guide')])
add('H12 is an exploratory natal reference cusp for all three stages. H6, H8, H9, H10 and H11 can occur in many unrelated events; no single one proves a legal outcome.')
add()
add('## Birth data and chart summary')
table(['Person','Reported birth','Data quality','Lahiri ascendant / Moon','H12 CSL / combined houses'],[
 (f"[{p['name']}]({p['birthSource']})",f"{p['date']} {p['time']}",p['quality'],f"{p['asc']} / {p['moon']}",f"{p['cusps']['12']['CSL']} — {houses(p['cusps']['12']['CSLhouses'])}") for p in d['profiles']])
add('## Results: day-overlap counts by method')
for model,v in models.items():
 for cohort,ps in [('A only', [p for p in v['profiles'] if p['quality']=='A']),('A + rectified C',v['profiles'][:3])]:
  add(f'### {model} — {cohort}')
  events=[e for p in ps for e in p['events']]
  rows=[]
  for k,typ in types.items():
   a=[e for e in events if e['type']==typ];opp=[e for e in events if e['type']==('release' if typ=='entry' else 'entry')]
   cols=[f"{sum(e['byRule'][k][l]['dayComplete']>0 for e in a)}/{len(a)}" for l in ['Combined','NL','SL','SSL','NL_SL']]
   rows.append([f"{k} ({houses(v['rules'][k])})",f"{sum(e['byRule'][k]['SL']['dayMD']>0 for e in a)}/{len(a)}",*cols,f"{sum(e['byRule'][k]['Combined']['dayComplete']>0 for e in opp)}/{len(opp)}",f"{sum(e['byRule'][k]['Combined']['exposure'] for e in a)/len(a)*100:.1f}%"])
  table(['Rule','SL MD eligible','Combined','NL','SL','SSL','NL+SL','Combined on opposite-stage dates','Combined nearby exposure'],rows)
add('For Lahiri A+C, the full entry A gate is positive in 2/21 entry days and 2/20 release days using SL. Release A is positive on 7/20 release versus 8/21 entry days using Combined. With KP ayanamsa, entry A SL matches 4/21 entry and 4/20 release days. These results fail to discriminate reliably.')
add()
add('## Individual house frequency (exploratory, not validated)')
for model,v in models.items():
 a=[e for p in v['profiles'][:3] for e in p['events'] if e['type']=='entry'];b=[e for p in v['profiles'][:3] for e in p['events'] if e['type']=='release']
 add(f'**{model}** — cumulative SL houses at noon; ungated presence.')
 table(['House','Entry (of 21)','Release (of 20)'],[[f'H{i}',sum(i in e['byRule']['entryUser']['SL']['union'] for e in a),sum(i in e['byRule']['entryUser']['SL']['union'] for e in b)] for i in range(1,13)])
add('High recurrence is not discriminatory: H3 occurs on 18 entry and 18 release records in both models. Houses 8 and 12 are not consistently specific to entry; H11 is not consistently specific to release.')
add()
add('## Full chart and dated records (Lahiri)')
for p in d['profiles']:
 c=p['cusps']['12']
 add(f"### {p['name']}")
 add(f"Birth source: [{p['quality']}]({p['birthSource']}). Ascendant {p['asc']}; Moon {p['moon']}.")
 add(f"12th cusp NL: {c['cuspNL']} ({houses(c['cuspNLhouses'])}); CSL: {c['CSL']} ({houses(c['CSLhouses'])}); cusp SSL: {c['cuspSSL']} ({houses(c['cuspSSLhouses'])}).")
 add(f"CSL’s own NL: {c['CSL_NL']} ({houses(c['CSL_NLhouses'])}); SL: {c['CSL_SL']} ({houses(c['CSL_SLhouses'])}); SSL: {c['CSL_SSL']} ({houses(c['CSL_SSLhouses'])}).")
 add()
 table(['Planet','D1 placement','Star lord / houses','Sub-lord / houses','Sub-sub-lord / houses','Combined houses'],[
  (g,p['positions'][g]['sign']+' '+p['positions'][g]['degree']+'°',v['star']+' — '+houses(v['starHouses']),v['sub']+' — '+houses(v['subHouses']),v['ssl']+' — '+houses(v['sslHouses']),houses(v['combined'])) for g,v in p['planets'].items()])
 table(['Birth-time scenario','Ascendant','H12 CSL','CSL combined houses'],[
 (s['time']+(' (%+d min)'%s['minutes'] if s['minutes'] else ''),s['asc'],s['cusp12']['CSL'],houses(s['cusp12']['CSLhouses'])) for s in p['scenarios']])
 if p.get('undated'):
  add(f"1971: [official biographical account]({p['undated']['source']}) of brief detention, precise dates not established. No match rate calculated.")
  table(['Reported time','1971 MD/AD intervals (UTC dates, clipped at year boundaries)'],[(x['time'],'; '.join(f"{v['md']}/{v['ad']} {v['start']}–{v['end']}" for v in x['MDAD'])) for x in p['yearMD']])
  continue
 add('Each row shows the local-noon Dasha lords and cumulative SL houses, not a known exact event time. All full-day overlaps are counted in the aggregate above. For Imran Khan this is an explicitly hypothetical 11:45 scenario, not a verified chart.')
 rows=[]
 for e in p['events']:
  z=e['byRule']; m=z['entryUser']['SL']; r=z['releaseUser']['SL']; g=z['releaseGuide']['SL']
  rows.append([f"[{e['date']}]({e['source']})",names[e['type']]+(' — '+e['note'] if e['note'] else ''),' / '.join(e['lords']),houses(m['union']),f"{len(m['coverage'])}/4"+(' complete' if m['complete'] else ''),f"{len(r['coverage'])}/4"+(' complete' if r['complete'] else ''),f"{len(g['coverage'])}/3"+(' complete' if g['complete'] else ''),f"{e['transit']['Jupiter']['bav']} / {e['transit']['Saturn']['bav']}"])
 table(['Date (source)','Recorded stage','MD / AD / PD / SD','Cumulative SL','Entry A','Release A','Release B','Jupiter/Saturn BAV'],rows)
add('## Ashtakavarga cross-check')
for model,v in models.items():
 rows=[]
 for typ in ['entry','release','bail']:
  a=[e for p in v['profiles'][:3] for e in p['events'] if e['type']==typ]
  rows.append([typ,len(a),*[f"{sum(e['transit'][g]['bav'] for e in a)/len(a):.2f}" for g in ['Jupiter','Saturn']]])
 add('**'+model+'**'); table(['Stage','N','Mean Jupiter BAV','Mean Saturn BAV'],rows)
add('Jupiter and Saturn transit points overlap strongly between entry and release. No legal-outcome filter is justified from these observations.')
add()
add('## Interpretation and next steps')
add('- Keep entry, bail order, denied bail, sentencing, parole, physical release, and acquittal separate; one case’s favourable order is not necessarily release from custody.')
add('- Imran Khan’s hypothetical chart shows identical MD/AD/PD/SD at the May 9 arrest and May 12 bail/release; August 29, 2023 and July 13, 2024 are documented favourable legal outcomes without release. This is a real distinction that a binary house match cannot settle.')
add('- Retain H3/6/8/12, H3/8/12, H1/5/9/11, H2/4/11, H5/9/11 and H6/10/11 as historical reference hypotheses only. Do not add a claim of imprisonment, guilt, bail or release for native/partner.')
add('- Existing app Agent85 legal records remain historical-only. The study script and both raw JSON result files are available in the project research directory; no production timing rules, reported probabilities or app version changed.')
add('- For independent validation, collect higher-quality timed births and matched, verified custody/non-custody calendar intervals, label stages separately, freeze weights and compare across people (not repeated dates alone).')
(folder/'Agent130_Legal_Event_Case_Study.md').write_text('\n'.join(lines)+'\n')
