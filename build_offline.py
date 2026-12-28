"""Rebuild the offline cache from the fixed list of public lesson assets."""
import hashlib, json, mimetypes, re
from pathlib import Path
from os import chdir
chdir(Path(__file__).resolve().parent)
worker = Path('sw.js')
text = worker.read_text()
paths = json.loads(text.split('const paths=', 1)[1].split(';', 1)[0])
data = bytearray()
index = []
for path in paths:
    assert re.fullmatch(r'(voice/[abc][0-9]\.wav|listen-[1-4]\.wav|[a-z]+\.(?:js|css|html)|icon-(?:192|512)\.png|app\.webmanifest)',path)
    body = Path(path).read_bytes()
    mime = {'.wav':'audio/wav','.js':'text/javascript','.webmanifest':'application/manifest+json'}.get(Path(path).suffix, mimetypes.guess_type(path)[0])
    index.append([len(data),len(body),mime])
    data.extend(body)
digest = hashlib.sha256(data).hexdigest()
Path('lessons.pack').write_bytes(data)
worker.write_text(text.split('// BEGIN PACK')[0]+'// BEGIN PACK\nconst digest='+json.dumps(digest)+';\nconst files='+json.dumps(index,indent=1)+';\n// END PACK'+text.split('// END PACK',1)[1])
