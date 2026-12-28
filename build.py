from pathlib import Path
s=Path('index.html').read_text()
for f in ['model.js','ui.js']:
 s=s.replace('<script src="'+f+'"></script>','<script>'+Path(f).read_text()+'</script>')
Path('dist').mkdir(exist_ok=True)
Path('dist/Foundry.html').write_text(s)
