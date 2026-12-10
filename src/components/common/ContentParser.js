// ContentParser.js - Universal content parser for ALL data packet types
import React from 'react';
import { linkGlossaryTerms } from '../glossary/glossaryLinker';
import ImageDisplay from './ImageDisplay';
import Instructions from './Instructions';
import ClickActivity from './ClickActivity';

// Define which content types go where
const LEFT_PANEL_TYPES = [
  'image', 'instructions', 'text', 'heading', 'paragraph', 'title', 
  'subtitle', 'description', 'explanation', 'example', 'note',
  'reading', 'passage', 'story', 'dialogue', 'conversation', 'imagedisplay',
  'click', 'clickactivity'  // MOVED: Click activities now go to left panel
];

const RIGHT_PANEL_TYPES = [
  'multipleChoice', 'gapFill', 'wordBank', 'wordBankActivity',
  'question', 'exercise', 'activity', 'quiz', 'test', 'assessment',
  'truefalse', 'matching', 'ordering', 'dragdrop', 'fillblanks', 'multiplechoice',
  'gapfill','boxpop', 'popbox', 'matchingpairs', 'sentencebuilder' 
  // REMOVED: 'clickActivity', 'click' - these now go to left panel
];

// Helper function for text styles
const getTextStyleClass = (textStyle) => {
  switch (textStyle) {
    case 'bold': return 'bold';
    case 'italic': return 'italic';
    case 'underline': return 'underline';
    case 'strikethrough': return 'strike';
    case 'strike': return 'strike';
    default: return 'text';
  }
};

export const parseContent = (data) => {
  
  // Handle different data structures
  let contentArray = [];
  
  if (!data) {
    return { leftContent: null, exerciseData: null };
  }

  // Extract content array from various possible structures
  if (Array.isArray(data)) {
    contentArray = data;
  } else if (data.content && Array.isArray(data.content)) {
    contentArray = data.content;
  } else if (data.items && Array.isArray(data.items)) {
    contentArray = data.items;
  } else if (data.questions && Array.isArray(data.questions)) {
    // For exam-style data where everything might be questions
    contentArray = data.questions;
  } else if (data.sections && Array.isArray(data.sections)) {
    // Flatten sections if needed
    contentArray = data.sections.flatMap(section => 
      section.content || section.items || section.questions || [section]
    );
  } else {
    // Single item, wrap in array
    contentArray = [data];
  }


  const leftItems = [];
  const exerciseItems = [];

  // Process each content item
  contentArray.forEach((item, index) => {
    
    if (!item || typeof item !== 'object') {
      return;
    }

    let itemType = item.type;
    
    if (!itemType) {
      // Try to infer type from properties
      if (item.imagePath || item.image) {
        itemType = 'imageDisplay';
      } else if (item.instructions) {
        itemType = 'instructions';
      } else if (item.question && item.options) {
        itemType = 'multipleChoice';
      } else if (item.words && item.keyWords) {
        itemType = 'clickActivity';
      } else if (item.template && (item.correctAnswers || item.correctAnswer)) {
        itemType = 'gapFill';
      } else if (item.wordBank && item.correctAnswers) {
        itemType = 'wordBank';
      } else if (item.text) {
        itemType = 'text';
      } else {
        console.warn('Could not determine type for item:', item);
        return;
      }
    }

    const normalizedType = itemType.toLowerCase();

    // Determine which panel this goes to
    if (LEFT_PANEL_TYPES.includes(normalizedType)) {
      leftItems.push({...item, type: itemType, originalIndex: index});
    } else if (RIGHT_PANEL_TYPES.includes(normalizedType)) {
      exerciseItems.push({
        id: `exercise-${index}`,
        ...item,
        type: itemType
      });
    } else {
      // Unknown type - make an educated guess
      if (item.question || item.options || item.correctAnswer || item.correctAnswers) {
        exerciseItems.push({
          id: `exercise-${index}`,
          type: 'unknown-exercise',
          ...item
        });
      } else {
        leftItems.push({...item, type: 'text', originalIndex: index});
      }
    }
  });


  // Create flowing content where image and instructions are siblings
  const leftContent = leftItems.length > 0 ? (
    <div className="lesson-content flowing-content">
      {renderFlowingContent(leftItems)}
    </div>
  ) : null;

  const exerciseData = exerciseItems.length > 0 ? {
    questions: exerciseItems,
    lessonId: data.id || data.lessonId || 'unknown',
    title: data.title || data.name || 'Lesson',
    type: data.type || 'lesson'
  } : null;


  return { leftContent, exerciseData };
};

// NEW: Render flowing content where image and text are siblings
const renderFlowingContent = (items) => {
  const flowingElements = [];
  const glossarySeen = new Set(); // each glossary term is tappable once per page
  
  items.forEach((item, index) => {
    const itemType = item.type?.toLowerCase();
    const originalIndex = item.originalIndex || index;
    
    if (itemType === 'imagedisplay' || itemType === 'image') {
      // Add image directly to the flowing content
      flowingElements.push(
        <div key={`image-${originalIndex}`} className="lesson-image">
          <ImageDisplay
            imagePath={item.imagePath || item.image || item.src}
            altText={item.altText || item.alt || 'Lesson image'}
          />
          {item.caption && (
            <p className="image-caption">{item.caption}</p>
          )}
        </div>
      );
    } else if (itemType === 'instructions') {
      // Add instructions content directly as flowing text
      if (item.instructions && Array.isArray(item.instructions)) {
        const paragraphs = [];
        let currentParagraph = [];

        item.instructions.forEach((instruction, instrIndex) => {
          // If newParagraph is true, push current paragraph and start new one
          if (instruction.newParagraph && currentParagraph.length > 0) {
            paragraphs.push(currentParagraph);
            currentParagraph = [];
          }

          const textStyle = getTextStyleClass(instruction.textStyle);
          currentParagraph.push(
            <React.Fragment key={`text-${originalIndex}-${instrIndex}`}>
              {instruction.newLine && <br />}
              <span className={textStyle}>
                {linkGlossaryTerms(instruction.text, glossarySeen, `t${originalIndex}-${instrIndex}`)}
              </span>
            </React.Fragment>
          );
        });

        // Push any remaining lines to paragraphs
        if (currentParagraph.length > 0) {
          paragraphs.push(currentParagraph);
        }

        // Add paragraphs to flowing content
        paragraphs.forEach((paragraph, pIndex) => {
          flowingElements.push(
            <p key={`paragraph-${originalIndex}-${pIndex}`} className="paragraph">
              {paragraph}
            </p>
          );
        });
      }
    } else if (itemType === 'click' || itemType === 'clickactivity') {
      // FIRST: Render instructions using the Instructions component for proper formatting
      if (item.instructions && Array.isArray(item.instructions)) {
        flowingElements.push(
          <div key={`click-instructions-${originalIndex}`} className="flowing-instructions">
            <Instructions instructions={item.instructions} glossarySeen={glossarySeen} />
          </div>
        );
      }

      // THEN: Add the clickable words section below (clears float)
      flowingElements.push(
        <div key={`click-activity-${originalIndex}`} className="click-activity">
          <ClickActivity
            instructions={[]} // Empty since we already rendered them above
            words={item.words || []}
            keyWords={item.keyWords || []}
            layout={item.layout || 'horizontal'}
            questionId={`click-${originalIndex}`}
            onAnswer={(result) => {
            }}
          />
        </div>
      );
    } else {
      // Other content types - render as separate elements
      flowingElements.push(renderLeftPanelItem(item, originalIndex));
    }
  });
  
  return flowingElements;
};

// Keep the original renderLeftPanelItem for non-flowing content
const renderLeftPanelItem = (item, index) => {
  const itemType = item.type?.toLowerCase();

  try {
    switch (itemType) {
      case 'text':
      case 'paragraph':
        return (
          <div key={`text-${index}`} className="lesson-text">
            <p>{item.text || item.content || item.paragraph}</p>
          </div>
        );

      case 'heading':
      case 'title':
        return (
          <div key={`heading-${index}`} className="lesson-heading">
            <h2>{item.text || item.title || item.heading}</h2>
          </div>
        );

      case 'subtitle':
        return (
          <div key={`subtitle-${index}`} className="lesson-subtitle">
            <h3>{item.text || item.subtitle}</h3>
          </div>
        );

      case 'reading':
      case 'passage':
        return (
          <div key={`reading-${index}`} className="lesson-reading">
            <div className="reading-title">
              {item.title && <h3>{item.title}</h3>}
            </div>
            <div className="reading-text">
              {Array.isArray(item.paragraphs) 
                ? item.paragraphs.map((p, i) => <p key={`p-${i}`}>{p}</p>)
                : <p>{item.text || item.content}</p>
              }
            </div>
          </div>
        );

      default:
        const content = item.text || item.content;
        if (typeof content === 'string') {
          return (
            <div key={`content-${index}`} className="lesson-content-item">
              <p>{content}</p>
            </div>
          );
        } else {
          console.warn('Could not render item:', item);
          return (
            <div key={`unknown-${index}`} className="lesson-unknown">
              <p>Content could not be displayed</p>
            </div>
          );
        }
    }
  } catch (error) {
    console.error('Error rendering left panel item:', error, item);
    return (
      <div key={`error-${index}`} className="lesson-error">
        <p>Error loading content item</p>
      </div>
    );
  }
};

// Helper component for rendering lesson content
export const LessonRenderer = ({ 
  lessonData, 
  progressManager, 
  onQuestionComplete, 
  onLessonComplete 
}) => {
  const { leftContent, exerciseData } = parseContent(lessonData);

  return {
    leftContent,
    exerciseData,
    // Pass these to MainLayout
    layoutProps: {
      lessonData: exerciseData,
      progressManager,
      onQuestionComplete,
      onLessonComplete
    }
  };
};