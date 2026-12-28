# Authoring

Everything used to write the grammar content, so you can rebuild or edit it locally.

- `docs/`: the page plans, question rounds and the source book (Word files).
- `scripts/`: the Python that turns question lists into lesson JSON.
  - `g2/lib.py`: the shared question format and the Word builder.
  - `conv/convert.py`: turns a page's questions into lesson JSON (all components, including the conjugating Pop Box).
  - `conv/conv*.py`: one converter per group: `conv3.py` (Group 3), `conv4.py` (Group 4), `conv_g1p.py` (Group 1 premium topics).
  - `g3p/`, `g4q/`, `p1/`, `g4p_gi.py`: the question sets, one file per topic or round.

The scripts use absolute `/tmp/...` paths (they were written in a scratch folder). To run them:

```
bash authoring/setup.sh          # copies scripts/ into /tmp
python3 /tmp/conv/conv3.py       # run from the repo root: rebuilds src/data/grammar/G3
node scripts/validate-lesson.js src/data/grammar/G3/1Future.json
```

Needs Python 3 with `python-docx` for the Word builders (`pip install python-docx`).
