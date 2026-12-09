"""MCP server that forwards tool calls to the ClaudeBridge add-in running in Fusion.

Run by Claude Code over stdio. Talks to http://127.0.0.1:8765/rpc with the token
from %APPDATA%\\ClaudeBridge\\token.txt (written by the add-in on first start).
"""

import json
import os
import tempfile
import time
import urllib.error
import urllib.request

from mcp.server.fastmcp import FastMCP, Image

BRIDGE_URL = os.environ.get("FUSION_BRIDGE_URL", "http://127.0.0.1:8765/rpc")
TOKEN_PATH = os.path.join(os.environ.get("APPDATA", os.path.expanduser("~")), "ClaudeBridge", "token.txt")
SHOT_DIR = os.path.join(tempfile.gettempdir(), "claude_fusion_shots")

mcp = FastMCP("fusion")


def _call(command: str, args: dict | None = None, timeout: float = 150):
    try:
        with open(TOKEN_PATH, "r", encoding="ascii") as f:
            token = f.read().strip()
    except FileNotFoundError:
        raise RuntimeError("No bridge token found. Start Fusion and run the ClaudeBridge add-in "
                           "(Utilities > Scripts and Add-Ins > Add-Ins > ClaudeBridge > Run).")
    body = json.dumps({"command": command, "args": args or {}}).encode("utf-8")
    req = urllib.request.Request(BRIDGE_URL, data=body, method="POST",
                                 headers={"Content-Type": "application/json", "X-Bridge-Token": token})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            resp = json.loads(r.read().decode("utf-8"))
    except urllib.error.URLError as e:
        raise RuntimeError(f"Cannot reach Fusion bridge at {BRIDGE_URL} ({e}). "
                           "Is Fusion open with the ClaudeBridge add-in running?")
    if not resp.get("ok"):
        msg = resp.get("error", "unknown error")
        tb = resp.get("traceback")
        raise RuntimeError(msg + ("\n" + tb if tb else ""))
    return resp["data"]


@mcp.tool()
def fusion_ping() -> dict:
    """Check the connection to Fusion; returns the Fusion version and active document."""
    return _call("ping")


@mcp.tool()
def fusion_document_info() -> dict:
    """Describe the active design: units, design type, root bodies (volume, mass, material,
    bounding box in cm), sketches, timeline length and the component/occurrence tree."""
    return _call("document_info")


@mcp.tool()
def fusion_list_parameters() -> dict:
    """List all model and user parameters (name, expression, unit, internal value in cm/rad)."""
    return _call("list_parameters")


@mcp.tool()
def fusion_set_parameter(name: str, expression: str, create_if_missing: bool = False,
                         unit: str | None = None, comment: str = "") -> dict:
    """Set a parameter's expression, e.g. name='width', expression='42 mm'.
    With create_if_missing=True a new user parameter is added (unit defaults to the design's length unit)."""
    args = {"name": name, "expression": expression, "create_if_missing": create_if_missing, "comment": comment}
    if unit:
        args["unit"] = unit
    return _call("set_parameter", args)


@mcp.tool()
def fusion_execute_python(code: str, persist: bool = True) -> dict:
    """Run Python inside Fusion on the main thread with the full Fusion API.

    Pre-bound names: adsk, app, ui, design (active Design or None), root (root component).
    Assign to `result` to return a JSON-serialisable value; print() output is returned as stdout.
    Internal API units are centimetres and radians (use ValueInput.createByString('10 mm') for clarity).
    With persist=True, variables survive between calls.
    Avoid ui.messageBox or anything that opens a modal dialog: it blocks the bridge."""
    return _call("execute_python", {"code": code, "persist": persist})


@mcp.tool()
def fusion_screenshot(view: str | None = None, fit: bool = True, width: int = 1280, height: int = 800) -> Image:
    """Capture the Fusion viewport as an image so you can see the model.
    view: optional 'iso', 'front', 'back', 'top', 'bottom', 'left', 'right' (changes the camera)."""
    os.makedirs(SHOT_DIR, exist_ok=True)
    path = os.path.join(SHOT_DIR, f"shot_{int(time.time() * 1000)}.png")
    _call("screenshot", {"path": path, "view": view, "fit": fit, "width": width, "height": height})
    with open(path, "rb") as f:
        data = f.read()
    return Image(data=data, format="png")


@mcp.tool()
def fusion_export(format: str, path: str, body: str | None = None) -> dict:
    """Export the active design. format: step, stl, iges, 3mf or f3d. path: absolute output file path.
    body: optional name of one root-component body to export instead of the whole design (not for f3d)."""
    args = {"format": format, "path": os.path.abspath(path)}
    if body:
        args["body"] = body
    return _call("export", args)


@mcp.tool()
def fusion_undo(steps: int = 1) -> dict:
    """Undo the last N operations in Fusion."""
    return _call("undo", {"steps": steps})


if __name__ == "__main__":
    mcp.run()
