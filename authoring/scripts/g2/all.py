import re
exec(open('/tmp/g2/lib.py').read())
pages=[]
for f,var in [('r1','G2R1'),('r2','G2R2'),('r3','G2R3'),('r4','G2R4'),('r5','G2R5'),('r6','G2R6'),('r7','G2R7'),('r8','G2R8'),('r9','R')]:
    src=open(f'/tmp/g2/{f}.py').read()
    src=src.split("\nbuild(")[0]
    ns={}; exec(src, ns); pages+=ns[var]
order=['Auxiliaries','The Continuous Aspect','Clauses','Adverbs']
def key(p):
    m=re.match(r'(.+?) (\d+)\.',p[0]); return (order.index(m.group(1)), int(m.group(2)))
pages.sort(key=key)
build('Group 2 questions: all pages','Every page of Group 2, topic by topic. Pages 1–4 use the base components; premium starts at page 5.', pages, '/mnt/user-data/outputs/Group2_questions_all.docx', [0,0,0,0])
print(len(pages),'pages', sum(len(q) for _,q in pages),'items')
