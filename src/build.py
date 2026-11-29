t=open('template.html').read()
t=t.replace('__SECTIONS__',open('sections.html').read()).replace('__DATA__',open('data.json').read()).replace('__APP__','\n'.join(open(f).read() for f in ['app1.js','app2.js','app3.js','app4.js','app5.js']))
open('../Nhom05_SanPham.html','w').write(t);print(len(t))
