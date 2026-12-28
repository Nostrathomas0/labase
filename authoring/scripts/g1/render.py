order={'Determiners 1. Intro':[1,3,4,0,2],'Possessives 1. Intro':[0,2,3,4,1],'Adjectives 1. Intro':[0,3,1,4,2]}
Q=[(p,[qs[i] for i in order[p]] if p in order else qs) for p,qs in Q]
d = Document()
d.styles['Normal'].font.name = 'Arial'; d.styles['Normal'].font.size = Pt(11)
d.add_heading('Group 1 questions: round 1', 0)
d.add_paragraph('The first page of each topic. Every page opens with the ungraded click. Multiple choice: 1 correct, 2 near distractors, 1 quick rule-out; each option’s role is in grey so you can check it. The other types vary in order.')
def small(p, t, col=grey):
    r = p.add_run(t); r.font.size = Pt(9); r.font.color.rgb = col; return r
for page, qs in Q:
    d.add_heading(page, 1)
    for n, (kind, stem, sentence, opts) in enumerate(qs, 1):
        p = d.add_paragraph(); r = p.add_run(f'{n}. {kind}' + (' (ungraded, horizontal)' if kind=='Click' else '')); r.bold = True
        d.add_paragraph(stem)
        if sentence: p = d.add_paragraph(); p.add_run(sentence).italic = True
        for o, ok, fb in opts:
            p = d.add_paragraph(style='List Bullet')
            if kind == 'Matching pairs':
                p.add_run(f'{o}  —  {fb}')
            elif kind in ('Sentence builder', 'Word bank'):
                if fb.startswith('Words:'):
                    small(p, fb + '   Answer: ', grey); p.add_run(o)
                else:
                    small(p, 'Words: ' + o + '   Answer: '); p.add_run(fb)
            elif kind == 'Gap fill':
                small(p, 'Answers: '); p.add_run(o)
            else:
                r = p.add_run(o + (' ✓' if ok else ''));
                if ok: r.bold = True; r.font.color.rgb = green
                if fb: small(p, '   ' + fb)
d.save('/mnt/user-data/outputs/Group1_questions_round1.docx')
