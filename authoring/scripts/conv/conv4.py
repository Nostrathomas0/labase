import json, re, os
src=open('/tmp/conv/convert.py').read()
exec(src[src.index('def gaps(s)'):src.index("files={'Nouns'")])
ns={}; exec(open('/tmp/g4q/r1.py').read().split("\nbuild(")[0], ns)
pq={}
for title,qs in ns['G4']:
    m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
ns2={}; exec(open('/tmp/g4p_gi.py').read().split("\nbuild(")[0], ns2)
for title,qs in ns2['G']:
    m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
ns3={}; exec(open('/tmp/g4p_pc.py').read().split("\nnote=")[0], ns3)
for title,qs in ns3['PV']+ns3['CD']:
    m=re.match(r'(.+?) (\d+)\.',title); pq[(m.group(1),int(m.group(2)))]=qs
pl={}; exec(open('/tmp/g4/data2.py').read(), pl); exec(open('/tmp/g4/cond.py').read(), pl)
files=[('Participles','PART','1Participles','participles'),('Gerunds & infinitives','GI','2GerundsInfinitives','gerunds-infinitives'),('Phrasal verbs','PV','3PhrasalVerbs','phrasal-verbs'),('Conditionals','COND','4Conditionals','conditionals')]
os.makedirs('src/data/grammar/G4',exist_ok=True)
for topic,var,fn,slug in files:
    pages=[]
    for i,row in enumerate(pl[var],1):
        if (topic,i) not in pq: continue
        info={'title':row[0],'quote':row[1] or None,'blurb':[p.strip() for p in re.split(r'\n\s*\n',row[2]) if p.strip()]}
        pages.append(convert(topic,i,info,pq[(topic,i)]))
    json.dump({"id":f"en-grammar-g4-{slug}","title":topic,"topic":topic,"pages":pages},open(f'src/data/grammar/G4/{fn}.json','w'),indent=1,ensure_ascii=False)
    print(topic,len(pages),'pages',sum(len(p['questions']) for p in pages),'items')
print('PROBLEMS',problems)
