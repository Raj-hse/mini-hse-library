import sys,os
v=sys.argv[1]; stage=sys.argv[2]
s=open('src.html').read()
s=s.replace("const APP_VERSION='0.1', APP_STAGE='TEST';",f"const APP_VERSION='{v}', APP_STAGE='{stage}';")
js=open('node_modules/jszip/dist/jszip.min.js').read()
if stage=='DEMO': s=s.replace("const AUTO_DEMO=false;","const AUTO_DEMO=true;")
s=s.replace('<script>/*JSZIP*/</script>','<script>'+js+'</script>')
s=s.replace('<script>/*PDFJS*/</script>','<script>'+open('node_modules/pdfjs-dist/build/pdf.min.js').read()+'</script>')
s=s.replace('/*PDFW*/',open('node_modules/pdfjs-dist/build/pdf.worker.min.js').read())
s=s.replace('/*GAMESDATA*/',open('games_data.js').read()+'\n'+open('hazq30.js').read()).replace('/*GAMESJS*/',open('games.js').read()).replace('/*FEAT12*/',open('features12.js').read()).replace('/*FEAT13*/',open('search13.js').read()).replace('/*FEAT14*/',open('catalog14.js').read()).replace('/*FEAT15*/',open('fbsdk.js').read()+'\n'+open('access16.js').read()+'\n'+open('journey17.js').read()+'\n'+open('theme23.js').read()+'\n'+open('law24.js').read()+'\n'+open('share25.js').read()+'\n'+open('qrlib.js').read()+'\n'+open('extra28.js').read()+'\n'+open('hazard30.js').read()+'\n'+open('social31.js').read()+'\n'+open('myscene32.js').read()+'\n'+open('hzch35.js').read()+'\n'+open('ask36.js').read()+'\n'+open('askkb37.js').read()+'\n'+open('tcards38.js').read()+'\n'+open('saga39.js').read()+'\n'+open('bulk40.js').read()+'\n'+open('crdbg42.js').read()+'\n'+open('crop43.js').read()+'\n'+open('crsrc44.js').read()+'\n'+open('personal41.js').read()+'\n'+open('tcfix46.js').read())
os.makedirs('dist',exist_ok=True)
name=f"dist/MiniHSE_Library_v{v}_{stage}.html"
open(name,'w').write(s); print(name, len(s))
