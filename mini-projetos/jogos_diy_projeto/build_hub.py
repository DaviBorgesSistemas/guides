#!/usr/bin/env python3
"""Gera dist/jogos_diy_guia.html: um hub com uma aba por jogo (cada guia em um <iframe srcdoc>)."""
import pathlib
root = pathlib.Path(__file__).parent
t = (root/'hub_template.html').read_text(encoding='utf-8')
files = {'senet':'senet','ur':'ur','hnef':'hnef','onitama':'onitama','ludo':'ludo',
         'combo':'senet_ur_combo','morris':'morris','tsuro':'tsuro'}
for tab, name in files.items():
    html = (root/'games'/f'{name}_diy_guia.html').read_text(encoding='utf-8')
    esc = html.replace('&','&amp;').replace('"','&quot;')
    t = t.replace('{{SRCDOC_%s}}' % tab, esc)
assert '{{SRCDOC_' not in t
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'jogos_diy_guia.html').write_text(t, encoding='utf-8')
print('OK', len(t), 'bytes,', t.count('<iframe'), 'abas')
