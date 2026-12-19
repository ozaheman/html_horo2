#!/usr/bin/env python3
"""Interactive acceptance for national and extended SBC; run with Playwright Chromium.
Records BLOCKED if the browser cannot launch; no synthetic browser pass."""
import argparse,json,os,shutil
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--chromium');ap.add_argument('--output',default='ASTRO_AGENT28_BROWSER_E2E.json');a=ap.parse_args()
    root=Path(__file__).resolve().parents[1];result={'status':'NOT_RUN','checks':{}}
    class H(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),H);server.request_queue_size=256;Thread(target=server.serve_forever,daemon=True).start()
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            exe=a.chromium or os.getenv('CHROMIUM_PATH') or shutil.which('chromium')
            args={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
            if exe:args['executable_path']=exe
            try:browser=p.chromium.launch(**args)
            except Exception as e:result.update(status='BLOCKED',reason=str(e));return
            page=browser.new_page(viewport={'width':1440,'height':1000});errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=90000)
            page.wait_for_function('window.sweLoaded && window.BIRTH_PLANETS && window.SBC_EXTENDED_UI && window.PREDICTIONS_UI?.initialized',timeout=90000)
            page.locator('#btnMundane').click(force=True);page.locator('#mundaneCountrySel').select_option('uae')
            page.locator('#mundaneDateTime').fill('2026-12-18T12:00');page.locator('#btnGenerateMundane').click()
            page.locator('[data-muncell]').first.wait_for(timeout=30000);assert page.locator('[data-muncell]').count()==81
            assert page.locator('#mundaneContent [data-quarter]').count()==108
            page.locator('[data-mun="theme"]').select_option('tara');assert page.locator('#mundaneContent .sbc-ref-colors').count()==1
            page.locator('[data-mun="policy"]').select_option('video');assert 'Birth / supportive' in page.locator('#mundaneContent .sbc-tara-matrix').inner_text()
            page.locator('[data-mun="bands"]').select_option('hide');assert page.locator('#mundaneContent [data-quarter]').count()==0
            page.locator('[data-mun="bands"]').select_option('show')
            assert 'No explicit modern country mapping' in page.locator('#mundaneContent').inner_text()
            page.locator('[data-muncell]').first.click();assert 'Cell 1' in page.locator('[data-mun="cell"]').inner_text()
            page.locator('[data-mun="geoCountry"]').select_option('saudi_arabia');assert 'Sagittarius' in page.locator('[data-mun="geoResult"]').inner_text()
            page.locator('[data-mun="scan"]').click();page.locator('[data-mun="timeline"] table').wait_for(timeout=60000);assert page.locator('[data-mun="timeline"] tbody tr').count()==24
            result['checks']['national_chart_geography_timeline']='PASS'
            page.locator('#closeMundane').click();page.locator('#btnPredictions').click(force=True);page.locator('#predictionModeSel').select_option('sbc');page.locator('#btnUpdatePredictions').click()
            page.locator('#sbcGrid .sbc-cell').first.wait_for(timeout=60000);assert page.locator('#sbcGrid .sbc-cell').count()==81
            assert page.locator('#sbcFrame [data-quarter]').count()==108
            assert page.locator('#sbcTaraMatrix tbody tr').count()==9
            page.locator('#sbcTaraPolicy').select_option('video');assert 'Birth / supportive' in page.locator('#sbcTaraMatrix').inner_text()
            page.locator('#sbcTaraPolicy').select_option('agarwal');assert 'Birth / neutral' in page.locator('#sbcTaraMatrix').inner_text()
            page.locator('#sbcChartTheme').select_option('tara');assert page.locator('#sbcGrid.sbc-ref-colors').count()==1
            page.locator('#sbcShowPada').uncheck();assert page.locator('#sbcFrame [data-quarter]').count()==0
            page.locator('#sbcShowPada').check();assert page.locator('#sbcFrame [data-quarter]').count()==108
            page.locator('#sbcGrid [data-cell="0:1"]').click();assert 'D9 Sagittarius' in page.locator('#sbcCellDetail').inner_text()
            result['checks']['reference_chart_tara_navamsa_switches']='PASS'
            page.locator('#sbcDateTime').fill('2026-12-18T12:00')
            page.locator('#sbcRecalculate').click()
            page.locator('#sbcTimelineEnd').fill('2026-12-18')
            page.locator('#sbcTimelineMode').select_option('sampled')
            page.locator('#sbcTimelineStep').select_option('3600000')
            page.locator('#sbcTimelineRun').click()
            page.locator('#sbcTimelineNatureFilter').wait_for(timeout=90000)
            assert 'Benefic' in page.locator('.sbc-timeline-legend').inner_text()
            assert 'Malefic' in page.locator('.sbc-timeline-legend').inner_text()
            page.locator('#sbcTimelineNatureFilter').select_option('challenging')
            assert page.locator('#sbcTimelineFiltered tbody .sbc-tone-supportive').count()==0
            page.locator('#sbcTimelineNatureFilter').select_option('supportive')
            assert page.locator('#sbcTimelineFiltered tbody .sbc-tone-challenging').count()==0
            result['checks']['contact_filter_and_colour_legend']='PASS' 
            page.locator('#sbcExtendedHost details[data-ext="panel"] > summary').click()
            for method,fragment in [('themes','Staff, recruitment'),('tara','120 civil anniversary'),('nadi','Birth Nadi'),('saham','Birth phase'),('muhurta','Sample next 24 hours'),('prasna','Confirm star'),('commodity','Copper')]:
                page.locator('[data-ext="method"]').select_option(method);assert fragment in page.locator('[data-ext="body"]').inner_text()
            page.locator('[data-ext="method"]').select_option('prasna');page.locator('[data-ext="letter"]').select_option('3:7');page.locator('[data-ext="candidate"]').select_option('10:3')
            assert 'Purva Phalguni' in page.locator('[data-ext="prasnaResult"]').inner_text()
            page.locator('#sbcShowTara').check();assert 'Prachanda' in page.locator('#sbcGrid').inner_text()
            result['checks']['personal_extended_methods']='PASS'
            page.locator('[data-ext="method"]').select_option('election')
            page.locator('[data-election="result"] .sbc-election-overview').wait_for(timeout=30000)
            assert page.locator('[data-election="result"] .sbc-election-star').count()==28
            assert page.locator('[data-election="result"] .sbc-election-chart-cell').count()==81
            assert 'Rule-by-rule checklist' in page.locator('[data-election="result"]').inner_text()
            page.locator('[data-election="preset"]').select_option('mumbai');page.locator('[data-election="run"]').click()
            page.locator('[data-election="result"] .sbc-election-overview').wait_for(timeout=30000)
            assert 'UTC+5.5' in page.locator('[data-election="result"] .sbc-election-overview').inner_text()
            page.locator('[data-election="step"]').select_option('120');page.locator('[data-election="scan"]').click()
            page.locator('[data-election="samples"] table').wait_for(timeout=60000)
            assert page.locator('[data-sample]').count()==12
            page.locator('[data-sample]').first.click();assert 'Rule-by-rule checklist' in page.locator('[data-election="result"]').inner_text()
            result['checks']['detailed_muhurta_location_scan']='PASS'
            page.locator('[data-ext="method"]').select_option('finder')
            page.locator('[data-finder="example"]').click();page.locator('[data-finder="step"]').select_option('240')
            page.locator('[data-finder="run"]').click()
            page.locator('[data-finder="rows"] table').wait_for(timeout=60000)
            assert page.locator('[data-finder="rows"] [data-find-at]').count()==24
            page.locator('[data-finder="rows"] [data-find-event="medical"]').first.click()
            page.locator('[data-finder="detail"]').get_by_text('Astronomy only',exact=False).first.wait_for(timeout=30000)
            page.locator('[data-finder="rows"] [data-find-event="business"]').first.click()
            page.locator('[data-finder="detail"] .sbc-finder-cell').first.wait_for(state='attached',timeout=30000)
            assert page.locator('[data-finder="detail"] .sbc-finder-cell').count()==81
            assert page.locator('[data-finder="detail"] .sbc-verdict-card').count()==1
            page.locator('[data-finder="detail"] details > summary').first.click()
            assert 'Pushya' in page.locator('[data-finder="detail"]').inner_text()
            page.locator('[data-finder="mode"]').select_option('event')
            page.locator('[data-finder="event"]').select_option('business')
            page.locator('[data-finder="to"]').fill('2027-06-03');page.locator('[data-finder="run"]').click()
            page.locator('[data-finder="rows"] table').wait_for(timeout=60000)
            assert page.locator('[data-finder="rows"] [data-find-at]').count()==12
            assert 'Other evaluated events' in page.locator('[data-finder="rows"]').inner_text()
            result['checks']['finder_date_event_name_details']='PASS'
            page.locator('[data-finder="mode"]').select_option('houses')
            assert page.locator('[data-finder="activity-h4_property"]').is_checked()
            assert page.locator('[data-finder="activity-h7_business"]').is_checked()
            assert page.locator('[data-finder="activity-h10_career"]').is_checked()
            page.locator('[data-finder="run"]').click()
            page.locator('[data-finder="activityFilter"]').wait_for(timeout=60000)
            assert 'Common time for all selected' in page.locator('[data-finder="summary"]').inner_text()
            page.locator('[data-finder="filter"]').select_option('all')
            assert page.locator('[data-finder="rows"] [data-find-at]').count()==36
            page.locator('[data-finder="activityFilter"]').select_option('h4_property')
            assert page.locator('[data-finder="rows"] [data-find-at]').count()==12
            page.locator('[data-finder="rows"] [data-find-at]').first.click()
            page.locator('[data-finder="detail"] .sbc-house-context').wait_for(timeout=30000)
            assert 'Natal sign / lord' in page.locator('[data-finder="detail"]').inner_text()
            result['checks']['multi_house_search_and_evidence']='PASS'
            page.locator('[data-ext="method"]').select_option('signals')
            page.locator('[data-signal="result"] table').first.wait_for(timeout=30000)
            assert 'Double transit' in page.locator('[data-signal="result"]').inner_text()
            page.locator('[data-signal="area"]').select_option('Business')
            assert 'Recruitment' in page.locator('[data-signal="result"]').inner_text()
            page.locator('[data-signal="name"]').select_option('7:2')
            page.locator('[data-signal="scan"]').click()
            page.locator('[data-signal="timeline"] table').wait_for(timeout=60000)
            assert page.locator('[data-signal="timeline"] tbody tr').count()==7
            result['checks']['event_signal_area_filter_daily_scan']='PASS'


            result['pageErrors']=errors;assert not errors,errors
            result['status']='PASS';browser.close()
    except Exception as e:result.update(status='FAIL',reason=str(e))
    finally:
        server.shutdown();server.server_close();(root/a.output).write_text(json.dumps(result,indent=2)+'\n');print(result['status'])
if __name__=='__main__':main()
