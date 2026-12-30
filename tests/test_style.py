"""Style phase 3: local tokens, legend, uniform history bars."""
import json
import os
import unittest

ROOT = os.path.join(os.path.dirname(__file__), "..")
V = "20261230c"


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


class StyleTest(unittest.TestCase):
    def test_local_tokens_and_gradients(self):
        css = read("style.css")
        for token in ("--bg:#0d0a16", "--grad:linear-gradient",
                      'body[data-accent="white"]', "--status-ok",
                      "--status-warn", "--status-down",
                      "kept in step with"):
            self.assertIn(token, css)
        for name in ("amber", "pink", "cyan", "violet", "green",
                     "red", "blue", "white"):
            self.assertIn('data-accent="%s"' % name, css)

    def test_brand_title_legend_no_menu(self):
        html = read("index.html")
        self.assertIn('class="brand"', html)
        self.assertIn("Status", html)
        self.assertIn('class="legend"', html)
        for label in ("Online", "Offline", "Up hour",
                      "Partial hour", "Down hour"):
            self.assertIn(label, html)
        self.assertNotIn('id="menuBtn"', html)
        self.assertNotIn('id="notifBtn"', html)
        self.assertIn("?v=" + V, html)
        self.assertIn('content="#0d0a16"', html)

    def test_uniform_history_bars_colour_only(self):
        css = read("style.css")
        self.assertIn(".bars{display:flex;gap:3px", css)
        self.assertIn("height:28px", css)
        self.assertIn(".bars i{flex:1 1 0;height:28px", css)
        self.assertIn(".bars i.good{background:var(--status-ok)}", css)
        self.assertIn(".bars i.partial{background:var(--status-warn)}", css)
        self.assertIn(".bars i.bad{background:var(--status-down)}", css)

    def test_stale_banner_and_response_ms(self):
        js = read("app.js")
        self.assertIn('"stale"', js)
        self.assertIn("Status data is stale", js)
        self.assertIn('s.ms + " ms response"', js)
        self.assertIn('"Online"', js)
        self.assertIn('"Offline"', js)

    def test_seven_services_checked(self):
        py = read("check.py")
        for name in ("Shelf", "Dashboard", "Hub", "Skins",
                     "Random", "Health", "Stats"):
            self.assertIn('("%s",' % name, py)

    def test_manifest_and_icons(self):
        manifest = json.loads(read("manifest.json"))
        self.assertEqual(manifest["theme_color"], "#0d0a16")
        self.assertEqual(manifest["background_color"], "#0d0a16")
        for size in (180, 192, 512):
            path = os.path.join(ROOT, "icon-%d.png" % size)
            with open(path, "rb") as f:
                self.assertEqual(f.read(8), b"\x89PNG\r\n\x1a\n")


if __name__ == "__main__":
    unittest.main()
