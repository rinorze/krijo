"""SEC-007: the admin and the portal may not be framed, and every page limits plugins, <base> and form targets.

Next.js applies every header rule that matches, in order, and a later rule overrides the same key.
So the private-page rules must come after the site-wide one.
"""

import re
from pathlib import Path

CONFIG = (Path(__file__).resolve().parents[2] / "frontend" / "next.config.ts").read_text("utf-8")


def test_site_wide_policy_limits_plugins_base_and_forms():
    csp = re.search(r'const csp = "([^"]+)"', CONFIG).group(1)
    for part in ("object-src 'none'", "base-uri 'self'", "form-action 'self'"):
        assert part in csp
    assert "value: `frame-ancestors 'self'; ${csp}`" in CONFIG


def test_admin_and_portal_cannot_be_framed():
    private = CONFIG.split("const privatePage = [", 1)[1].split("];", 1)[0]
    assert "frame-ancestors 'none'" in private
    assert '"X-Frame-Options", value: "DENY"' in private
    assert '"X-Robots-Tag", value: "noindex"' in private
    assert '{ source: "/(admin|portal)", headers: privatePage }' in CONFIG
    assert '{ source: "/(admin|portal)/:path*", headers: privatePage }' in CONFIG


def test_private_rules_come_after_the_site_wide_rule():
    assert CONFIG.index('source: "/:path*"') < CONFIG.index('source: "/(admin|portal)"')
    assert '"/portal", headers: [{ key: "Cache-Control", value: "no-store" }]' in CONFIG
