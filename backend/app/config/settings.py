from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    APP_NAME: str = "Self-Healing AI Infrastructure & Change Intelligence Platform"
    ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    MOCK_METRICS: bool = True

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
