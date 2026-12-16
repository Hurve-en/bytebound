import ast
import contextlib
import io
import json
import traceback
import sys


class Output(io.StringIO):
    def __init__(self):
        super().__init__()
        self.bindings = {}
        self.line = None

    def observe_print(self, *args, **kwargs):
        # Snapshot at print time, including bindings inside a learner's function.
        frame = sys._getframe(1)
        if not self.tell():
            self.line = frame.f_lineno
            self.bindings = {**frame.f_globals, **frame.f_locals}
        print(*args, **kwargs)

    def write(self, text):
        if self.tell() + len(text) > 5000:
            raise ValueError("Too much output. Check your loop.")
        return super().write(text)


def check_behavior(q, tree, scope, bindings):
    nodes = list(ast.walk(tree))
    rules = q.get("rule", "").split("|")
    if q.get("rule") and not any(type(n).__name__ in rules for n in nodes):
        if "Assign" in rules:
            return "Your output matches. Assign the value to a variable and print it. Any variable name works."
        if rules == ["Lambda"]:
            return "Your output matches. Assign a lambda to a variable and call it."
        return "Your output matches. " + q.get("mistake", "Check the required technique.")
    for call, expected in q.get("cases", []):
        try:
            value = eval(call, scope)
            # JSON transport loses the distinction between 4 and 4.0.
            numeric = q.get("numericResult") and type(value) in (float, int) and type(expected) in (float, int)
            if not (value == expected if numeric else matches(value, expected)):
                return f"{call} should return {expected!r}. Check the return value and type."
        except Exception as e:
            return f"{call} raised {type(e).__name__} ({e}). Check the function name and parameters."
    if q.get("test"):
        try:
            if eval(q["test"], {**scope, "tree": tree}):
                return
        except Exception:
            pass
        return "The output matches. Check the required interface and try another input."
    if bindings:
        return check_binding(q, nodes, bindings)


def grade(payload):
    q = json.loads(payload)
    out = Output()
    try:
        tree = ast.parse(q["source"], "practice.py")
        scope = {"__name__": "__main__"}
        has_binding = any(q.get(k) for k in ("valueType", "lambdaCases", "instanceClass"))
        if has_binding:
            scope["print"] = out.observe_print
        with contextlib.redirect_stdout(out):
            if q.get("setup"):
                exec(q["setup"], scope)
            exec(compile(tree, "practice.py", "exec"), scope)
        got = out.getvalue().rstrip()
        if got != q["out"]:
            if not got:
                return [False, got, "No output yet. Use print() to display your result."]
            actual, expected = got.splitlines(), q["out"].splitlines()
            line = next((i for i, (a, b) in enumerate(zip(actual, expected), 1) if a != b),
                        min(len(actual), len(expected)) + 1)
            return [False, got, f"Output differs on line {line}. " + q.get("mistake", "Check spacing.")]
        with contextlib.redirect_stdout(Output()):
            error = check_behavior(q, tree, scope, out if has_binding else None)
        return [not error, got, error or ""]
    except SyntaxError as e:
        return [False, out.getvalue(), f"Line {e.lineno}: {type(e).__name__} — {e.msg}"]
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "practice.py"]
        line = f"Line {frames[-1].lineno}: " if frames else ""
        return [False, out.getvalue(), f"{line}{type(e).__name__}: {e}"[:300]]
