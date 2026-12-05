import os
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, patch

import httpx

from app.main import app
from app.provider import FreeLLMAPIProvider, GeminiProvider, ProviderError, configured_provider

KEY = "test-key-for-internal-workflow-access"
JOB = {
    "jobId": "1", "title": "Python and C++ Developer", "company": "Example",
    "location": "Remote", "description": "3 years of professional experience.",
    "employmentType": "Full time",
}
PROFILE = {
    "skills": ["Python", "C++", "SQL", "PYTHON"],
    "yearsExperience": 4, "locations": ["Remote"], "employmentTypes": ["Full time"],
}


class WorkflowTests(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.env = patch.dict(os.environ, {"AI_SERVICE_TOKEN": KEY, "AI_TEXT_PROVIDER": "gemini", "GEMINI_API_KEY": ""})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(self.client.aclose)

    async def run_workflow(self, body: dict, token: str = KEY):
        return await self.client.post(
            "/internal/workflows/run", json=body, headers={"Authorization": f"Bearer {token}"},
        )

    async def test_requires_internal_token(self):
        response = await self.run_workflow({"type": "job-matching", "profile": {}}, token="wrong")
        self.assertEqual(response.status_code, 401)

    async def test_ranks_observable_facts_and_preserves_scores_with_provider(self):
        body = {"type": "job-matching", "profile": PROFILE, "jobs": [JOB]}
        result = await self.run_workflow(body)
        self.assertEqual(result.status_code, 200)
        match = result.json()["matches"][0]
        self.assertEqual(match["score"], 83)
        self.assertIn("c++, python", match["explanation"])
        provider = AsyncMock()
        provider.generate.return_value = '{"1": 2}'
        with patch("app.workflows.configured_provider", return_value=provider):
            result = await self.run_workflow(body)
        changed = result.json()["matches"][0]
        self.assertEqual(changed["score"], 83)
        self.assertTrue(changed["explanation"].startswith("Listed location"))

    async def test_unknown_requirements_earn_no_points_and_provider_failure_falls_back(self):
        match_input = {**JOB, "description": "Experience welcome", "employmentType": ""}
        provider = AsyncMock()
        provider.generate.side_effect = ProviderError("PROVIDER_QUOTA", 429)
        with patch("app.workflows.configured_provider", return_value=provider):
            result = await self.run_workflow({"type": "job-matching", "profile": PROFILE, "jobs": [match_input]})
        match = result.json()["matches"][0]
        self.assertEqual(match["score"], 53)
        self.assertNotIn("employment type", match["explanation"])

    async def test_guidance_types_require_provider_and_validate_evidence(self):
        missing_resume = await self.run_workflow({"type": "resume-analysis", "profile": {}, "resume": ""})
        self.assertEqual(missing_resume.json(), {"detail": "INVALID_WORKFLOW_INPUT"})
        missing_provider = await self.run_workflow({"type": "career-guidance", "profile": {}, "question": "How do I start?"})
        self.assertEqual(missing_provider.status_code, 503)
        provider = AsyncMock()
        provider.generate.return_value = "Review your projects."
        tasks = [
            ("resume-analysis", {"resume": "Built a web app"}),
            ("resume-improvement", {"resume": "Built a web app"}),
            ("career-guidance", {"question": "How do I start?"}),
            ("interview-preparation", {"job": JOB}),
        ]
        with patch("app.workflows.configured_provider", return_value=provider):
            for task, data in tasks:
                with self.subTest(task=task):
                    response = await self.run_workflow({"type": task, "profile": {}, **data})
                    self.assertEqual(response.json(), {"text": "Review your projects."})

    async def test_gemini_timeout_and_quota_errors_are_explicit(self):
        for effect, code in [(httpx.ReadTimeout("timeout"), "PROVIDER_TIMEOUT"), (None, "PROVIDER_QUOTA")]:
            adapter = AsyncMock()
            adapter.__aenter__.return_value = adapter
            adapter.post.side_effect = effect
            adapter.post.return_value = httpx.Response(429)
            with patch("app.provider.httpx.AsyncClient", return_value=adapter):
                with self.assertRaises(ProviderError) as error:
                    await GeminiProvider("test", "gemini-test").generate("Test", {}, 32)
            self.assertEqual(error.exception.code, code)

    async def test_freellmapi_routes_guidance_with_a_bounded_chat_request(self):
        adapter = AsyncMock()
        adapter.__aenter__.return_value = adapter
        adapter.post.return_value = httpx.Response(200, request=httpx.Request("POST", "http://127.0.0.1:31415/v1/chat/completions"), json={
            "choices": [{"message": {"content": "Practice a small project."}}],
        })
        with patch.dict(os.environ, {
            "AI_TEXT_PROVIDER": "freellmapi", "FREELLMAPI_API_KEY": "freellmapi-test",
            "FREELLMAPI_MODEL": "gemini-2.5-flash-lite", "FREELLMAPI_BASE_URL": "http://127.0.0.1:31415/v1/",
        }), patch("app.provider.httpx.AsyncClient", return_value=adapter) as client_factory:
            response = await self.run_workflow({"type": "career-guidance", "profile": {}, "question": "How do I start?"})
        self.assertEqual(response.json(), {"text": "Practice a small project."})
        client_factory.assert_called_once_with(timeout=20.0, trust_env=False, follow_redirects=False)
        call = adapter.post.await_args
        self.assertEqual(str(call.args[0]), "http://127.0.0.1:31415/v1/chat/completions")
        self.assertEqual(call.kwargs["headers"], {"Authorization": "Bearer freellmapi-test"})
        self.assertEqual(call.kwargs["json"]["model"], "gemini-2.5-flash-lite")
        self.assertEqual(call.kwargs["json"]["max_tokens"], 1400)

    async def test_freellmapi_rejects_non_loopback_and_embedded_credentials(self):
        with patch.dict(os.environ, {
            "AI_TEXT_PROVIDER": "freellmapi", "FREELLMAPI_API_KEY": "freellmapi-test", "FREELLMAPI_MODEL": "test",
        }):
            for url in ("http://127.0.0.1.example/v1", "http://user@127.0.0.1/v1", "http://127.0.0.1/v1?key=test"):
                with self.subTest(url=url), patch.dict(os.environ, {"FREELLMAPI_BASE_URL": url}):
                    self.assertIsNone(configured_provider())

    async def test_freellmapi_errors_have_safe_workflow_codes(self):
        url = httpx.URL("http://127.0.0.1:31415/v1")
        request = httpx.Request("POST", url)
        for response, effect, code in [
            (httpx.Response(429, request=request), None, "PROVIDER_QUOTA"),
            (httpx.Response(200, request=request, json={"choices": []}), None, "PROVIDER_ERROR"),
            (None, httpx.ReadTimeout("timeout"), "PROVIDER_TIMEOUT"),
        ]:
            adapter = AsyncMock()
            adapter.__aenter__.return_value = adapter
            adapter.post.return_value = response
            adapter.post.side_effect = effect
            with patch("app.provider.httpx.AsyncClient", return_value=adapter):
                with self.assertRaises(ProviderError) as error:
                    await FreeLLMAPIProvider(url, "freellmapi-test", "test").generate("Test", {}, 32)
            self.assertEqual(error.exception.code, code)
