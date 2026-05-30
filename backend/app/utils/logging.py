import time
import logging
import sys
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

# Configure logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger("api-gateway")

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        try:
            response = await call_next(request)
            process_time = (time.time() - start_time) * 1000
            formatted_process_time = f"{process_time:.2f}ms"
            logger.info(
                f"{request.client.host} - \"{request.method} {request.url.path}\" "
                f"{response.status_code} - {formatted_process_time}"
            )
            return response
        except Exception as e:
            process_time = (time.time() - start_time) * 1000
            formatted_process_time = f"{process_time:.2f}ms"
            logger.error(
                f"{request.client.host} - \"{request.method} {request.url.path}\" "
                f"FAILED - {e} - {formatted_process_time}"
            )
            raise e
