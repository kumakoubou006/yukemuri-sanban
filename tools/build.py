"""src から1つの index.html を作る。フォントは使う文字だけに縮小して埋め込む"""
import base64,subprocess,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;S=R/'src';rd=lambda p:(S/p).read_text(encoding='utf-8')
names=['index.tmpl.html','style.css','engine.js','host.js','art.js','audio.js','net.js','board.js','app.js'];src={k:rd(k) for k in names}
chars=set(''.join(src.values()))|{chr(c) for c in range(0x20,0x7f)}|{chr(c) for c in range(0x3041,0x3097)}|{chr(c) for c in range(0x30a1,0x30ff)}|set('、。「」・ー!?…〜−+×→々')
(R/'build').mkdir(exist_ok=True);(R/'build/chars.txt').write_text(''.join(sorted(c for c in chars if ord(c)>31)),encoding='utf-8')
F=R/'node_modules/@expo-google-fonts';css=''
for fam,f in [('YDisp','potta-one/400Regular/PottaOne_400Regular.ttf'),('YBody','zen-kaku-gothic-new/700Bold/ZenKakuGothicNew_700Bold.ttf')]:
    o=R/'build'/(fam+'.woff2');subprocess.run(['pyftsubset',str(F/f),'--text-file='+str(R/'build/chars.txt'),'--flavor=woff2','--output-file='+str(o),'--layout-features=kern,palt'],check=True)
    b=o.read_bytes();print(fam,len(b)//1024,'KB');css+='@font-face{font-family:"%s";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}'%(fam,base64.b64encode(b).decode())
def mini(code,loader='js'):
    return subprocess.run([str(R/'node_modules/.bin/esbuild'),'--minify-whitespace','--minify-syntax','--charset=utf8','--loader='+loader],input=code.encode(),capture_output=True,check=True).stdout.decode().replace('</script','<\\/script')
subprocess.run([str(R/'node_modules/.bin/esbuild'),str(S/'trystero-entry.js'),'--bundle','--minify','--format=iife','--target=es2022','--charset=ascii','--legal-comments=none','--log-level=error','--outfile='+str(R/'build/trystero.js')],check=True)
h=src['index.tmpl.html']
for tag,val in {'/*FONTS*/':css,'/*CSS*/':mini(src['style.css'],'css'),'/*TRYSTERO*/':'/* Trystero (MIT) (c) Dan Motzenbecker / @noble/secp256k1 (MIT) (c) Paul Miller */'+(R/'build/trystero.js').read_text().replace('</script','<\\/script'),'/*ENGINE*/':mini(src['engine.js']),'/*HOST*/':mini(src['host.js']),'/*ART*/':mini(src['art.js']),'/*AUDIO*/':mini(src['audio.js']),'/*BOARD*/':mini(src['board.js']),'/*NET*/':mini(src['net.js']),'/*APP*/':mini(src['app.js'])}.items():
    assert tag in h,tag;h=h.replace(tag,val,1)
(R/'index.html').write_text(h,encoding='utf-8');print('index.html',len(h.encode())//1024,'KB')
