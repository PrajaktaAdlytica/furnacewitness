"""Serve the local preview on loopback. No form payloads are posted to this server."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser
import sys

ROOT = Path(__file__).resolve().parents[1]
class Preview(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
    def send_error(self, code, message=None, explain=None):
        if code == 404:
            body=(ROOT/'404.html').read_bytes()
            self.send_response(404)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            if self.command != 'HEAD': self.wfile.write(body)
            return
        super().send_error(code, message, explain)
    def log_message(self, fmt, *args):
        pass
parser=ArgumentParser()
parser.add_argument('--open',action='store_true')
parser.add_argument('--port',type=int,default=0)
args=parser.parse_args()
server=ThreadingHTTPServer(('127.0.0.1',args.port),partial(Preview,directory=str(ROOT)))
url=f'http://127.0.0.1:{server.server_port}/'
print('FurnaceWitness local preview: '+url,flush=True)
if args.open: webbrowser.open(url)
try: server.serve_forever()
except KeyboardInterrupt: sys.exit(0)
