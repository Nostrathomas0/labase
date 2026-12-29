import re
from docx import Document
from docx.shared import Pt, RGBColor
exec(open('/tmp/p2/data.py').read())
grey=RGBColor(0x59,0x59,0x59)
d=Document(); d.styles['Normal'].font.name='Arial'; d.styles['Normal'].font.size=Pt(11)
d.add_paragraph('Group 2 premium topics: Linking and Prepositions',style='Title')
d.add_paragraph('Two premium topics for Group 2, merged as agreed: Linking 6 pages (from 11), Prepositions 7 (from 9). Blurbs from the book, examples moved to the board. American spelling.')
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
topic('Linking',LINK,True); topic('Prepositions',PREP)
d.save('/mnt/user-data/outputs/Group2_premium_page_plan.docx')
