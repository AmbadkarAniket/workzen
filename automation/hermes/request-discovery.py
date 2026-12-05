"""Request the one approved JobLaunch tool using the Hermes integration credential."""
import os
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener


class RejectRedirects(HTTPRedirectHandler):
    """Avoid forwarding the integration credential to a redirected host."""

    def redirect_request(self, *_args, **_kwargs):
        return None


def main() -> None:
    token = os.environ.get("HERMES_DISCOVERY_TOKEN", "")
    if len(token) < 32:
        raise SystemExit("Set HERMES_DISCOVERY_TOKEN before enabling the schedule.")
    request = Request(
        "http://127.0.0.1:3000/internal/hermes/discovery", method="POST",
        headers={"Authorization": f"Bearer {token}"},
    )
    try:
        with build_opener(RejectRedirects()).open(request, timeout=10) as response:
            if response.status != 202:
                raise SystemExit("JobLaunch did not accept the request.")
    except (HTTPError, URLError, TimeoutError):
        raise SystemExit("JobLaunch discovery endpoint unavailable.") from None


if __name__ == "__main__":
    main()
