
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parent

ALLOWED_FILES = {
    "index.html",
    "manifest.json",
    "sw.js"
}

ALLOWED_DIRECTORIES = {
    "assets",
    "src"
}


class FrontendHandler(SimpleHTTPRequestHandler):

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


    def __init__(self, *args, **kwargs):
        super().__init__(
            *args,
            directory=str(ROOT),
            **kwargs
        )

    def is_allowed(self):

        path = unquote(urlsplit(self.path).path)

        if path == "/":
            return True

        parts = path.strip("/").split("/")

        if any(
            part.startswith(".") or "\\" in part
            for part in parts
        ):
            return False

        target = (ROOT / path.lstrip("/")).resolve()

        if not target.is_file():
            return False

        if target.parent == ROOT:
            return target.name in ALLOWED_FILES

        return any(
            (ROOT / folder) in target.parents
            for folder in ALLOWED_DIRECTORIES
        )

    def do_GET(self):

        if not self.is_allowed():
            self.send_error(403, "Access denied")
            return

        super().do_GET()

    def do_HEAD(self):

        if not self.is_allowed():
            self.send_error(403, "Access denied")
            return

        super().do_HEAD()


if __name__ == "__main__":

    server = ThreadingHTTPServer(
        ("0.0.0.0", 5500),
        FrontendHandler
    )

    print("SkinDiary Frontend")
    print("-----------------------------")
    print("http://127.0.0.1:5500")
    print("Backend files: Protected")
    print("-----------------------------")

    server.serve_forever()
