#!/usr/bin/env python3
"""Browser-only acceptance: startup, on-demand database, static aspect rendering.
Run with installed Playwright Chromium or --chromium /path/to/chrome."""
import argparse,json,time,shutil,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--chromium');ap.add_argument('--output',default='ASTRO_AGENT20_BROWSER_PERF.json');a=ap.parse_args()
    root=Path(__file__).resolve().parents[1];result={'status':'NOT_RUN','checks':{}}
    class H(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),H);server.request_queue_size=256;Thread(target=server.serve_forever,daemon=True).start()
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            exe=a.chromium or os.getenv('CHROMIUM_PATH') or shutil.which('chromium')
            try:browser=p.chromium.launch(headless=True,executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage'])
            except Exception as e:result.update(status='BLOCKED',reason=str(e));return
            page=browser.new_page(viewport={'width':1440,'height':1000})
            requests=[];errors=[];page.on('request',lambda req:requests.append(req.url));page.on('pageerror',lambda err:errors.append(str(err)))
            started=time.perf_counter()
            response=page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=90000)
            assert response and response.ok
            page.wait_for_function('window.sweLoaded && window.BIRTH_PLANETS && window.HIT_PANEL && window.PREDICTIONS_UI?.initialized',timeout=90000)
            result['startupReadyMs']=round((time.perf_counter()-started)*1000,1)
            paths=page.evaluate('Object.values(window.KNOWLEDGE_LOADER.paths).map(x=>x.slice(2))')
            assert not any(url.endswith(path) for url in requests for path in paths)
            result['checks']['no_deferred_db_on_boot']='PASS'
            page.locator('#chkAspects').check()
            page.wait_for_timeout(400)
            page.evaluate('window.__drawCount=0; const orig=window.drawDChart; window.drawDChart=function(...a){++window.__drawCount;return orig.apply(this,a);};')
            page.wait_for_timeout(800)
            result['staticAspectIdleDraws800ms']=page.evaluate('window.__drawCount')
            assert result['staticAspectIdleDraws800ms']<8
            result['checks']['no_continuous_aspect_redraw']='PASS'
            page.locator('#predictionModeSel').select_option('tathastu',force=True)
            started=time.perf_counter()
            page.locator('#btnPredictions').click(force=True)
            page.wait_for_function('Array.isArray(window.TATHASTU_ANUBHAV_DB) && document.querySelector("#predictionsContent")?.innerText.includes("COMPREHENSIVE TEXT ANALYSIS")',timeout=90000)
            result['firstKnowledgeReportMs']=round((time.perf_counter()-started)*1000,1)
            assert sum(url.endswith('/TATHASTU_Anubhav_db.js') for url in requests)==1
            assert not any(url.endswith(path) for url in requests for path in paths if not path.endswith('TATHASTU_Anubhav_db.js'))
            result['checks']['loads_only_requested_database']='PASS'
            page.locator('#btnUpdatePredictions').click(force=True)
            page.wait_for_timeout(1000)
            assert sum(url.endswith('/TATHASTU_Anubhav_db.js') for url in requests)==1
            result['checks']['reuses_loaded_database']='PASS'
            result['pageErrors']=errors
            assert not errors,errors
            result['status']='PASS'
            browser.close()
    except Exception as e:result.update(status='FAIL',reason=str(e))
    finally:
        server.shutdown();server.server_close();(root/a.output).write_text(json.dumps(result,indent=2)+'\n');print(result['status'])
if __name__=='__main__':main()
