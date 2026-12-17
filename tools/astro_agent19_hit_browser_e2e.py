#!/usr/bin/env python3
"""Real HIT panel Chromium test. Run from project root; unavailable browser is BLOCKED, not PASS."""
import argparse,json,os,shutil
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--chromium');ap.add_argument('--output',default='ASTRO_AGENT19_HIT_BROWSER_E2E.json');a=ap.parse_args()
    root=Path(__file__).resolve().parents[1];result={'status':'NOT_RUN','viewports':{},'failures':[]}
    class Quiet(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Quiet);Thread(target=server.serve_forever,daemon=True).start()
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            exe=a.chromium or os.getenv('CHROMIUM_PATH') or shutil.which('chromium')
            try:browser=p.chromium.launch(headless=True,executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage'])
            except Exception as e:result.update(status='BLOCKED',reason=str(e));return
            for w,h in [(1440,1000),(390,844)]:
                page=browser.new_page(viewport={'width':w,'height':h});record={'checks':[],'page_errors':[]};result['viewports'][str(w)]=record
                page.on('pageerror',lambda e:record['page_errors'].append(str(e)))
                try:
                    response=page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=60000)
                    assert response and response.ok
                    page.wait_for_function('window.HIT_PANEL && window.BIRTH_PLANETS && window.VIMSH?.length',timeout=90000)
                    page.locator('#btnHitAstrology').click(force=True)
                    page.locator('#hitContent .hit-report').first.wait_for(timeout=60000)
                    assert page.locator('#hitContent').inner_text().find('12 natal houses')>=0
                    assert page.locator('#hitContent').inner_text().find('9 × 9')>=0
                    assert page.evaluate('window.HIT_PANEL.getReport().selected.planets.length')==9
                    assert page.locator('#hitPanel').bounding_box()['width']<=w+1
                    record['checks'].append('open & full result')
                    page.locator('#hitUtcOffset').fill('4')
                    page.locator('#hitDateTime').fill('2026-12-18T12:00')
                    page.locator('#hitMode').select_option('daily')
                    page.locator('#btnGenerateHitReport').click()
                    page.wait_for_function('window.HIT_PANEL.getReport()?.samples?.length===24',timeout=60000)
                    assert 'Daily HIT prediction' in page.locator('#hitContent').inner_text()
                    assert page.locator('#hitExport').is_enabled()
                    record['checks'].append('daily mode & export availability')
                    page.locator('#hitDateTime').fill('2026-12-19T12:00')
                    page.locator('#hitDateTime').dispatch_event('change')
                    assert page.locator('#hitExport').is_disabled()
                    assert page.locator('#hitContent').inner_html()==''
                    page.locator('#btnGenerateHitReport').click()
                    page.wait_for_function('window.HIT_PANEL.getReport()?.samples?.length===24',timeout=60000)
                    page.locator('#closeHit').click()
                    assert page.evaluate('window.HIT_PANEL.getReport()===null')
                    record['checks'].append('stale invalidation & close')
                    if record['page_errors']:raise AssertionError(record['page_errors'])
                except Exception as e:result['failures'].append({'width':w,'error':str(e)})
                finally:page.close()
            browser.close()
            result['status']='PASS' if not result['failures'] else 'FAIL'
    except Exception as e:result.update(status='BLOCKED',reason=str(e))
    finally:
        server.shutdown();server.server_close();(root/a.output).write_text(json.dumps(result,indent=2)+'\n');print(result['status'])
if __name__=='__main__':main()
