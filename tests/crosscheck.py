"""So khớp số liệu JS (tests/js_results.json do test.mjs xuất) với Python (outputs/python_reference.json)."""
import json, numpy as np, sys
py = json.load(open('outputs/python_reference.json')); js = json.load(open('tests/js_results.json')); bad = []
for k in ['lin','poly','loglin','holt','mlp','multi']:
    for m in ['MAE','RMSE','R2','MAPE']:
        a, b = py['metrics'][k][m], js['EV'][k][m]
        if abs(a-b) > 1e-6*max(1,abs(a)): bad.append((k,m,a,b))
assert py['km_lab'] == js['km']['lab'], 'kmeans'
assert np.abs(np.array(py['corr'])-np.array(js['corr'])).max() < 1e-9, 'corr'
fj = dict(js['fc'])
for k in ['holt','poly','lin','loglin','mlp']:
    assert np.abs(np.array(py['forecast'][k])-np.array(fj[k])).max() < 1e-6, k
print('OK — JS khớp Python' if not bad else bad); sys.exit(1 if bad else 0)
