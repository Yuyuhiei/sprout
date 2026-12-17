#!/usr/bin/env python3
"""Builds index.html (the whole app in one file) from the pieces in src/."""
import datetime, pathlib
src = pathlib.Path(__file__).parent / 'src'
read = lambda n: (src / n).read_text(encoding='utf-8')
engine = read('engine.js').replace("if (typeof module !== 'undefined') module.exports = { MOVES, drawMove };", '')
stamp = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%b %-d, %-I:%M %p')
out = (read('app.html').replace('/*ENGINE*/', engine).replace('/*GUIDE*/', read('guide.js'))
       .replace('/*DEFS*/', read('paint.html')).replace('/*PAINT*/', read('paint.css')).replace('/*BUILD*/', stamp))
(pathlib.Path(__file__).parent / 'index.html').write_text(out, encoding='utf-8')
print('built index.html,', len(out), 'bytes, version', stamp)
