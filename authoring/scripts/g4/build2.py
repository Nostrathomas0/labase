import re
from docx import Document
from docx.shared import Pt, RGBColor
exec(open('/tmp/g4/data2.py').read()); exec(open('/tmp/g4/cond.py').read())
grey=RGBColor(0x59,0x59,0x59)
d=Document(); d.styles['Normal'].font.name='Arial'; d.styles['Normal'].font.size=Pt(11)
d.add_paragraph('Group 4: page plan',style='Title')
d.add_paragraph('Four topics: Participles (5), Gerunds & infinitives (11), Phrasal verbs (20), Conditionals (20). Pages renumbered after your merges. Pages 1 to 4 of each are free; premium starts at page 5. American spelling throughout.')
d.add_paragraph('Quotes: 52, mostly one short clause, about one in five longer. Linguistics, pop and internet, songs (all from before 1929), literature and six religious sources; 2 political lines (under 4 percent). Phrasal verbs pages 5 to 16 are the proposed semantic pages, and 19 is a new syntax page with a tree.')
d.add_paragraph('Your edits are kept as written. Where a sentence was broken I fixed only obvious slips and put a suggested version in the notes.')
def add_md(p,text,size=None,color=None):
    for part in re.split(r'(~~.+?~~)',text):
        if not part: continue
        r=p.add_run(part.strip('~'))
        if part.startswith('~~'): r.font.strike=True
        if size: r.font.size=Pt(size)
        if color: r.font.color.rgb=color
def topic(name, rows, first=False):
    h=d.add_paragraph(f'{name}',style='Title')
    if not first: h.paragraph_format.page_break_before=True
    for i,(t,q,b,board,sent,words,notes,qn) in enumerate(rows,1):
        d.add_heading(f'{i}. {t}',1)
        if q:
            p=d.add_paragraph(); r=p.add_run(q); r.italic=True
        p=d.add_paragraph(); p.add_run('Blurb: ').bold=True
        for k,para in enumerate(b.split('\n\n')):
            if k: p=d.add_paragraph()
            add_md(p,para)
        for lab,val in (('On the board',board),('Sentences',sent),('Words',words),('Notes',notes),('Questions now',qn)):
            p=d.add_paragraph(); r=p.add_run(lab+': '); r.bold=True; r.font.size=Pt(9); r.font.color.rgb=grey
            add_md(p,val,9,grey)
topic('Participles',PART,True); topic('Gerunds & infinitives',GI); topic('Phrasal verbs',PV)
topic('Conditionals',COND)
d.save('/mnt/user-data/outputs/Group4_page_plan.docx')
