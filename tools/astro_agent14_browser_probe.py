#!/usr/bin/env python3
"""Reproducible local browser boot probe for the Jyotish application.

Requires Python Playwright and a Chromium executable. A blocked navigation is
reported as BLOCKED, never as an application pass. No application code is changed.
"""
import argparse, json, os, shutil, subprocess, tempfile, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8876)
    ap.add_argument('--timeout-ms', type=int, default=25000)
    ap.add_argument('--output', default='ASTRO_AGENT14_BROWSER_PROBE.json')
    args = ap.parse_args()
    root = Path(__file__).resolve().parents[1]
    result = {'probe': 'ASTRO_AGENT14_BROWSER_PROBE', 'url': f'http://127.0.0.1:{args.port}/index.html',
              'navigation': 'NOT_RUN', 'http_server': 'NOT_RUN', 'browser': 'NOT_RUN',
              'console_errors': [], 'page_errors': [], 'failed_requests': []}
    handler = lambda *a, **kw: SimpleHTTPRequestHandler(*a, directory=str(root), **kw)
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
    except Exception as e:
        result['http_server'] = 'FAILED'; result['server_error'] = str(e)
        Path(args.output).write_text(json.dumps(result, indent=2)); print(json.dumps(result, indent=2)); return 2
    thread = Thread(target=server.serve_forever, daemon=True); thread.start()
    result['http_server'] = 'STARTED'
    try:
        from playwright.sync_api import sync_playwright
        executable = os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('google-chrome')
        with sync_playwright() as p:
            launch = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
            if executable: launch['executable_path'] = executable
            browser = p.chromium.launch(**launch)
            result['browser'] = 'LAUNCHED'
            page = browser.new_page(viewport={'width': 1365, 'height': 900})
            page.on('console', lambda m: result['console_errors'].append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: result['page_errors'].append(str(e)))
            page.on('requestfailed', lambda r: result['failed_requests'].append({'url': r.url, 'failure': r.failure}))
            start = time.time()
            try:
                response = page.goto(result['url'], wait_until='domcontentloaded', timeout=args.timeout_ms)
                result['navigation'] = 'PASS' if response and response.ok else 'HTTP_ERROR'
                result['http_status'] = response.status if response else None
                result['domcontentloaded_seconds'] = round(time.time() - start, 3)
                result['title'] = page.title()
                result['body_text_length'] = len(page.locator('body').inner_text(timeout=5000))
                page.screenshot(path=str(root / 'ASTRO_AGENT14_BROWSER_PROBE.png'), full_page=True)
            except Exception as e:
                msg = str(e)
                result['navigation_error'] = msg
                result['navigation'] = 'BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in msg else 'TIMEOUT_OR_ERROR'
            result['elapsed_seconds'] = round(time.time() - start, 3)
            browser.close()
    except Exception as e:
        result['browser'] = 'UNAVAILABLE'; result['browser_error'] = str(e)
    finally:
        server.shutdown(); server.server_close()
    Path(args.output).write_text(json.dumps(result, indent=2))
    print(json.dumps(result, indent=2))
    return 0 if result['navigation'] == 'PASS' else 1

if __name__ == '__main__':
    raise SystemExit(main())
