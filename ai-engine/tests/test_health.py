from unittest import IsolatedAsyncioTestCase

import httpx

from app.main import app


class HealthTests(IsolatedAsyncioTestCase):
    async def test_health_reports_service_liveness(self):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://testserver"
        ) as client:
            response = await client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "service": "ai-engine"})
