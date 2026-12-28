from docx import Document
from docx.shared import Pt, RGBColor
grey = RGBColor(0x59, 0x59, 0x59); green = RGBColor(0x1E, 0x7B, 0x34)

H = "Click (ungraded, horizontal)"; V = "Click (ungraded, vertical)"
MC = "Multiple choice"; GF = "Gap fill"; WB = "Word bank"
PB = "Pop Box (premium)"; SB = "Sentence builder (premium)"; MP = "Matching pairs (premium)"

def small(p, t):
    r = p.add_run(t); r.font.size = Pt(9); r.font.color.rgb = grey
CYC=[2,1,3,1,0,3,2,1]
def place(opts, k):
    if any(o[1] for o in opts):
        c=[o for o in opts if o[1]][0]; rest=[o for o in opts if not o[1]]
        if opts.index(c)!=0: return opts
        rest.insert(min(CYC[k%len(CYC)],len(rest)),c); return rest
    return opts
def build(title, intro, Q, path, seq=None, premium=False):
    global CYC
    if seq: CYC=seq
    k=0
    d = Document(); d.styles['Normal'].font.name = 'Arial'; d.styles['Normal'].font.size = Pt(11)
    d.add_heading(title, 0); d.add_paragraph(intro)
    if premium: d.add_paragraph('Premium from here: Pop Box, Sentence builder and Matching pairs join the base four, and multiple choice has no rule-out.')
    for page, qs in Q:
        d.add_heading(page, 1)
        for n, (kind, stem, sentence, opts) in enumerate(qs, 1):
            if kind == MC: opts = place(opts, k); k += 1
            p = d.add_paragraph(); p.add_run(f'{n}. {kind}').bold = True
            d.add_paragraph(stem)
            for o, ok, fb in opts:
                p = d.add_paragraph(style='List Bullet')
                if kind == WB: small(p, fb + '   Answer: '); p.add_run(o)
                elif kind == SB: small(p, 'Words: ' + o + '   Answer: '); p.add_run(fb)
                elif kind == MP: p.add_run(f'{o}  —  {fb}')
                elif kind == PB: small(p, o + ': ') if o in ('Columns','Tokens') else p.add_run(o + ': ').bold; p.add_run(fb)
                elif kind == GF: small(p, 'Answers: '); p.add_run(o)
                else:
                    r = p.add_run(o + (' ✓' if ok else ''))
                    if ok: r.bold = True; r.font.color.rgb = green
                    if fb: small(p, '   ' + fb)
    d.save(path)
