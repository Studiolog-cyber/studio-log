#!/usr/bin/env python3
"""Serveur statique pour la prévisualisation locale.

`python3 -m http.server` échoue dans ce bac à sable : son bloc __main__ appelle
os.getcwd() pour calculer la valeur par défaut de --directory, et cet appel est
évalué à l'exécution de add_argument(), donc avant même la lecture des
arguments — ça plante même en passant --directory explicitement. On importe
directement le handler pour éviter ce bloc, et on lui passe `directory=`
pour qu'il n'appelle jamais os.getcwd() lui-même non plus.
"""
import sys
from functools import partial
from http.server import HTTPServer, SimpleHTTPRequestHandler

ROOT = "/Users/marcusbanzouzi/Documents/studio-log:"

SimpleHTTPRequestHandler.extensions_map.update({
    ".webmanifest": "application/manifest+json",
    ".woff2": "font/woff2",
    ".js": "text/javascript",
    ".json": "application/json",
})


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
print(f"serving {ROOT} on http://127.0.0.1:{port}", flush=True)
HTTPServer(("127.0.0.1", port), partial(Handler, directory=ROOT)).serve_forever()
