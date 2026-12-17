#!/usr/bin/env python3
"""Run real app E2E on desktop/mobile Chromium. No pass on missing browser.
Usage: python tools/astro_agent18_browser_e2e.py [--chromium /path/to/chrome]
Requires playwright + Chromium; serves offline app over localhost.
"""
import argparse,json,os,shutil,time
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--port',type=int,default=8877);ap.add_argument('--chromium');ap.add_argument('--screenshots',action='store_true');ap.add_argument('--output',default='ASTRO_AGENT18_BROWSER_E2E.json');a=ap.parse_args()
    root=Path(__file__).resolve().parents[1]
    result={'status':'NOT_RUN','browser':'NOT_RUN','navigation':'NOT_RUN','viewports':{},'failures':[]}
    class Quiet(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',a.port),Quiet);Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{a.port}/index.html'
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            executable=a.chromium or os.getenv('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('google-chrome')
            launch={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
            if executable:launch['executable_path']=executable
            try:browser=p.chromium.launch(**launch)
            except Exception as err:
                result.update(status='BLOCKED',browser='UNAVAILABLE',reason=str(err));return result
            result['browser']='LAUNCHED'
            for name,width,height in [('desktop',1440,1000),('mobile',390,844)]:
                rec={'width':width,'height':height,'checks':{},'console_errors':[],'page_errors':[],'failed_requests':[]};result['viewports'][name]=rec
                page=browser.new_page(viewport={'width':width,'height':height})
                # Seed only this isolated test browser with two documented fixtures.
                fixtures=[dict(name='Native reference',date='1977-10-07',time='23:45',lat=19.076,lon=72.8777,utcOff=5.5,city='Mumbai',ayan='lahiri',ephem='swiss',houseSystem='whole',chartStyle='north',isDefault=True),dict(name='Partner reference',date='1981-09-18',time='01:20',lat=19.076,lon=72.8777,utcOff=5.5,city='Mumbai',ayan='lahiri',ephem='swiss',houseSystem='whole',chartStyle='north')]
                page.add_init_script("localStorage.setItem('jyotish_profiles',"+json.dumps(json.dumps(fixtures))+");")
                page.on('console',lambda m:rec['console_errors'].append(m.text) if m.type=='error' else None)
                page.on('pageerror',lambda e:rec['page_errors'].append(str(e)))
                page.on('requestfailed',lambda r:rec['failed_requests'].append({'url':r.url,'failure':r.failure}))
                try:
                    response=page.goto(url,wait_until='domcontentloaded',timeout=60000)
                    assert response and response.ok
                    page.wait_for_function('window.BIRTH_PLANETS && window.VIMSH?.length && document.getElementById("btnPredictions") && window.PREDICTIONS_UI?.initialized',timeout=90000)
                    rec['checks']['app_boot']='PASS';result['navigation']='PASS'
                except Exception as e:
                    rec['checks']['app_boot']='BLOCKED_OR_FAILED';rec['boot_error']=str(e);page.close();continue
                def check(name,fn):
                    try:fn();rec['checks'][name]='PASS'
                    except Exception as e:rec['checks'][name]='FAIL';result['failures'].append({'viewport':width,'check':name,'error':str(e)})
                def sbc():
                    page.locator('#btnPredictions').click(force=True)
                    page.locator('#predictionModeSel').select_option('sbc')
                    page.locator('#btnUpdatePredictions').click()
                    page.locator('#sbcGrid .sbc-cell').first.wait_for(timeout=60000)
                    assert page.locator('#sbcGrid .sbc-cell').count()==81
                    page.locator('#sbcGrid .sbc-cell').first.click()
                    assert 'Anchors:' in page.locator('#sbcCellDetail').inner_text()
                    page.locator('#sbcPlanet').select_option('Saturn')
                    page.locator('#sbcShowRays').uncheck();assert not page.locator('#sbcGrid svg').count()
                    page.locator('#sbcShowRays').check()
                    page.locator('#sbcShowPada').check();assert page.locator('#sbcGrid .sbc-ruler').count()==27
                    assert page.locator('#sbcGrid .sbc-tone').count()>0
                    page.locator('#sbcShowNature').uncheck();assert page.locator('#sbcGrid .sbc-tone').count()==0
                    page.locator('#sbcShowNature').check()
                    page.locator('#sbcNatureFilter').select_option('supportive')
                    assert all('Benefic' in t for t in page.locator('#sbcEvidence .sbc-tone').all_inner_texts())
                    page.locator('#sbcNatureFilter').select_option('')
                    page.locator('#sbcName').fill('हेमांशु');page.locator('#sbcSuggest').click()
                    assert page.locator('#sbcSwara').input_value()=='6:6'
                    assert page.locator('#sbcAkshara').input_value()=='1:5'
                    page.locator('details:has(#sbcPartner) > summary').click()
                    page.locator('#sbcPartner').select_option(label='Partner reference · 1981-09-18')
                    page.locator('#sbcPartnerName').fill('शिवानी');page.locator('#sbcPartnerSuggest').click()
                    assert page.locator('#sbcPartnerSwara').input_value()=='8:8'
                    assert page.locator('#sbcPartnerAkshara').input_value()=='5:1'
                    page.locator('#sbcRecalculate').click();assert '5/5' in page.locator('.sbc-stats').inner_text()
                    assert page.locator('#sbcResult').inner_text().find('Partner comparison — Partner reference')>=0
                    assert page.locator('.sbc-cell.is-partner-anchor').count()>0
                    page.locator('#sbcShowPartner').uncheck();assert page.locator('.sbc-cell.is-partner-anchor').count()==0
                    page.locator('#sbcShowPartner').check();assert page.locator('.sbc-cell.is-partner-anchor').count()>0
                    page.locator('#sbcActiveOnly').check();assert all('active' in x for x in page.locator('#sbcEvidence .sbc-dasha').all_inner_texts())
                    panel=page.locator('#predictionsPanel').bounding_box();assert panel and panel['width']<=width+1
                    grid=page.locator('.sbc-grid-scroll').bounding_box();assert grid and grid['width']<=width+1
                    page.locator('#sbcKPSection > summary').click()
                    page.locator('#sbcKPResult .sbc-kp-profile').first.wait_for(timeout=30000)
                    assert page.locator('#sbcKPResult .sbc-kp-profile').count()==2
                    page.locator('#sbcKPEvent').select_option('job')
                    assert 'Employment / service' in page.locator('#sbcKPResult').inner_text()
                    page.locator('#sbcKPEvent').select_option('business')
                    assert 'Independent business / commerce' in page.locator('#sbcKPResult').inner_text()
                    page.locator('#sbcKPSection > summary').click()
                    page.locator('#sbcTimelineMode').select_option('boundaries')
                    page.locator('#sbcTimelineEnd').fill(page.locator('#sbcDateTime').input_value()[:10])
                    page.locator('#sbcTimelineRun').click()
                    page.wait_for_function("document.getElementById('sbcTimeline')?.innerText.includes('refined observed intervals')",timeout=60000)
                    page.locator('#sbcGrid').scroll_into_view_if_needed()
                    assert page.locator('.sbc-timeline-chart').count()==1
                    assert 'Brackets ≤ 1 second' in page.locator('#sbcTimeline').inner_text()
                    assert page.locator('#sbcExportTimeline').count()==1
                    assert 'Individual boundary evidence' in page.locator('#sbcTimeline').inner_text()
                    with page.expect_download() as download:
                        page.locator('#sbcExportTimeline').click()
                    content=json.loads(Path(download.value.path()).read_text())
                    assert content['method']=='boundary-assisted' and 'boundaryEvents' in content and 'intervals' in content
                    page.locator('#sbcTimelineMode').select_option('sampled')
                    page.locator('#sbcTimelineRun').click()
                    page.wait_for_function("document.getElementById('sbcTimeline')?.innerText.includes('Brackets ≤ 1 minute')",timeout=60000)
                    daily=page.locator('#sbcDailyMarketHost')
                    daily.locator('[data-sbc18="offset"]').fill('4')
                    daily.locator('[data-sbc18="dailyRun"]').click()
                    daily.locator('[data-sbc18="dailyExport"]').wait_for(timeout=60000)
                    assert '48 calculated observations' in daily.locator('[data-sbc18="dailyResult"]').inner_text()
                    daily.locator('[data-sbc18="commodity"]').select_option('GOLD')
                    assert 'Gold' in daily.locator('[data-sbc18="marketResult"]').inner_text()
                    daily.locator('[data-sbc18="commodityDayRun"]').click()
                    daily.locator('[data-sbc18="commodityDayExport"]').wait_for(timeout=60000)
                    assert 'Hourly evidence' in daily.locator('[data-sbc18="commodityDayResult"]').inner_text()
                    page.locator('#sbcTimelineMode').select_option('boundaries')
                    page.locator('#sbcKPDepth').select_option('3')
                    page.locator('#sbcTimelineRun').click()
                    page.wait_for_function("document.getElementById('sbcTimeline')?.innerText.includes('Brackets ≤ 1 second')",timeout=90000)
                    assert 'Individual boundary evidence' in page.locator('#sbcTimeline').inner_text()
                    if a.screenshots:page.screenshot(path=str(root/f'ASTRO_AGENT18_SBC_{name}.png'))
                def kp():
                    page.locator('#predictionModeSel').select_option('kp');page.locator('#btnUpdatePredictions').click()
                    page.locator('[data-kp-tab]').first.wait_for(timeout=90000)
                    tabs=page.locator('[data-kp-tab]');assert tabs.count()>1
                    tabs.nth(1).click();assert tabs.nth(1).get_attribute('aria-selected')=='true'
                    page.locator('#closePredictions').click()
                def partner():
                    page.locator('#btnOverlay').click(force=True);page.locator('#partnerPanel').wait_for(state='visible')
                    opts=page.locator('#partnerProfile option').evaluate_all('(opts)=>opts.filter(o=>!o.disabled&&o.value).map(o=>o.value)')
                    if not opts:raise RuntimeError('No saved partner profile; overlay selection not tested')
                    page.locator('#partnerProfile').select_option(opts[0]);page.locator('#partnerChartGrid canvas').first.wait_for(timeout=60000)
                    toggle=page.locator('#partnerOverlay');toggle.set_checked(False);assert not toggle.is_checked();toggle.set_checked(True);assert toggle.is_checked()
                    page.locator('#closePartnerPanel').click()
                def business_sbc():
                    page.locator('#btnBizAnalysis').click(force=True)
                    page.locator('#bizSbcDetails > summary').click()
                    page.locator('#biz-sbcGrid .sbc-cell').first.wait_for(timeout=60000)
                    assert page.locator('#biz-sbcGrid .sbc-cell').count()==81
                    assert page.locator('#biz-sbcDailyMarketHost [data-sbc18="marketResult"]').count()==1
                    assert page.locator('#biz-sbcDateTime').count()==1 and page.locator('#sbcDateTime').count()<=1
                    host=page.locator('#biz-sbcDailyMarketHost')
                    host.locator('[data-sbc18="dailyRun"]').click()
                    host.locator('[data-sbc18="dailyExport"]').wait_for(timeout=60000)
                    assert '24 calculated observations' in host.locator('[data-sbc18="dailyResult"]').inner_text()
                    # Collapse removes interactive instance; reopen remounts it cleanly.
                    page.locator('#bizSbcDetails > summary').click();assert page.locator('#biz-sbcGrid').count()==0
                    page.locator('#bizSbcDetails > summary').click()
                    page.locator('#biz-sbcGrid').wait_for(timeout=60000)
                    assert page.locator('#biz-sbcGrid').count()==1
                    page.locator('#closeBiz').click()
                def muhurta():
                    page.locator('#btnMuhurta').click(force=True);page.locator('#muhurtaTimingRow').wait_for(state='visible')
                    assert page.locator('#btnMuhurta').get_attribute('aria-expanded')=='true'
                    assert len(page.locator('#muhurtaTimingPanel').inner_text())>30
                    page.locator('#btnMuhurta').click(force=True);assert page.locator('#btnMuhurta').get_attribute('aria-expanded')=='false'
                check('sbc_grid_controls_timeline_layout',sbc);check('kp_workflow',kp);check('partner_selection_overlay',partner);check('business_sbc_workbench',business_sbc);check('muhurta_toggle',muhurta)
                page.close()
            browser.close()
            required={'app_boot','sbc_grid_controls_timeline_layout','kp_workflow','partner_selection_overlay','business_sbc_workbench','muhurta_toggle'}
            passed=all(required.issubset(v['checks']) and all(v['checks'][k]=='PASS' for k in required) and not v['page_errors'] and not v['console_errors'] and not v['failed_requests'] for v in result['viewports'].values()) and len(result['viewports'])==2
            result['status']='PASS' if passed else 'FAILED_OR_BLOCKED'
    except Exception as err:result.update(status='BLOCKED',reason=str(err))
    finally:
        server.shutdown();server.server_close()
    return result
if __name__=='__main__':
    # Output path is parsed separately so blocked launches still produce a report.
    import sys
    out=sys.argv[sys.argv.index('--output')+1] if '--output' in sys.argv else 'ASTRO_AGENT18_BROWSER_E2E.json'
    result=main();Path(out).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
    raise SystemExit(0 if result['status']=='PASS' else 1)
