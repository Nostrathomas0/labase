import json, re
src=open('/tmp/conv/convert.py').read()
exec(src[src.index('def gaps(s)'):src.index("files={'Nouns'")])
ns={}; exec(open('/tmp/p2/q.py').read().split("\nbuild(")[0], ns)
pq={}
for title,qs in ns['Q']:
    m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
pl={}; exec(open('/tmp/p2/data.py').read(), pl)
for topic,var,fn,slug in [('Linking','LINK','5Linking','linking'),('Prepositions','PREP','6Prepositions','prepositions')]:
    pages=[]
    for i,row in enumerate(pl[var],1):
        info={'title':row[0],'quote':row[1] or None,'blurb':[p.strip() for p in re.split(r'\n\s*\n',row[2]) if p.strip()]}
        pages.append(convert(topic,i,info,pq[(topic,i)]))
    json.dump({"id":f"en-grammar-g2-{slug}","title":topic,"topic":topic,"pages":pages},open(f'src/data/grammar/G2/{fn}.json','w'),indent=1,ensure_ascii=False)
    print(topic,len(pages),'pages',sum(len(p['questions']) for p in pages))
print('PROBLEMS',problems)
