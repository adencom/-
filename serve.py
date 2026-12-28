#!/usr/bin/env python3
"""خادم تطوير لجولدن يافع كوفي — يدعم PWA بأنواع MIME صحيحة."""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000

EXTRA_TYPES = {
    '.webmanifest': 'application/manifest+json',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.apk': 'application/vnd.android.package-archive',
}


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        **EXTRA_TYPES,
    }

    def end_headers(self):
        path = self.path.split('?')[0]
        # لا تخزين لملفات التطبيق الحيّة
        if path.endswith(('.js', '.webmanifest', '.html', '.css', '.json')) or path == '/':
            self.send_header('Cache-Control', 'no-cache, must-revalidate')
        self.send_header('Service-Worker-Allowed', '/')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), fmt % args))


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(('0.0.0.0', PORT), Handler) as httpd:
        print(f'Yafa Golden Store running on http://0.0.0.0:{PORT}', flush=True)
        httpd.serve_forever()
