import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// The click activity is the ungraded example that opens a page.
// Students can click any choice as often as they like: it turns green or red
// and shows its own feedback. Nothing is scored or saved.
//
// A choice is right when its own `correct` flag says so; older lessons without
// the flag fall back to `keyWords`. Choices are tracked by position, so the same
// word can be right in one place and wrong in another.
const ClickActivity = ({
  words = [],
  keyWords = [],
  layout = 'horizontal',
}) => {
  const [clicked, setClicked] = useState(() => new Set());
  const [feedback, setFeedback] = useState(null); // { text, correct }

  // Reset when a different set of choices arrives. Keyed on the text, not the
  // array, so a parent re-rendering with an equal list doesn't reset (or loop).
  const choicesKey = words.map((w) => (w && w.text) || '').join('\u0001');
  useEffect(() => {
    setClicked(new Set());
    setFeedback(null);
  }, [choicesKey]);

  const isRight = (word) =>
    typeof word.correct === 'boolean' ? word.correct : keyWords.includes(word.text);

  const handleWordClick = (word, index) => {
    if (!word || !word.text) return;
    const right = isRight(word);
    setClicked((prev) => new Set(prev).add(index));
    setFeedback({
      text: word.feedback || (right ? 'Correct!' : 'Not this one.'),
      correct: right,
    });
  };

  return (
    <div>
      <blockquote className={`blockquote words-container ${layout}`}>
        {words.map((word, index) => {
          if (!word || !word.text) return null;
          const done = clicked.has(index);
          const right = isRight(word);
          return (
            <span
              key={index}
              onClick={() => handleWordClick(word, index)}
              className={done ? `clickable-word ${right ? 'correct' : 'incorrect'}` : 'clickable-word'}
              style={{
                cursor: 'pointer',
                margin: '5px',
                color: done ? (right ? 'green' : 'red') : 'black',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </blockquote>
      {feedback && (
        <div
          className={`feedback ${feedback.correct ? 'correct' : 'incorrect'}`}
          style={{ color: feedback.correct ? 'green' : '#b00020' }}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
};

ClickActivity.propTypes = {
  words: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string.isRequired,
      feedback: PropTypes.string,
      correct: PropTypes.bool,
    })
  ),
  keyWords: PropTypes.arrayOf(PropTypes.string),
  layout: PropTypes.oneOf(['horizontal', 'vertical']),
};

export default ClickActivity;
