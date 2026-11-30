from functools import lru_cache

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


@lru_cache
def get_settings() -> Settings:
    return Settings()
