import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    @property
    def session_secret(self):
        return os.getenv("SESSION_SECRET") or os.getenv("SECRET_KEY")

    @property
    def session_https_only(self):
        return os.getenv("SESSION_HTTPS_ONLY", "false").lower() == "true"

    @property
    def database_url(self):
        return os.getenv("DATABASE_URL", "sqlite:///price_tracker.db")

    @property
    def google_client_id(self):
        return os.getenv("GOOGLE_CLIENT_ID")

    @property
    def google_client_secret(self):
        return os.getenv("GOOGLE_CLIENT_SECRET")

    @property
    def google_redirect_uri(self):
        return os.getenv("GOOGLE_REDIRECT_URI")

    @property
    def frontend_url(self):
        return os.getenv("FRONTEND_URL", "http://localhost:5173")

    @property
    def smtp_host(self):
        return os.getenv("SMTP_HOST", "smtp.gmail.com")

    @property
    def smtp_port(self):
        return int(os.getenv("SMTP_PORT", "465"))

    @property
    def email_address(self):
        return os.getenv("EMAIL_ADDRESS")

    @property
    def email_password(self):
        return os.getenv("EMAIL_PASSWORD")


settings = Settings()
