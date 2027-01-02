"""Builds src/data/placement/levelTest.json: 40 multiple-choice questions, 10 per group,
spread across the group's topics, taken from the book itself (gap sentences only, so each
question stands alone). Re-run after editing lessons: python3 authoring/scripts/build_level_test.py"""
import json,re,random,glob,os
random.seed(2027)
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cat=open(f'{root}/src/catalogue/catalogue.js').read()
topics=[]
for m in re.finditer(r"level: '(G\d)', slug: '([^']+)', title: '((?:[^'\\]|\\.)*)'.*?import\('../data/grammar/(G\d/[^']+)\.json'\)",cat,re.S):
    topics.append(dict(group=m.group(1),slug=m.group(2),title=m.group(3).replace("\\'","'"),file=m.group(4)))
# Teacher's replacements: book question -> level-test version (kept through rebuilds)
REPLACE={
  "The door was jammed, but we ___ get out.": dict(
    question="The door is jammed. We won't ___ get out until someone comes.",
    options=['could','can','might','be able to'], correctAnswer='be able to'),
  "I've ___ work late every night this week.": dict(
    question="The door is jammed. We won't ___ get out until someone comes.",
    options=['could','can','might','be able to'], correctAnswer='be able to'),
  # past modals (judging the past): modal + have + V3
  "I hope I ___ come to your wedding.": dict(
    question="She ___ seen us. She waved.",
    options=['must have','must','had to','must had'], correctAnswer='must have',
    topic='perfect', topicTitle='The Perfect Aspect', page=14),
}
out=[]
for g in ['G1','G2','G3','G4']:
    ts=[t for t in topics if t['group']==g]
    pools=[]
    for t in ts:
        d=json.load(open(f"{root}/src/data/grammar/{t['file']}.json"))
        pool=[]
        for pi,p in enumerate(d['pages'],1):
            for q in p['questions']:
                if q.get('type')!='multipleChoice': continue
                qs=q.get('question','')
                if '___' not in qs or not (15<=len(qs)<=130): continue
                opts=q.get('options') or []
                if q.get('correctAnswer') not in opts or not 3<=len(opts)<=4: continue
                if re.search(r'\b(board|above|below|this page|the picture|blurb)\b',qs,re.I): continue
                pool.append(dict(group=g,topic=t['slug'],topicTitle=t['title'],page=pi,question=qs,options=opts,correctAnswer=q['correctAnswer']))
        random.shuffle(pool)
        # prefer later (harder) pages first
        pool.sort(key=lambda x:-x['page'])
        pools.append(pool)
    picked=[]; i=0
    while len(picked)<10 and any(pools):
        p=pools[i%len(pools)]
        if p: picked.append(p.pop(random.randrange(min(3,len(p)))))
        i+=1
    for k,q in enumerate(picked):
        q['id']=f"{g}-{k+1:02d}"
        q.update(REPLACE.get(q['question'],{}))
    out+=picked
json.dump({"version":1,"perGroup":10,"questions":out},open(f'{root}/src/data/placement/levelTest.json','w'),indent=1,ensure_ascii=False)
from collections import Counter
print(len(out),Counter(q['group'] for q in out))

# Ladder summary for the home page: every topic with its page count, in book order
prog={m.group(1):m.group(2) for m in re.finditer(r"slug: '([^']+)'.*?progress: \{ level: 'G\d', topic: '([^']+)' \}",cat,re.S)}
ladder=[]
for t in topics:
    d=json.load(open(f"{root}/src/data/grammar/{t['file']}.json"))
    ladder.append(dict(group=t['group'],slug=t['slug'],title=t['title'],pages=len(d['pages']),progressTopic=prog.get(t['slug'],t['slug'])))
json.dump(ladder,open(f'{root}/src/data/placement/ladder.json','w'),indent=1,ensure_ascii=False)
print('ladder',len(ladder),sum(x['pages'] for x in ladder),[x['slug'] for x in ladder if x['progressTopic']!=x['slug']])
