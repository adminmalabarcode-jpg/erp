from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration, read from environment variables (or a local .env file)."""

    model_config = SettingsConfigDict(env_file=".env", env_prefix="ERP_", extra="ignore")

    # Must connect as a NON-superuser role, otherwise PostgreSQL row-level security is bypassed.
    database_url: str = "postgresql+psycopg://erp_app:erp_app@localhost:5432/erp"
    jwt_secret: str = "dev-only-change-me"
    jwt_minutes: int = 480
    cors_origins: list[str] = ["http://localhost:3000"]
    environment: str = "development"
    # Platform console key for registering tenants (empty = endpoint disabled).
    platform_key: str = ""

    @model_validator(mode="after")
    def _safe_in_production(self) -> "Settings":
        # Hosting providers hand out plain postgres:// URLs; use the psycopg 3 driver for them.
        for prefix in ("postgres://", "postgresql://"):
            if self.database_url.startswith(prefix):
                self.database_url = "postgresql+psycopg://" + self.database_url[len(prefix):]
        if self.environment == "production" and (self.jwt_secret == "dev-only-change-me" or len(self.jwt_secret) < 32):
            raise ValueError("Set ERP_JWT_SECRET to a random value of at least 32 characters in production")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
