"""The chat tries each AI provider that has a key, in order, and falls back to scripted replies."""

import httpx
import pytest

from app import ai
from app.config import get_settings

PROVIDER_KEYS = ("anthropic_api_key", "gemini_api_key", "groq_api_key", "cerebras_api_key", "mistral_api_key")


@pytest.fixture
def settings(monkeypatch):
    s = get_settings()
    for k in PROVIDER_KEYS:
        monkeypatch.setattr(s, k, None)
    return s


class FakeResponse:
    def __init__(self, status: int, text: str = ""):
        self.status_code = status
        self._text = text

    def raise_for_status(self):
        if self.status_code >= 400:
            raise httpx.HTTPStatusError("failed", request=httpx.Request("POST", "https://x"), response=httpx.Response(self.status_code))

    def json(self):
        return {"choices": [{"message": {"content": self._text}}]}


def test_providers_follow_the_fixed_order(settings, monkeypatch):
    monkeypatch.setattr(settings, "cerebras_api_key", "c")
    monkeypatch.setattr(settings, "gemini_api_key", "g")
    monkeypatch.setattr(settings, "groq_api_key", "q")
    assert ai.providers(settings) == ["gemini", "groq", "cerebras"]


def test_no_keys_uses_scripted_reply(settings, monkeypatch):
    monkeypatch.setattr(ai.httpx, "post", lambda *a, **k: pytest.fail("no provider should be called"))
    out = ai.reply("krijo", [{"role": "user", "content": "Sa kushton një uebsajt?"}])
    assert "€290" in out


def test_falls_through_to_the_next_provider(settings, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "g")
    monkeypatch.setattr(settings, "groq_api_key", "q")
    calls = []

    def fake_post(url, headers, json, timeout):
        calls.append(url)
        if "googleapis" in url:
            return FakeResponse(429)
        assert json["messages"][0]["role"] == "system"
        assert json["reasoning_effort"] == "low"
        return FakeResponse(200, "  Përshëndetje nga Groq.  ")

    monkeypatch.setattr(ai.httpx, "post", fake_post)
    out = ai.reply("krijo", [{"role": "user", "content": "Tung"}])
    assert out == "Përshëndetje nga Groq."
    assert [("googleapis" in u, "groq" in u) for u in calls] == [(True, False), (False, True)]


def test_all_providers_failing_uses_scripted_reply(settings, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "g")
    monkeypatch.setattr(settings, "cerebras_api_key", "c")

    def boom(*a, **k):
        raise httpx.ConnectTimeout("slow")

    monkeypatch.setattr(ai.httpx, "post", boom)
    out = ai.reply("krijo", [{"role": "user", "content": "Sa kushton?"}])
    assert "€290" in out


def test_daily_cap_skips_the_providers(settings, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "g")
    monkeypatch.setattr(ai.httpx, "post", lambda *a, **k: pytest.fail("cap reached: no provider call"))
    assert ai.reply("krijo", [{"role": "user", "content": "Sa kushton?"}], allow_model=False)


def test_markdown_is_turned_into_plain_text():
    out = ai._tidy("- **Start €390**: [krijo.studio/kontakt](https://krijo.studio/kontakt) ose <https://krijo.studio>")
    assert out == "• Start €390: krijo.studio/kontakt ose https://krijo.studio"
