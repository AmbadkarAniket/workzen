"""Text providers keep workflow logic independent of the configured model API."""
import json
import os
import re
from typing import Protocol

import httpx


class ProviderError(Exception):
    def __init__(self, code: str, status: int):
        self.code = code
        self.status = status


class TextProvider(Protocol):
    async def generate(self, instructions: str, evidence: dict, max_tokens: int) -> str: ...


class GeminiProvider:
    def __init__(self, key: str, model: str):
        self.key = key
        self.model = model

    async def generate(self, instructions: str, evidence: dict, max_tokens: int) -> str:
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent",
                    headers={"x-goog-api-key": self.key},
                    json={
                        "systemInstruction": {"parts": [{"text": instructions}]},
                        "contents": [{"parts": [{"text": json.dumps(evidence, ensure_ascii=False)}]}],
                        "generationConfig": {"temperature": 0.2, "maxOutputTokens": max_tokens},
                    },
                )
            if response.status_code == 429:
                raise ProviderError("PROVIDER_QUOTA", 429)
            response.raise_for_status()
            candidate = response.json()["candidates"][0]["content"]["parts"]
            output = "\n".join(part["text"] for part in candidate if part.get("text") and not part.get("thought"))
            if not output.strip():
                raise ValueError("Empty model output")
            return output[:12000]
        except httpx.TimeoutException as error:
            raise ProviderError("PROVIDER_TIMEOUT", 504) from error
        except (httpx.HTTPError, KeyError, IndexError, ValueError, TypeError) as error:
            raise ProviderError("PROVIDER_ERROR", 502) from error


class FreeLLMAPIProvider:
    """Send text to the desktop router over loopback with bounded output and timeouts."""

    def __init__(self, base_url: httpx.URL, key: str, model: str):
        self.url = base_url.copy_with(path="/v1/chat/completions")
        self.key = key
        self.model = model

    async def generate(self, instructions: str, evidence: dict, max_tokens: int) -> str:
        try:
            async with httpx.AsyncClient(timeout=20.0, trust_env=False, follow_redirects=False) as client:
                response = await client.post(
                    self.url,
                    headers={"Authorization": f"Bearer {self.key}"},
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": instructions},
                            {"role": "user", "content": json.dumps(evidence, ensure_ascii=False)},
                        ],
                        "temperature": 0.2,
                        "max_tokens": max_tokens,
                        "stream": False,
                    },
                )
            if response.status_code == 429:
                raise ProviderError("PROVIDER_QUOTA", 429)
            response.raise_for_status()
            output = response.json()["choices"][0]["message"]["content"]
            if not isinstance(output, str) or not output.strip():
                raise ValueError("Empty model output")
            return output[:12000]
        except httpx.TimeoutException as error:
            raise ProviderError("PROVIDER_TIMEOUT", 504) from error
        except (httpx.HTTPError, KeyError, IndexError, ValueError, TypeError) as error:
            raise ProviderError("PROVIDER_ERROR", 502) from error


def configured_provider() -> TextProvider | None:
    backend = os.getenv("AI_TEXT_PROVIDER", "gemini").strip().lower() or "gemini"
    if backend == "freellmapi":
        key = os.getenv("FREELLMAPI_API_KEY", "").strip()
        model = os.getenv("FREELLMAPI_MODEL", "").strip()
        try:
            url = httpx.URL(os.getenv("FREELLMAPI_BASE_URL", "").strip() or "http://127.0.0.1:31415/v1")
        except httpx.InvalidURL:
            return None
        # Ignore configured proxies and block redirects so the router credential stays on this computer.
        if (
            url.scheme == "http" and url.host in {"127.0.0.1", "::1"}
            and url.path.rstrip("/") == "/v1" and not (url.userinfo or url.query or url.fragment)
            and re.fullmatch(r"freellmapi-[a-zA-Z0-9_-]+", key)
            and re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.:/@-]{0,127}", model)
        ):
            return FreeLLMAPIProvider(url, key, model)
        return None
    if backend != "gemini":
        return None
    key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "").strip()
    if key and re.fullmatch(r"gemini-[a-zA-Z0-9.-]+", model):
        return GeminiProvider(key, model)
    return None
