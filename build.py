from pathlib import Path
import base64,zipfile
files=['tooth.png','smile.png','logo.png','mont0.ttf','mont1.ttf']
def read(f): return Path(f).read_text('utf-8-sig')
html=read('index.html').replace('<script src="app.js?v=crew1"></script>','<script>'+read('app.js')+'</script>')
for f in files:
    mime='image/png' if f.endswith('png') else 'font/ttf'
    html=html.replace(f,'data:'+mime+';base64,'+base64.b64encode(Path(f).read_bytes()).decode())
Path('Podmoskovie.html').write_text(html+'<!--'+read('Montserrat-OFL.txt')+'-->','utf8')
with zipfile.ZipFile('Podmoskovie-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in files+['index.html','app.js','Montserrat-OFL.txt','build.py']:z.write(f)

