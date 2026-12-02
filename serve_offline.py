#!/usr/bin/env python3
"""Run the app locally so the Swiss Ephemeris (WASM) loads.

Usage (from the folder that contains index.html):
    python serve_offline.py          # then open http://localhost:8000

Why: browsers block WebAssembly/ES-module/.data loading from file:// pages. Without it the app
silently falls back to its approximate planet engine and charts differ from online ones.
"""
import http.server, socketserver, sys, os, webbrowser

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.wasm': 'application/wasm', '.js': 'text/javascript', '.mjs': 'text/javascript',
                      '.data': 'application/octet-stream'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

os.chdir(os.path.dirname(os.path.abspath(__file__)))
with socketserver.TCPServer(('127.0.0.1', PORT), H) as srv:
    url = f'http://localhost:{PORT}/index.html'
    print('Serving', os.getcwd(), '->', url, '(Ctrl+C to stop)')
    try: webbrowser.open(url)
    except Exception: pass
    srv.serve_forever()
