import re
from docx import Document
from docx.shared import Pt, RGBColor
exec(open('/tmp/g3/data.py').read())
grey=RGBColor(0x59,0x59,0x59)
d=Document(); d.styles['Normal'].font.name='Arial'; d.styles['Normal'].font.size=Pt(11)
d.add_paragraph('Group 3: page plan',style='Title')
d.add_paragraph('Four topics: Future, Modal verbs, Semi-modals, The Perfect Aspect. Modals of certainty is folded in: will goes to Future, must / can\'t / might / should to Modal verbs, bound to to Semi-modals, and the past modals to two new Perfect pages (14 and 15). American spelling throughout.')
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
topic('Future',FUTURE,True); topic('Modal verbs',MODALS); topic('Semi-modals',SEMI)
topic('The Perfect Aspect',PA)
d.save('/mnt/user-data/outputs/Group3_page_plan.docx')
print(len(FUTURE),len(MODALS),len(SEMI),len(PERFECT))
