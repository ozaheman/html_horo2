#!/usr/bin/env python3
"""Interactive acceptance for national and extended SBC; run with Playwright Chromium.
Records BLOCKED if the browser cannot launch; no synthetic browser pass."""
import argparse,json,os,shutil
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--chromium');ap.add_argument('--output',default='ASTRO_AGENT22_BROWSER_E2E.json');a=ap.parse_args()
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
            assert 'No explicit modern country mapping' in page.locator('#mundaneContent').inner_text()
            page.locator('[data-muncell]').first.click();assert 'Cell 1' in page.locator('[data-mun="cell"]').inner_text()
            page.locator('[data-mun="geoCountry"]').select_option('saudi_arabia');assert 'Sagittarius' in page.locator('[data-mun="geoResult"]').inner_text()
            page.locator('[data-mun="scan"]').click();page.locator('[data-mun="timeline"] table').wait_for(timeout=60000);assert page.locator('[data-mun="timeline"] tbody tr').count()==24
            result['checks']['national_chart_geography_timeline']='PASS'
            page.locator('#closeMundane').click();page.locator('#btnPredictions').click(force=True);page.locator('#predictionModeSel').select_option('sbc');page.locator('#btnUpdatePredictions').click()
            page.locator('#sbcGrid .sbc-cell').first.wait_for(timeout=60000);assert page.locator('#sbcGrid .sbc-cell').count()==81
            page.locator('#sbcExtendedHost details[data-ext="panel"] > summary').click()
            for method,fragment in [('themes','Staff, recruitment'),('tara','120 civil anniversary'),('nadi','Birth Nadi'),('saham','Birth phase'),('muhurta','Sample next 24 hours'),('prasna','Confirm star'),('commodity','Copper')]:
                page.locator('[data-ext="method"]').select_option(method);assert fragment in page.locator('[data-ext="body"]').inner_text()
            page.locator('[data-ext="method"]').select_option('prasna');page.locator('[data-ext="letter"]').select_option('3:7');page.locator('[data-ext="candidate"]').select_option('10:3')
            assert 'Purva Phalguni' in page.locator('[data-ext="prasnaResult"]').inner_text()
            page.locator('#sbcShowTara').check();assert 'Tara' in page.locator('#sbcGrid').inner_text() or 'Janma' in page.locator('#sbcGrid').inner_text()
            result['checks']['personal_extended_methods']='PASS';result['pageErrors']=errors;assert not errors,errors
            result['status']='PASS';browser.close()
    except Exception as e:result.update(status='FAIL',reason=str(e))
    finally:
        server.shutdown();server.server_close();(root/a.output).write_text(json.dumps(result,indent=2)+'\n');print(result['status'])
if __name__=='__main__':main()
