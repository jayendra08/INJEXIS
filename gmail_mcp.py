from __future__ import annotations

import json
import secrets
from typing import Any

from google.auth.transport.requests import AuthorizedSession
from google.oauth2.credentials import Credentials


MCP_TOOLS = {"search_threads", "get_thread", "get_message"}
PROTOCOL_VERSION = "2026-07-28"
CLIENT_META = {
    "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
    "io.modelcontextprotocol/clientInfo": {"name": "InvoiceGuard", "version": "0.1.0"},
    "io.modelcontextprotocol/clientCapabilities": {"elicitation": {"form": {}}},
}


class GmailMCPError(RuntimeError):
    pass


class GmailMCPApprovalRequired(GmailMCPError):
    def __init__(self, approval_id: str, approval: dict[str, Any]):
        super().__init__("Gmail MCP requires user confirmation.")
        self.approval_id = approval_id
        self.approval = approval


def _read_envelope(response) -> dict[str, Any]:
    content_type = response.headers.get("content-type", "").lower()
    if "json" in content_type:
        envelope = response.json()
    else:
        data_events = [
            line[5:].strip()
            for line in response.text.splitlines()
            if line.startswith("data:")
        ]
        if not data_events:
            raise GmailMCPError("Gmail MCP returned an empty response.")
        envelope = json.loads(data_events[-1])

    if not isinstance(envelope, dict):
        raise GmailMCPError("Gmail MCP returned an invalid response.")
    if envelope.get("error"):
        error = envelope["error"]
        if isinstance(error, dict):
            message = error.get("message", "MCP tool call failed.")
            code = error.get("code")
            if code == -32021:
                message = (
                    "Gmail MCP requires form-elicitation support; the client capability was rejected. "
                    f"Google detail: {message}"
                )
        else:
            message = "MCP tool call failed."
        raise GmailMCPError(str(message)[:320])

    result = envelope.get("result")
    if not isinstance(result, dict):
        raise GmailMCPError("Gmail MCP response did not contain a result.")
    return result


def _result_data(result: dict[str, Any]) -> dict[str, Any]:
    if result.get("isError"):
        details = [
            block.get("text", "")
            for block in result.get("content", [])
            if isinstance(block, dict) and isinstance(block.get("text"), str)
        ]
        detail = " ".join(details).strip()
        raise GmailMCPError(
            f"Gmail MCP tool returned an error: {detail[:240]}"
            if detail else "Gmail MCP reported that the tool call failed."
        )

    structured = result.get("structuredContent")
    if isinstance(structured, dict):
        return structured

    for block in result.get("content", []):
        if isinstance(block, dict) and isinstance(block.get("text"), str):
            try:
                decoded = json.loads(block["text"])
            except json.JSONDecodeError:
                continue
            if isinstance(decoded, dict):
                return decoded

    raise GmailMCPError("Gmail MCP response did not contain structured tool data.")


def _approval_details(result: dict[str, Any]) -> dict[str, Any]:
    inputs = result.get("inputRequests", {})
    request = inputs.get("approval_choice", {}) if isinstance(inputs, dict) else {}
    params = request.get("params", {}) if isinstance(request, dict) else {}
    schema = params.get("requestedSchema", {})
    properties = schema.get("properties", {}) if isinstance(schema, dict) else {}
    choice_schema = properties.get("approval_choice", {}) if isinstance(properties, dict) else {}
    choices = choice_schema.get("enum", []) if isinstance(choice_schema, dict) else []
    labels = choice_schema.get("enumNames", []) if isinstance(choice_schema, dict) else []
    options = []
    for index, choice in enumerate(choices):
        if choice not in {"ALLOW_ONCE", "DENY_ONCE"}:
            continue
        label = labels[index] if index < len(labels) and isinstance(labels[index], str) else choice
        options.append({"value": choice, "label": label})
    return {
        "question": str(choice_schema.get("title") or "Allow this Gmail read action once?")[:300],
        "message": str(params.get("message") or "")[:800],
        "options": options,
    }


def _call_payload(name: str, arguments: dict[str, Any], *, request_state: str | None = None,
                  input_responses: dict[str, Any] | None = None) -> dict[str, Any]:
    params: dict[str, Any] = {
        "name": name,
        "arguments": arguments,
        "_meta": CLIENT_META,
    }
    if request_state is not None:
        params["requestState"] = request_state
    if input_responses is not None:
        params["inputResponses"] = input_responses
    return {
        "jsonrpc": "2.0",
        "id": secrets.randbelow(2**31 - 1) + 1,
        "method": "tools/call",
        "params": params,
    }


def call_tool(
    credentials: Credentials,
    name: str,
    arguments: dict[str, Any],
    *,
    endpoint: str,
    workflow_state: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if name not in MCP_TOOLS:
        raise GmailMCPError("This Gmail MCP tool is not allowed by InvoiceGuard.")
    state = workflow_state if workflow_state is not None else {"pending": {}, "cache": {}}
    pending = state.setdefault("pending", {})
    cache = state.setdefault("cache", {})
    fingerprint = json.dumps(
        {"name": name, "arguments": arguments}, sort_keys=True, separators=(",", ":")
    )
    if fingerprint in cache:
        return cache[fingerprint]

    challenge = pending.get(fingerprint)
    session = AuthorizedSession(credentials)
    try:
        request_payload = _call_payload(name, arguments)
        if challenge and challenge.get("choice"):
            request_payload = _call_payload(
                name,
                arguments,
                request_state=challenge["requestState"],
                input_responses={
                    "approval_choice": {
                        "action": "accept",
                        "content": {"approval_choice": challenge["choice"]},
                    }
                },
            )
        elif challenge:
            raise GmailMCPApprovalRequired(challenge["approvalId"], challenge["approval"])

        response = session.post(
            endpoint,
            json=request_payload,
            headers={
                "Accept": "application/json, text/event-stream",
                "MCP-Protocol-Version": PROTOCOL_VERSION,
                "Mcp-Method": "tools/call",
                "Mcp-Name": name,
                "Accept-Language": "en-US",
            },
            timeout=30,
        )
        response.raise_for_status()
        result = _read_envelope(response)

        if result.get("resultType") == "input_required":
            request_state = result.get("requestState")
            if not isinstance(request_state, str) or not request_state:
                raise GmailMCPError("Gmail MCP requested confirmation without request state.")
            approval_id = secrets.token_urlsafe(24)
            approval = _approval_details(result)
            if not any(option["value"] == "ALLOW_ONCE" for option in approval["options"]):
                raise GmailMCPError("Gmail MCP requested confirmation but offered no one-time allow option.")
            pending[fingerprint] = {
                "approvalId": approval_id,
                "requestState": request_state,
                "approval": approval,
                "choice": None,
            }
            raise GmailMCPApprovalRequired(approval_id, approval)

        data = _result_data(result)
        pending.pop(fingerprint, None)
        cache[fingerprint] = data
        return data
    except GmailMCPApprovalRequired:
        raise
    except GmailMCPError:
        raise
    except Exception as exc:
        failed_response = getattr(exc, "response", None)
        status = getattr(failed_response, "status_code", None)
        google_message = ""
        try:
            error_payload = failed_response.json() if failed_response is not None else {}
            error_object = error_payload.get("error", {}) if isinstance(error_payload, dict) else {}
            if isinstance(error_object, dict):
                google_message = str(error_object.get("message") or error_object.get("status") or "")[:180]
        except Exception:
            google_message = ""
        if status == 401:
            detail = "Google rejected the OAuth token. Reconnect Gmail and check the AI-agent OAuth setting."
        elif status == 403:
            detail = "Google denied the MCP request. Check API enablement, OAuth client settings, and scopes."
        elif status:
            detail = f"Google returned HTTP {status}."
        else:
            detail = f"Connection or response parsing failed ({type(exc).__name__})."
        if google_message:
            detail = f"{detail} Google response: {google_message}"
        raise GmailMCPError(f"Gmail MCP {name} failed: {detail}") from exc
    finally:
        session.close()


def get_message(
    credentials: Credentials,
    *,
    message_id: str,
    endpoint: str,
    workflow_state: dict[str, Any] | None = None,
) -> dict[str, Any]:
    result = call_tool(
        credentials,
        "get_message",
        {"messageId": message_id, "messageFormat": "PLAIN_TEXT"},
        endpoint=endpoint,
        workflow_state=workflow_state,
    )
    message = result.get("message", result)
    if not isinstance(message, dict) or not message.get("id"):
        raise GmailMCPError("Gmail MCP returned an invalid message.")
    return message


def search_messages(
    credentials: Credentials,
    *,
    query: str,
    maximum: int,
    endpoint: str,
    workflow_state: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    messages: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    page_token: str | None = None
    thread_ids: list[str] = []

    while len(thread_ids) < maximum:
        arguments: dict[str, Any] = {
            "query": query,
            "pageSize": min(maximum - len(thread_ids), 50),
            "view": "THREAD_VIEW_IDS_ONLY",
        }
        if page_token:
            arguments["pageToken"] = page_token
        result = call_tool(
            credentials, "search_threads", arguments, endpoint=endpoint,
            workflow_state=workflow_state,
        )
        omitted = result.get("omittedContent")
        if omitted:
            raise GmailMCPError(
                "Gmail MCP omitted matching email content because of a security or data policy filter. "
                "The search was stopped so InvoiceGuard does not report a partial scan as complete."
            )
        for thread in result.get("threads", []):
            if isinstance(thread, dict) and isinstance(thread.get("id"), str):
                thread_ids.append(thread["id"])
                if len(thread_ids) >= maximum:
                    break
        page_token = result.get("nextPageToken")
        if not page_token:
            break

    for thread_id in thread_ids:
        thread = call_tool(
            credentials,
            "get_thread",
            {"threadId": thread_id, "messageFormat": "PLAIN_TEXT"},
            endpoint=endpoint,
            workflow_state=workflow_state,
        )
        for message in thread.get("messages", []):
            if not isinstance(message, dict):
                continue
            message_id = message.get("id")
            if not isinstance(message_id, str) or not message_id or message_id in seen_ids:
                continue
            seen_ids.add(message_id)
            messages.append(message)
            if len(messages) >= maximum:
                return messages
    return messages
