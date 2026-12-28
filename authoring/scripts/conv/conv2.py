import json, re, os
src=open('/tmp/conv/convert.py').read()
fstart=src.index('def gaps(s)'); fend=src.index("files={'Nouns'")
funcs=src[fstart:fend]
problems=[]
exec(funcs)
pages_q={}
for f,var in [('r1','G2R1'),('r2','G2R2'),('r3','G2R3'),('r4','G2R4'),('r5','G2R5'),('r6','G2R6'),('r7','G2R7'),('r8','G2R8'),('r9','R')]:
    s=open(f'/tmp/g2/{f}.py').read().split("\nbuild(")[0]
    ns={}; exec(s, ns)
    for title,qs in ns[var]:
        m=re.match(r'(.+?) (\d+)\.',title); pages_q[(m.group(1),int(m.group(2)))]=qs
blurbs=json.load(open('/tmp/conv/g2_blurbs.json'))
files={'Auxiliaries':('1Auxiliaries','auxiliaries'),'The Continuous Aspect':('2Continuous','continuous'),'Clauses':('3Clauses','clauses'),'Adverbs':('4Adverbs','adverbs')}
os.makedirs('/home/claude/labase/src/data/grammar/G2',exist_ok=True)
for topic,(fn,slug) in files.items():
    pages=[]
    for n in sorted(int(k) for k in blurbs[topic]):
        b=blurbs[topic][str(n)]
        if (topic,n) not in pages_q: problems.append((topic,n,'no questions')); continue
        info={'title':b['title'],'quote':None,'blurb':b['paras']}
        pages.append(convert(topic,n,info,pages_q[(topic,n)]))
    json.dump({"id":f"en-grammar-g2-{slug}","title":topic,"topic":topic,"pages":pages},open(f'/home/claude/labase/src/data/grammar/G2/{fn}.json','w'),indent=1,ensure_ascii=False)
    print(topic,len(pages),'pages',sum(len(p['questions']) for p in pages),'items')
for p in problems: print('PROBLEM',p)
