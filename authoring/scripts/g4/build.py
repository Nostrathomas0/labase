import re
from docx import Document
from docx.shared import Pt, RGBColor
exec(open('/tmp/g4/data.py').read())
grey=RGBColor(0x59,0x59,0x59)
d=Document(); d.styles['Normal'].font.name='Arial'; d.styles['Normal'].font.size=Pt(11)
d.add_paragraph('Group 4: page plan',style='Title')
d.add_paragraph('Four topics: Participles, Gerunds & infinitives, Phrasal verbs, Conditionals. Pages 1 to 4 of each are free; premium starts at page 5. Blurbs come from the book, with examples moved to the board and sentences, and the rules applied. American spelling throughout.')
d.add_paragraph('Flags across the group: Passive, Prepositions, Causatives and Reported speech have no topic yet, so pointers to them are cut and passive is reworded. Conditionals 11 lost should have, which lives in Perfect 15. Perfect 20 (event, reference and speech time) is still on the Recycling sheet for the advanced verb-chain topic; it is not in this group.')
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
        p=d.add_paragraph(); p.add_run('Blurb: ').bold=True; add_md(p,b)
        for lab,val in (('On the board',board),('Sentences',sent),('Words',words),('Notes',notes),('Questions now',qn)):
            p=d.add_paragraph(); r=p.add_run(lab+': '); r.bold=True; r.font.size=Pt(9); r.font.color.rgb=grey
            add_md(p,val,9,grey)
topic('Participles',PART,True); topic('Gerunds & infinitives',GI); topic('Phrasal verbs',PV)
topic('Conditionals',COND)
d.save('/mnt/user-data/outputs/Group4_page_plan.docx')
