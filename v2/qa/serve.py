"""Serveur local pour développer Octave 2, sans cache navigateur.
Depuis la racine du dépôt : python v2/qa/serve.py   puis ouvrir http://localhost:8770/v2/
"""
import http.server
import os
import socketserver

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


class NoCache(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


http.server.SimpleHTTPRequestHandler.extensions_map['.js'] = 'text/javascript'
socketserver.TCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(('', 8770), NoCache) as httpd:
    print('Octave sur http://localhost:8770/v2/', flush=True)
    httpd.serve_forever()
