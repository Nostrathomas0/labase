from docx import Document
from docx.shared import Pt, RGBColor
grey = RGBColor(0x59, 0x59, 0x59)
green = RGBColor(0x1E, 0x7B, 0x34)

Q = [
 ("Nouns 1. Intro", [
  ("Click", "Click the nouns.",
   "Maria left her keys in the car at the station.",
   [("Maria", True, "A name: a noun for a person."), ("left", False, "An action, not a person, thing or place."),
    ("her", False, "It tells you whose keys, but it isn't the thing itself."), ("keys", True, "Things: a noun."),
    ("in", False, "It shows where."), ("the", False, "A little word before a noun."), ("car", True, "A thing: a noun."),
    ("at", False, "It shows where."), ("the", False, "A little word before a noun."), ("station", True, "A place: a noun.")]),
  ("Multiple choice", "Anna and I are late. You text your teacher: \"___ are on the bus.\"", None,
   [("We", True, "correct"), ("They", False, "near: right number, but you're in the group"),
    ("Us", False, "near: right people, wrong form for the start of a sentence"), ("It", False, "rule-out: not a person")]),
  ("Matching pairs", "Match each pronoun to who it's for.", None,
   [("I", None, "the speaker"), ("you", None, "the person you're talking to"), ("we", None, "the speaker and other people"),
    ("they", None, "a group of people or things"), ("it", None, "one object or animal")]),
  ("Gap fill", "My sister and I love this café. ___ come here every Sunday.", None, [("We", True, "")]),
  ("Sentence builder", "Put the words in order.", None, [("live / big / they / a / in / house", None, "They live in a big house.")]),
 ]),
 ("Determiners 1. Intro", [
  ("Multiple choice", "Which sentence is correct?", None,
   [("I need advice.", True, "correct: advice is uncountable, so it stands alone"), ("I need an advice.", False, "near: sounds right, but advice can't be counted"),
    ("I need advices.", False, "near: right for the wrong reason, advice has no plural"), ("I need the.", False, "rule-out: no noun")]),
  ("Click", "Click the determiners.",
   "Paris has the best bread, so buy a baguette and some cheese.",
   [("Paris", False, "A name: it stands alone."), ("has", False, "An action."), ("the", True, "An article: the most common determiner."),
    ("best", False, "It describes the bread."), ("bread,", False, "The noun."), ("so", False, "It joins two ideas."),
    ("buy", False, "An action."), ("a", True, "An article."), ("baguette", False, "The noun."), ("and", False, "It joins two nouns."),
    ("some", True, "A determiner of amount."), ("cheese.", False, "The noun.")]),
  ("Gap fill", "Can you pass me ___ salt, please?", None, [("the", True, "")]),
  ("Word bank", "There's ___ cat in ___ garden. It's sleeping in ___ sun.", None,
   [("a / the / the", None, "Words: a / the / the / an")]),
  ("Sentence builder", "Put the words in order.", None, [("of / both / apples / the / ate / I", None, "I ate both of the apples.")]),
 ]),
 ("Possessives 1. Intro", [
  ("Click", "Click the words that show who owns something.",
   "Tom's sister borrowed my bike and the keys of the house.",
   [("Tom's", True, "Yes: 's on the owner's name."), ("sister", False, "The person who belongs to Tom."),
    ("borrowed", False, "An action."), ("my", True, "Yes: a possessive form of I."), ("bike", False, "The thing owned."),
    ("and", False, "It joins two things."), ("the", False, "An article."), ("keys", False, "The things owned."),
    ("of", True, "Yes: the thing, then of, then the owner."), ("the", False, "An article."), ("house.", False, "The owner here.")]),
  ("Multiple choice", "This flat belongs to Sarah and Tom. It's ___ flat.", None,
   [("their", True, "correct"), ("theirs", False, "near: right owners, but no noun can follow it"),
    ("her", False, "near: right for Sarah alone"), ("we", False, "rule-out: not a possessive")]),
  ("Matching pairs", "Match each owner to its possessive.", None,
   [("Tom", None, "Tom's"), ("I", None, "my"), ("we", None, "our"), ("they", None, "their"), ("she", None, "her")]),
  ("Gap fill", "The end ___ the film was sad.", None, [("of", True, "")]),
  ("Sentence builder", "Put the words in order.", None, [("car / their / is / this", None, "This is their car.")]),
 ]),
 ("Adjectives 1. Intro", [
  ("Click", "Click the adjectives.",
   "It was a cold, windy night, and the old house felt empty.",
   [("It", False, "A pronoun."), ("was", False, "A verb."), ("a", False, "An article."), ("cold,", True, "Describes the night."),
    ("windy", True, "Describes the night: wind + -y."), ("night,", False, "The noun."), ("and", False, "It joins two ideas."),
    ("the", False, "An article."), ("old", True, "Describes the house."), ("house", False, "The noun."),
    ("felt", False, "A verb."), ("empty.", True, "Describes the house, after the verb.")]),
  ("Multiple choice", "Which sentence is correct?", None,
   [("The soup tastes salty.", True, "correct: an adjective after the verb describes the soup"), ("The soup tastes saltily.", False, "near: sounds right, but -ly doesn't describe a noun"),
    ("The soup tastes salt.", False, "near: right meaning, but salt is the noun"), ("The salty tastes soup.", False, "rule-out")]),
  ("Word bank", "Take an umbrella, it's ___ today. Yesterday was ___ and hot. This soup is too ___.", None,
   [("rainy / sunny / salty", None, "Words: rainy / sunny / salty / snowy")]),
  ("Gap fill", "This coffee tastes ___. Can I have some sugar?", None, [("bitter / strong / awful / bad", True, "")]),
  ("Sentence builder", "Put the words in order.", None, [("dog / black / a / big", None, "a big black dog")]),
 ]),
]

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
