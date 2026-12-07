#!/usr/bin/env python3
"""Local-only server (127.0.0.1) mirroring GitHub Pages /atrium-3d/ subpath + SPA fallback."""
import os, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PREFIX = "/atrium-3d"


class H(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/":
            self.send_response(302)
            self.send_header("Location", PREFIX + "/")
            self.end_headers()
            return
        return super().do_GET()

    def send_head(self):
        raw = self.path.split("?", 1)[0]
        if not raw.startswith(PREFIX):
            self.send_error(404, f"Not under {PREFIX}: {raw}")
            return None
        raw = raw[len(PREFIX):] or "/"
        self.path = raw
        if not os.path.exists(self.translate_path(self.path)) and "." not in self.path.rsplit("/", 1)[-1]:
            self.path = "/index.html"
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8789), partial(H, directory=ROOT)).serve_forever()
