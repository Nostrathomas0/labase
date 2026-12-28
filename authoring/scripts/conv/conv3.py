import json, re, os
src=open('/tmp/conv/convert.py').read()
exec(src[src.index('def gaps(s)'):src.index("files={'Nouns'")])
ns={}; exec(open('/tmp/g3q/r1.py').read().split("\nbuild(")[0], ns)
pq={}
for title,qs in ns['G3']:
    m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
for f,var in [('/tmp/g3p/future.py','F'),('/tmp/g3p/modals.py','M'),('/tmp/g3p/semi.py','S'),('/tmp/g3p/perfect.py','P')]:
    ns2={}; exec(open(f).read().split("\nbuild(")[0], ns2)
    for title,qs in ns2[var]:
        m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
pl={}; exec(open('/tmp/g3/data.py').read(), pl)
files=[('Future','FUTURE','1Future','future'),('Modal verbs','MODALS','2Modals','modals'),('Semi-modals','SEMI','3SemiModals','semi-modals'),('The Perfect Aspect','PA','4Perfect','perfect')]
os.makedirs('src/data/grammar/G3',exist_ok=True)
for topic,var,fn,slug in files:
    pages=[]
    for i,row in enumerate(pl[var],1):
        if (topic,i) not in pq: continue
        info={'title':row[0],'quote':row[1] or None,'blurb':[p.strip() for p in re.split(r'\n\s*\n',row[2]) if p.strip()]}
        pages.append(convert(topic,i,info,pq[(topic,i)]))
    json.dump({"id":f"en-grammar-g3-{slug}","title":topic,"topic":topic,"pages":pages},open(f'src/data/grammar/G3/{fn}.json','w'),indent=1,ensure_ascii=False)
    print(topic,len(pages),'pages',sum(len(p['questions']) for p in pages),'items')
print('PROBLEMS',problems)
