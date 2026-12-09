# ClaudeBridge - Fusion add-in exposing the Fusion API to a local MCP server.
#
# Listens on 127.0.0.1:<port> only. Every request must carry the token from
# %APPDATA%\ClaudeBridge\token.txt (created on first start). Fusion API calls
# must run on the main thread, so the HTTP thread hands each job to Fusion via
# a CustomEvent and waits for the result.

import adsk.core
import adsk.fusion
import traceback
import threading
import json
import os
import io
import sys
import uuid
import queue
import secrets
import contextlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8765
EVENT_ID = 'ClaudeBridge_MainThreadJob'
JOB_TIMEOUT_S = 120

app = adsk.core.Application.get()
ui = app.userInterface

_handlers = []
_server = None
_server_thread = None
_custom_event = None
_jobs = {}            # job_id -> dict(request, done Event, result)
_jobs_lock = threading.Lock()
_session_ns = {}      # persistent namespace for execute_python


def _token_path():
    base = os.path.join(os.environ.get('APPDATA', os.path.expanduser('~')), 'ClaudeBridge')
    os.makedirs(base, exist_ok=True)
    return os.path.join(base, 'token.txt')


def _load_token():
    p = _token_path()
    if not os.path.exists(p):
        with open(p, 'w', encoding='ascii') as f:
            f.write(secrets.token_hex(24))
    with open(p, 'r', encoding='ascii') as f:
        return f.read().strip()


TOKEN = _load_token()


# ---------------------------------------------------------------- helpers ---

def _design():
    d = adsk.fusion.Design.cast(app.activeProduct)
    if not d:
        raise RuntimeError('No active Fusion design (open or create a design first).')
    return d


def _occ_tree(occs, depth, max_depth):
    out = []
    for i in range(occs.count):
        o = occs.item(i)
        comp = o.component
        node = {
            'name': o.name,
            'component': comp.name,
            'visible': o.isLightBulbOn,
            'bodies': [b.name for b in comp.bRepBodies],
        }
        if depth < max_depth:
            node['children'] = _occ_tree(o.childOccurrences, depth + 1, max_depth)
        out.append(node)
    return out


def _body_info(b):
    bb = b.boundingBox
    info = {
        'name': b.name,
        'solid': b.isSolid,
        'visible': b.isVisible,
        'faces': b.faces.count,
        'bbox_cm': [[bb.minPoint.x, bb.minPoint.y, bb.minPoint.z],
                    [bb.maxPoint.x, bb.maxPoint.y, bb.maxPoint.z]],
    }
    try:
        if b.isSolid:
            info['volume_cm3'] = b.volume
            pp = b.physicalProperties
            info['mass_kg'] = pp.mass
            mat = b.material
            info['material'] = mat.name if mat else None
    except Exception:
        pass
    return info


# --------------------------------------------------------------- commands ---

def cmd_ping(_):
    doc = app.activeDocument
    return {'ok': True, 'fusion_version': app.version,
            'active_document': doc.name if doc else None}


def cmd_document_info(_):
    doc = app.activeDocument
    if not doc:
        return {'active_document': None}
    d = adsk.fusion.Design.cast(app.activeProduct)
    info = {
        'name': doc.name,
        'saved': doc.isSaved,
        'modified': doc.isModified,
        'open_documents': [app.documents.item(i).name for i in range(app.documents.count)],
    }
    if d:
        root = d.rootComponent
        info.update({
            'design_type': 'parametric' if d.designType == adsk.fusion.DesignTypes.ParametricDesignType else 'direct',
            'units': d.unitsManager.defaultLengthUnits,
            'root_component': root.name,
            'bodies': [_body_info(b) for b in root.bRepBodies],
            'sketches': [s.name for s in root.sketches],
            'features_in_timeline': d.timeline.count if d.designType == adsk.fusion.DesignTypes.ParametricDesignType else None,
            'occurrences': _occ_tree(root.occurrences, 0, 4),
        })
    return info


def cmd_list_parameters(_):
    d = _design()
    out = []
    for p in d.allParameters:
        out.append({
            'name': p.name,
            'expression': p.expression,
            'value_internal': p.value,
            'unit': p.unit,
            'user': adsk.fusion.UserParameter.cast(p) is not None,
            'comment': getattr(p, 'comment', ''),
        })
    return {'parameters': out}


def cmd_set_parameter(req):
    d = _design()
    name, expr = req['name'], req['expression']
    p = d.allParameters.itemByName(name)
    if p:
        p.expression = expr
        return {'updated': name, 'expression': p.expression, 'value_internal': p.value}
    if req.get('create_if_missing'):
        unit = req.get('unit', d.unitsManager.defaultLengthUnits)
        vi = adsk.core.ValueInput.createByString(expr)
        up = d.userParameters.add(name, vi, unit, req.get('comment', ''))
        return {'created': up.name, 'expression': up.expression, 'value_internal': up.value}
    raise KeyError('Parameter not found: ' + name)


def cmd_execute_python(req):
    code = req['code']
    ns = _session_ns if req.get('persist', True) else {}
    ns.update({
        'adsk': adsk, 'app': app, 'ui': ui,
        'design': adsk.fusion.Design.cast(app.activeProduct),
    })
    d = ns['design']
    ns['root'] = d.rootComponent if d else None
    ns.pop('result', None)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
        exec(compile(code, '<claude>', 'exec'), ns)
    res = ns.get('result')
    try:
        json.dumps(res)
    except TypeError:
        res = repr(res)
    return {'stdout': buf.getvalue(), 'result': res}


def cmd_screenshot(req):
    path = req['path']
    w, h = int(req.get('width', 1280)), int(req.get('height', 800))
    vp = app.activeViewport
    if req.get('fit', False):
        vp.fit()
    view = req.get('view')
    if view:
        names = {
            'iso': adsk.core.ViewOrientations.IsoTopRightViewOrientation,
            'front': adsk.core.ViewOrientations.FrontViewOrientation,
            'back': adsk.core.ViewOrientations.BackViewOrientation,
            'top': adsk.core.ViewOrientations.TopViewOrientation,
            'bottom': adsk.core.ViewOrientations.BottomViewOrientation,
            'left': adsk.core.ViewOrientations.LeftViewOrientation,
            'right': adsk.core.ViewOrientations.RightViewOrientation,
        }
        cam = vp.camera
        cam.viewOrientation = names[view]
        cam.isFitView = True
        vp.camera = cam
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ok = vp.saveAsImageFile(path, w, h)
    if not ok:
        raise RuntimeError('saveAsImageFile failed')
    return {'path': path}


def cmd_export(req):
    d = _design()
    fmt = req['format'].lower()
    path = req['path']
    em = d.exportManager
    os.makedirs(os.path.dirname(path), exist_ok=True)
    target = d.rootComponent
    body_name = req.get('body')
    if body_name:
        target = d.rootComponent.bRepBodies.itemByName(body_name)
        if not target:
            raise KeyError('Body not found in root component: ' + body_name)
    if fmt == 'step':
        opts = em.createSTEPExportOptions(path, target)
    elif fmt == 'stl':
        opts = em.createSTLExportOptions(target, path)
    elif fmt == 'f3d':
        opts = em.createFusionArchiveExportOptions(path)
    elif fmt == 'iges':
        opts = em.createIGESExportOptions(path, target)
    elif fmt == '3mf':
        opts = em.createC3MFExportOptions(target, path)
    else:
        raise ValueError('Unsupported format: ' + fmt)
    if not em.execute(opts):
        raise RuntimeError('Export failed')
    return {'path': path, 'format': fmt}


def cmd_undo(req):
    n = int(req.get('steps', 1))
    cmd = ui.commandDefinitions.itemById('UndoCommand')
    for _ in range(n):
        cmd.execute()
    return {'undone': n}


COMMANDS = {
    'ping': cmd_ping,
    'document_info': cmd_document_info,
    'list_parameters': cmd_list_parameters,
    'set_parameter': cmd_set_parameter,
    'execute_python': cmd_execute_python,
    'screenshot': cmd_screenshot,
    'export': cmd_export,
    'undo': cmd_undo,
}


# ----------------------------------------------------- main-thread dispatch ---

class _JobHandler(adsk.core.CustomEventHandler):
    def notify(self, args):
        job_id = args.additionalInfo
        with _jobs_lock:
            job = _jobs.get(job_id)
        if not job:
            return
        req = job['request']
        try:
            fn = COMMANDS.get(req.get('command'))
            if not fn:
                raise ValueError('Unknown command: %r' % req.get('command'))
            job['result'] = {'ok': True, 'data': fn(req.get('args', {}) or {})}
        except Exception as e:
            job['result'] = {'ok': False, 'error': '%s: %s' % (type(e).__name__, e),
                             'traceback': traceback.format_exc()}
        finally:
            try:
                adsk.doEvents()
            except Exception:
                pass
            job['done'].set()


def _run_on_main(request):
    job_id = uuid.uuid4().hex
    job = {'request': request, 'done': threading.Event(), 'result': None}
    with _jobs_lock:
        _jobs[job_id] = job
    try:
        app.fireCustomEvent(EVENT_ID, job_id)
        if not job['done'].wait(JOB_TIMEOUT_S):
            return {'ok': False, 'error': 'Timed out waiting for Fusion (busy or modal dialog open?)'}
        return job['result']
    finally:
        with _jobs_lock:
            _jobs.pop(job_id, None)


class _HTTPHandler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, obj):
        body = json.dumps(obj).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.headers.get('X-Bridge-Token') != TOKEN:
            return self._send(403, {'ok': False, 'error': 'bad token'})
        if self.path != '/rpc':
            return self._send(404, {'ok': False, 'error': 'not found'})
        try:
            n = int(self.headers.get('Content-Length', '0'))
            req = json.loads(self.rfile.read(n).decode('utf-8'))
        except Exception as e:
            return self._send(400, {'ok': False, 'error': 'bad json: %s' % e})
        self._send(200, _run_on_main(req))

    def do_GET(self):
        self._send(405, {'ok': False, 'error': 'POST /rpc only'})


# ------------------------------------------------------------- lifecycle ---

def run(context):
    global _server, _server_thread, _custom_event
    try:
        _custom_event = app.registerCustomEvent(EVENT_ID)
        h = _JobHandler()
        _custom_event.add(h)
        _handlers.append(h)

        _server = ThreadingHTTPServer(('127.0.0.1', PORT), _HTTPHandler)
        _server.daemon_threads = True
        _server_thread = threading.Thread(target=_server.serve_forever, daemon=True)
        _server_thread.start()
        app.log('ClaudeBridge listening on 127.0.0.1:%d' % PORT)
    except Exception:
        ui.messageBox('ClaudeBridge failed to start:\n' + traceback.format_exc())


def stop(context):
    global _server, _custom_event
    try:
        if _server:
            _server.shutdown()
            _server.server_close()
            _server = None
        if _custom_event:
            for h in _handlers:
                _custom_event.remove(h)
            _handlers.clear()
            app.unregisterCustomEvent(EVENT_ID)
            _custom_event = None
    except Exception:
        ui.messageBox('ClaudeBridge stop error:\n' + traceback.format_exc())
