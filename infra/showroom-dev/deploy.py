"""Deploy the branch's built showroom to the dedicated Cloudflare Worker."""

import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen

DEV = "alvorem-website-dev"
PRODUCTION = "alvorem-website"
ACCESS_NAME = "ALVOREM Showroom DEV"
DIRECTORY = Path(__file__).resolve().parent
ROOT = DIRECTORY.parents[1]


class DeploymentError(Exception):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def variable(name, pattern):
    value = os.environ.get(name, "").strip()
    if not re.fullmatch(pattern, value):
        raise DeploymentError(f"Set the deployment secret or variable {name}.")
    return value


def invoke(command, **kwargs):
    return subprocess.run(command, cwd=ROOT, check=True, **kwargs)


def api(method, path, account, token, data=None):
    request = Request(
        f"https://api.cloudflare.com/client/v4/accounts/{account}/{path}",
        method=method,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        data=None if data is None else json.dumps(data).encode(),
    )
    try:
        with urlopen(request, timeout=25) as response:
            body = json.load(response)
    except HTTPError as error:
        try:
            codes = [item.get("code") for item in json.load(error).get("errors", [])]
        except (ValueError, TypeError):
            codes = []
        raise DeploymentError(f"Cloudflare rejected {method} {path}: HTTP {error.code}, error codes {codes}.") from None
    if not body.get("success"):
        codes = [item.get("code") for item in body.get("errors", [])]
        raise DeploymentError(f"Cloudflare rejected {method} {path}: error codes {codes}.")
    return body


def pages(call, path):
    items = []
    for page in range(1, 51):
        response = call("GET", f"{path}?{urlencode({'page': page, 'per_page': 50})}")
        batch = response["result"]
        items.extend(batch)
        info = response.get("result_info") or {}
        if len(batch) < 50 or page == info.get("total_pages"):
            return items
    raise DeploymentError(f"Account result exceeded the pagination limit for {path}.")


def access_policy_matches(policies, email):
    if len(policies) != 1:
        return False
    policy = policies[0]
    include = policy.get("include") or []
    return (
        policy.get("decision") == "allow"
        and not policy.get("require")
        and not policy.get("exclude")
        and len(include) == 1
        and set(include[0]) == {"email"}
        and (include[0]["email"].get("email") or "").lower() == email
    )


def worker_access(call, worker_id, hostname, email):
    destination = {"type": "worker", "worker_id": worker_id}
    def matches_destination(destinations):
        return len(destinations) == 1 and all(
            destinations[0].get(key) == value for key, value in destination.items()
        )

    apps = pages(call, "access/apps")
    candidates = []
    for app in apps:
        destinations = app.get("destinations") or []
        same_worker = any(item.get("worker_id") == worker_id for item in destinations)
        hosts = [app.get("domain") or "", *(item.get("uri", "") for item in destinations)]
        if not same_worker and any((value or "").lower().split("/")[0] == hostname for value in hosts):
            raise DeploymentError("An existing hostname-specific Access application overlaps the DEV hostname.")
        if app.get("name") == ACCESS_NAME or same_worker:
            if app.get("name") != ACCESS_NAME or not matches_destination(destinations):
                raise DeploymentError("An existing Access application overlaps the requested Worker.")
            candidates.append(app["id"])
    if len(candidates) > 1:
        raise DeploymentError("Multiple Access applications match DEV.")
    if candidates:
        app_id = candidates[0]
    else:
        result = call("POST", "access/apps", {
            "name": ACCESS_NAME,
            "type": "self_hosted",
            "destinations": [destination],
            "app_launcher_visible": False,
            "session_duration": "8h",
            "policies": [{
                "name": "Founder",
                "decision": "allow",
                "include": [{"email": {"email": email}}],
            }],
        })["result"]
        app_id = result["id"]
    saved = call("GET", f"access/apps/{app_id}")["result"]
    if not matches_destination(saved.get("destinations") or []) or not saved.get("aud"):
        raise DeploymentError("Cloudflare did not confirm the dedicated Worker Access destination.")
    policies = pages(call, f"access/apps/{app_id}/policies")
    if not access_policy_matches(policies, email):
        raise DeploymentError("Cloudflare did not confirm the single Founder allow rule.")


def check_private(base, paths):
    opener = build_opener(NoRedirect())
    for path in paths:
        for attempt in range(10):
            try:
                with opener.open(base + path, timeout=12):
                    pass
            except HTTPError as error:
                redirect = urlsplit(error.headers.get("Location", ""))
                if (
                    error.code in {301, 302, 303, 307, 308}
                    and redirect.scheme == "https"
                    and (redirect.hostname or "").endswith(".cloudflareaccess.com")
                    and redirect.path.startswith("/cdn-cgi/access/login/")
                ):
                    break
            except URLError:
                pass
            time.sleep(2)
        else:
            raise DeploymentError(f"Expected a Cloudflare Access sign-in redirect for {path}.")


def main():
    account = variable("ALVOREM_DEV_CLOUDFLARE_ACCOUNT_ID", r"[0-9a-fA-F]{32}")
    token = variable("ALVOREM_DEV_CLOUDFLARE_TOKEN", r"\S+")
    email = variable("ALVOREM_DEV_ACCESS_EMAIL", r"[^@\s]+@[^@\s]+\.[^@\s]+").lower()
    sha = variable("ALVOREM_DEV_SHA", r"[a-f0-9]{40}")
    if invoke(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip() != sha:
        raise DeploymentError("The checkout does not match the approved branch commit.")
    config = json.loads((DIRECTORY / "wrangler.jsonc").read_text())
    if config != {
        "name": DEV,
        "main": "./worker.mjs",
        "compatibility_date": "2026-11-28",
        "compatibility_flags": ["nodejs_compat"],
        "workers_dev": False,
        "preview_urls": False,
        "assets": {"directory": "../../.open-next/assets", "binding": "ASSETS"},
        "vars": {"B2B_SHOWROOM_DEV": "1"},
        "ratelimits": [{"name": "SHOWROOM_CONTACT_LIMIT", "namespace_id": "86112802",
                        "simple": {"limit": 4, "period": 60}}],
    }:
        raise DeploymentError("DEV configuration differs from the isolated deployment configuration.")
    built = ROOT / ".open-next"
    assets = built / "assets"
    js = next((assets / "_next/static").rglob("*.js"), None)
    if js is None or not (built / "worker.js").is_file():
        raise DeploymentError("The verified OpenNext build is missing.")
    asset_path = "/" + js.relative_to(assets).as_posix()

    def call(method, path, data=None):
        return api(method, path, account, token, data)

    def deploy(config_path, message):
        environment = dict(os.environ)
        environment.update(CLOUDFLARE_ACCOUNT_ID=account, CLOUDFLARE_API_TOKEN=token, CI="true")
        invoke([
            "node", str(ROOT / "node_modules/wrangler/bin/wrangler.js"),
            "deploy", "--config", str(config_path), "--message", message,
        ], env=environment)

    subdomain = call("GET", "workers/subdomain")["result"]["subdomain"]
    if not re.fullmatch(r"[a-z0-9-]+", subdomain):
        raise DeploymentError("The account needs an existing workers.dev subdomain.")
    hostname = f"{DEV}.{subdomain}.workers.dev"
    base = "https://" + hostname
    dev_route = f"workers/scripts/{DEV}/subdomain"
    production_deployments = f"workers/scripts/{PRODUCTION}/deployments"
    production_before = call("GET", production_deployments)["result"]
    workers = pages(call, "workers/workers")
    if not any(worker.get("name") == PRODUCTION for worker in workers):
        raise DeploymentError("The expected ALVOREM production Worker was absent from this account.")
    existing = next((worker for worker in workers if worker.get("name") == DEV), None)

    # Resolve Zero Trust before creating any Worker.
    pages(call, "access/apps")

    with tempfile.TemporaryDirectory(prefix="deploy-", dir=DIRECTORY) as name:
        temporary = Path(name)
        config_path = temporary / "wrangler.json"
        if existing is None:
            (temporary / "placeholder.mjs").write_text(
                'export default {fetch: () => new Response("Showroom pending", {status: 503})};\n'
            )
            config_path.write_text(json.dumps({
                "name": DEV,
                "main": "./placeholder.mjs",
                "compatibility_date": config["compatibility_date"],
                "workers_dev": False,
                "preview_urls": False,
            }))
            deploy(config_path, "Create unrouted ALVOREM DEV Worker")
            existing = next(
                (worker for worker in pages(call, "workers/workers") if worker.get("name") == DEV),
                None,
            )
        if not existing or not existing.get("id"):
            raise DeploymentError("The dedicated DEV Worker ID could not be verified.")
        prior_route = call("GET", dev_route)["result"]
        if prior_route.get("previews_enabled"):
            raise DeploymentError("Unexpected version URLs are enabled for the dedicated DEV Worker.")
        worker_access(call, existing["id"], hostname, email)

        try:
            if not prior_route.get("enabled"):
                call("POST", dev_route, {"enabled": True, "previews_enabled": False})
            check_private(base, ["/", "/showroom/executive", asset_path])
            config.update(main=str(DIRECTORY / "worker.mjs"), workers_dev=True)
            config["assets"]["directory"] = str(assets)
            config_path.write_text(json.dumps(config))
            deploy(config_path, f"Showroom DEV from dev-b2b-showroom {sha}")
            check_private(base, ["/", "/showroom/executive", asset_path])
            route = call("GET", dev_route)["result"]
            if not route.get("enabled") or route.get("previews_enabled"):
                raise DeploymentError("Cloudflare did not confirm the expected DEV-only URL settings.")
            worker_access(call, existing["id"], hostname, email)
        except (DeploymentError, subprocess.CalledProcessError, URLError, KeyboardInterrupt):
            call("POST", dev_route, {"enabled": False, "previews_enabled": False})
            raise

    if call("GET", production_deployments)["result"] != production_before:
        raise DeploymentError("The production deployment list changed during the run. Verify separately.")
    print(f"DEV URL: {base}/", flush=True)
    print("Verified Access redirects for the homepage, one demo and a static asset.", flush=True)
    print("The ALVOREM production deployment list matched the initial read.", flush=True)
    print("Founder sign-in remains to be verified in the Founder browser.", flush=True)


if __name__ == "__main__":
    try:
        main()
    except (DeploymentError, URLError, subprocess.CalledProcessError) as error:
        raise SystemExit(str(error)) from None
