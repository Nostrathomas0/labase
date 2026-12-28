import json, re, sys, collections
sys.path.insert(0,'/tmp/g1')
src=open('/tmp/g1/build_q.py').read()
cut=src.index('\ndef small(p, t):')
ns={}; exec(src[:cut], ns)
pages_q={}
for R in ('R1','R2','R3','R4','R5','R6','R7','R8','R9','R10'):
    for title,qs in ns[R]:
        t,n=re.match(r'(\w+) (\d+)\.',title).groups(); pages_q[(t,int(n))]=(title,qs)
from docx import Document
d=Document('/mnt/user-data/outputs/Group1_page_plan.docx')
plan=collections.defaultdict(dict); topic=None; cur=None
for p in d.paragraphs:
    st=p.style.name; tx=p.text.strip()
    if st=='Title':
        m=re.match(r'Topic \d+: (\w+)',tx); topic=m.group(1) if m else None; continue
    if topic and st.startswith('Heading 1') and tx:
        n=int(re.match(r'(\d+)\.',tx).group(1)); cur={'title':re.sub(r'^\d+\.\s*','',tx),'quote':None,'blurb':[],'mode':'pre'}; plan[topic][n]=cur; continue
    if not cur or not tx: continue
    m=re.match(r'(Quote|Blurb(?: \(OK\))?|On the board|O n the board|Sentences|Words|Notes|Questions now):\s*(.*)',tx)
    if m:
        lab=m.group(1)
        if lab=='Quote': cur['quote']=m.group(2); continue
        if lab.startswith('Blurb'): cur['blurb'].append(m.group(2)); cur['mode']='blurb'; continue
        cur['mode']='other'; continue
    if cur['mode']=='pre' and cur['quote'] is None: cur['quote']=tx
    elif cur['mode']=='blurb': cur['blurb'].append(tx)
def gaps(s): return re.sub(r'_{2,}','_____',s.replace(' (gimme)',''))
H="Click (ungraded, horizontal)"
problems=[]
def convert(topic,n,info,qs):
    out=[]
    instr=[{"text":info['title'],"textStyle":"bold","newParagraph":True}]
    if info['quote']: instr.append({"text":info['quote'],"textStyle":"italic","newParagraph":True})
    for b in info['blurb']: instr.append({"text":b,"textStyle":"text","newParagraph":True})
    for kind,stem,sentence,opts in qs:
        if kind.startswith('Click'):
            words=[{"text":o,"feedback":fb,"correct":bool(ok)} for o,ok,fb in opts]
            keys=sorted({o for o,ok,fb in opts if ok})
            bad={o for o,ok,fb in opts if not ok}&set(keys)
            pass
            q={"type":"click","layout":"vertical" if 'vertical' in kind else "horizontal",
               "instructions":instr+[{"text":stem,"textStyle":"italic","newParagraph":True}],"words":words,"keyWords":keys}
            out.insert(0,q)
        elif kind=='Multiple choice':
            out.append({"type":"multipleChoice","question":stem,"options":[o for o,ok,fb in opts],"correctAnswer":[o for o,ok,fb in opts if ok][0]})
        elif kind=='Gap fill':
            out.append({"type":"gapFill","template":gaps(stem),"correctAnswers":[a.strip() for a in opts[0][0].split(' / ')]})
        elif kind=='Word bank':
            o,_,fb=opts[0]
            out.append({"type":"wordBank","paragraph":gaps(stem),"wordBank":[w.strip() for w in fb.replace('Words:','').split(' / ')],"correctAnswers":[a.strip() for a in o.split(' / ')]})
        elif kind.startswith('Sentence builder'):
            o,_,ans=opts[0]; toks=[t.strip() for t in o.split(' / ')]; order=ans.split(' ')
            if sorted(toks)!=sorted(order): problems.append((topic,n,'sb mismatch',toks,order))
            out.append({"type":"sentenceBuilder","tokens":toks,"correctOrder":order})
        elif kind.startswith('Matching'):
            out.append({"type":"matchingPairs","pairs":[{"left":o,"right":fb} for o,ok,fb in opts]})
        elif kind.startswith('Pop Box') and opts[0][2].strip()=='conjugate':
            rows=[]
            for o,_,fb in opts[1:]:
                if o=='Tokens': continue
                parts=[x.strip() for x in fb.split('|')]
                row={"header":o,"blanks":[parts[0]]}
                for kv in parts[1:]:
                    k,v=kv.split('=')
                    row[k]= v=='true' if v in('true','false') else v
                rows.append(row)
            toks=sorted({r['blanks'][0] for r in rows})
            out.append({"type":"popBox","conjugate":True,"columns":["Sentence"],"rows":rows,"tokens":toks})
        elif kind.startswith('Pop Box'):
            cols=None;rows=[];toks=[]
            for o,_,fb in opts:
                if o=='Columns': cols=[c.strip() for c in fb.split('|')]
                elif o=='Tokens': toks=[t.strip() for t in fb.split(', ')]
                else: rows.append({"header":o,"blanks":[b.strip() for b in fb.split('|')]})
            flat=[b for r in rows for b in r['blanks']]
            import random as _r; toks=flat[:]; _r.Random(len(flat)*7+n).shuffle(toks)
            out.append({"type":"popBox","columns":cols,"rows":rows,"tokens":toks})
    if not out or out[0]['type']!='click': problems.append((topic,n,'no click first'))
    return {"title":info['title'],"questions":out}
files={'Nouns':'1Nouns','Determiners':'2Determiners','Possessives':'3Possessives','Adjectives':'4Adjectives'}
import os
os.makedirs('/home/claude/labase/src/data/grammar/G1',exist_ok=True)
for topic,fn in files.items():
    pages=[]
    for n in sorted(plan[topic]):
        if (topic,n) not in pages_q: problems.append((topic,n,'no questions')); continue
        pages.append(convert(topic,n,plan[topic][n],pages_q[(topic,n)][1]))
    json.dump({"id":f"en-grammar-g1-{topic.lower()}","title":topic,"topic":topic,"pages":pages},open(f'/home/claude/labase/src/data/grammar/G1/{fn}.json','w'),indent=1,ensure_ascii=False)
    print(topic,len(pages),'pages',sum(len(p['questions']) for p in pages),'items')
for p in problems: print('PROBLEM',p)
