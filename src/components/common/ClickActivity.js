import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { QuestionHandler } from '../../utils/ProgressManager';

const ClickActivity = ({ 
  instructions = [], 
  words = [], 
  keyWords = [], 
  onAnswer, 
  layout = 'horizontal',
  questionId,
  progressManager 
}) => {
  const [clickedWords, setClickedWords] = useState([]);
  const [feedback, setFeedback] = useState(null); // { text, correct }
  const [answered, setAnswered] = useState(false);
  const [questionHandler] = useState(() => new QuestionHandler(progressManager));

  // Reset when a different set of choices arrives. Keyed on the text, not the
  // array, so a parent re-rendering with an equal list doesn't reset (or loop).
  const choicesKey = words.map((w) => (w && w.text) || '').join('\u0001');
  useEffect(() => {
    setClickedWords([]);
    setFeedback(null);
    setAnswered(false);
  }, [choicesKey]);

  // Start timing this question
  useEffect(() => {
    if (questionId && progressManager && questionHandler) {
      questionHandler.startQuestion(questionId, 'click');
    }
  }, [questionId, progressManager, questionHandler]);

  // The correct choices that actually appear in the list
  const targets = keyWords.filter((k) => words.some((w) => w && w.text === k));

  // Each choice can be clicked once and shows its own feedback in green or red.
  // The question is finished when every correct choice has been found (or,
  // with no correct choices listed, when everything has been clicked).
  const handleWordClick = (word) => {
    if (!word || !word.text || answered || clickedWords.includes(word.text)) return;

    const isCorrect = keyWords.includes(word.text);
    const clicked = [...clickedWords, word.text];
    setClickedWords(clicked);
    setFeedback({
      text: word.feedback || (isCorrect ? 'Correct!' : 'Not this one.'),
      correct: isCorrect,
    });

    const finished = targets.length > 0
      ? targets.every((t) => clicked.includes(t))
      : clicked.length >= words.filter((w) => w && w.text).length;
    if (!finished) return;

    setAnswered(true);
    // Right first time = no wrong choices clicked on the way
    const allRight = clicked.every((t) => keyWords.includes(t));
    if (progressManager) {
      const result = questionHandler.handleAnswer(clicked, keyWords, allRight);
      if (onAnswer) {
        onAnswer({
          questionId,
          isCorrect: allRight,
          userAnswer: clicked,
          correctAnswer: keyWords,
          progress: result.progress,
        });
      }
    } else if (onAnswer) {
      onAnswer(allRight);
    }
  };

  const getWordClassName = (word) => {
    if (!clickedWords.includes(word.text)) return 'clickable-word';
    return keyWords.includes(word.text) ? 'clickable-word correct' : 'clickable-word incorrect';
  };

  return (
    <div>
      {/* Instructions removed - ContentParser renders them separately */}
      <blockquote className={`blockquote words-container ${layout}`}>
        {words.map((word, index) => {
          if (!word || !word.text) return null;
          const done = clickedWords.includes(word.text);

          return (
            <span
              key={index}
              onClick={() => handleWordClick(word)}
              className={getWordClassName(word)}
              style={{
                cursor: answered || done ? 'default' : 'pointer',
                margin: '5px',
                color: done ? (keyWords.includes(word.text) ? 'green' : 'red') : 'black',
                opacity: answered && !done ? 0.5 : 1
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
  instructions: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string.isRequired,
      textStyle: PropTypes.string,
      newLine: PropTypes.bool,
      newParagraph: PropTypes.bool
    })
  ),
  words: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string.isRequired,
      feedback: PropTypes.string
    })
  ),
  keyWords: PropTypes.arrayOf(PropTypes.string),
  onAnswer: PropTypes.func.isRequired,
  layout: PropTypes.oneOf(['horizontal', 'vertical']),
  questionId: PropTypes.string,
  progressManager: PropTypes.object
};

export default ClickActivity;