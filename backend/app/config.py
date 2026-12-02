"""Runtime configuration, read from environment variables (and backend/.env files locally)."""

from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def normalize_db_url(url: str) -> str:
    """Neon and Vercel hand out postgres:// URLs; SQLAlchemy needs the psycopg driver name."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env.db", ".env"), extra="ignore")

    database_url: str = "postgresql+psycopg://krijo@localhost:5433/krijo"
    test_database_url: str | None = None

    # "production" on Vercel (VERCEL_ENV=production), anything else is treated as non-production.
    vercel_env: str | None = None
    vercel: str | None = None

    site_url: str = "http://localhost:3020"

    resend_api_key: str | None = None
    email_from: str = "Krijo Studio <info@krijo.studio>"
    # Where new-lead and chat notifications go. Falls back to the business email in Settings.
    notify_email: str | None = None

    # AI chat providers, tried in this order: Anthropic, Gemini, Groq, Cerebras, Mistral. Only those with a key are used.
    # If every provider fails (or none has a key) the chat answers from the scripted replies in ai.py.
    # Keep the processors list on /privatesia in line with the providers you give keys to.
    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-haiku-5-5"
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-2.5-flash"
    groq_api_key: str | None = None
    groq_model: str = "openai/gpt-oss-120b"
    cerebras_api_key: str | None = None
    cerebras_model: str = "gpt-oss-120b"
    mistral_api_key: str | None = None
    mistral_model: str = "mistral-small-latest"
    # Site-wide AI replies per 24 hours. Past this the chat uses the scripted answers, so the bill can't run away.
    ai_daily_cap: int = 500

    blob_read_write_token: str | None = None
    upload_dir: str = "uploads"
    # Vercel Functions accept request bodies up to 4.5 MB, so uploads through the API stop at 4 MB.
    max_upload_mb: int = 4

    # Web Push for the owner's phone. Generate once with `python -m app.cli vapid` and keep the pair together.
    vapid_public_key: str | None = None
    vapid_private_key: str | None = None
    vapid_subject: str = "mailto:info@krijo.studio"

    # Invoices stay off until the business is registered (ARBK). While off, the admin cannot send or remind
    # and the daily cron sends no invoice reminders. Turn on with INVOICES_ENABLED=1.
    invoices_enabled: bool = False

    cron_secret: str | None = None
    revalidate_secret: str | None = None

    # Salt for hashing visitor IPs in rate limits and logs (we never store raw public IPs).
    ip_salt: str = "krijo-dev-salt"

    @field_validator("database_url", "test_database_url")
    @classmethod
    def _db(cls, v: str | None) -> str | None:
        return normalize_db_url(v) if v else v

    @property
    def is_production(self) -> bool:
        return self.vercel_env == "production"

    @property
    def on_vercel(self) -> bool:
        return bool(self.vercel)

    @property
    def secure_cookies(self) -> bool:
        return self.on_vercel or self.site_url.startswith("https://")


@lru_cache
def get_settings() -> Settings:
    return Settings()
