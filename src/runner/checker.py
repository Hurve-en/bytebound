import ast, contextlib, io, json, traceback
class Output(io.StringIO):
    def write(self, text):
        if self.tell()+len(text)>5000:
            raise ValueError("Too much output. Check your loop.")
        return super().write(text)

def grade(payload):
    q=json.loads(payload)
    source=q['source']
    out=Output()
    try:
        tree=ast.parse(source,'practice.py')
        scope={'tree':tree,'__name__':'__main__'}
        with contextlib.redirect_stdout(out):
            if q.get('setup'):exec(q['setup'],scope)
            exec(compile(tree,'practice.py','exec'),scope)
        got=out.getvalue().rstrip()
        if got!=q['out']:
            line=next((i+1 for i,(a,b) in enumerate(zip(got.splitlines(),q['out'].splitlines())) if a!=b),min(len(got.splitlines()),len(q['out'].splitlines()))+1)
            return [False, got, f'Output differs on line {line}. '+q.get('mistake','Check spaces and capitalization.') if got else 'No output yet. Use print() to display your result.']
        nodes=list(ast.walk(tree))
        if q['rule'] and not any(type(n).__name__ in q['rule'].split('|') for n in nodes):
            return [False,got,'Your output matches. Try again using the technique in the example.']
        for check in q.get('cases',[]):
            call,expected=check
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    value=eval(call,scope)
                if type(value)!=type(expected) or value!=expected:
                    return [False,got,f'{call} should return {expected!r}. Your function returned {value!r}. Check the return statement.']
            except Exception as e:
                return [False,got,f'{call} raised {type(e).__name__} ({e}). Check the input and the function name.']
        if q['test']:
            try:
                ok=eval(q['test'],scope)
            except Exception:
                ok=False
            if not ok:
                return [False,got,'The output matches, but the extra check failed. Check the requested names, types and behavior with different inputs.']
        return [True,got,'']
    except SyntaxError as e:
        return [False,out.getvalue(),f'Line {e.lineno}: {type(e).__name__} — {e.msg}']
    except BaseException as e:
        frames=[f for f in traceback.extract_tb(e.__traceback__) if f.filename=='practice.py']
        where=f'Line {frames[-1].lineno}: ' if frames else ''
        return [False,out.getvalue(),where+type(e).__name__+' — '+str(e)[:300]]
