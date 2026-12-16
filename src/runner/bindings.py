import ast


def matches(actual, expected):
    """Check nested JSON results without treating integer flags as Booleans."""
    if type(actual) is not type(expected):
        return False
    if isinstance(expected, list):
        return len(actual) == len(expected) and all(
            matches(a, b) for a, b in zip(actual, expected)
        )
    if isinstance(expected, dict):
        return actual.keys() == expected.keys() and all(
            matches(actual[k], v) for k, v in expected.items()
        )
    return actual == expected


def check_binding(q, nodes, output):
    """Check learner-chosen bindings without requiring the reference spelling."""
    scope = output.bindings
    assigned = {n.id for n in nodes if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
    # Only the executed print site can supply evidence. An unrelated print in
    # an unreachable branch must not count. Accept aliases of the same printer.
    calls = [
        n for n in nodes if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
        and n.lineno <= output.line <= n.end_lineno
        and getattr(scope.get(n.func.id), "__self__", None) is output
    ]
    used = {n.id for call in calls for arg in call.args for n in ast.walk(arg) if isinstance(n, ast.Name)}
    # Allow an intermediate result, e.g. result = double(3); print(result).
    for node in (reversed(nodes) if not q.get("valueType") else ()):
        if isinstance(node, (ast.Assign, ast.AnnAssign)) and node.value:
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            if any(isinstance(t, ast.Name) and t.id in used for t in targets):
                used.update(n.id for n in ast.walk(node.value) if isinstance(n, ast.Name))
    values = [scope[k] for k in scope.keys() & assigned & used]
    if q.get("valueType"):
        kind = q["valueType"]
        required = {"int": int, "float": float, "str": str, "bool": bool, "NoneType": type(None)}
        if not any(type(v) is required[kind] and str(v) == q["out"] for v in values):
            return f"The output matches. Store and use the expected value as {kind}. Choose any variable name."
    if q.get("instanceClass"):
        cls = scope.get(q["instanceClass"])
        if not isinstance(cls, type) or not any(
            isinstance(v, cls) and getattr(v, "done", None) is (q["out"] == "True") for v in values
        ):
            return "The output matches. Create a Task instance and print its Boolean done attribute."
    if q.get("lambdaCases"):
        for fn in values:
            if not callable(fn) or getattr(fn, "__name__", "") != "<lambda>":
                continue
            try:
                if all(matches(fn(*case["args"]), case["expected"]) for case in q["lambdaCases"]):
                    return
            except Exception:
                continue
        return "The output matches. Check your lambda on other inputs and verify its return type."
