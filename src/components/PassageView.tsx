import React from 'react';
import { OptionKey, Passage, Question, QUESTIONS } from '../data/questions';

interface PassageViewProps {
  passage: Passage;
  activeQuestion: Question;
  answers: Record<number, OptionKey>;
  mode: 'practice' | 'exam';
  fontSize: number;
}

function renderClozeParagraph(
  text: string,
  activeQuestion: Question,
  answers: Record<number, OptionKey>,
  mode: 'practice' | 'exam'
) {
  const parts = text.split(/(\{\{\d+\}\})/g);
  return parts.map((part, idx) => {
    const match = part.match(/^\{\{(\d+)\}\}$/);
    if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;

    const blankNum = Number(match[1]);
    const q = QUESTIONS.find((item) => item.id === blankNum);
    const chosenKey = answers[blankNum];
    const chosenText = chosenKey && q ? q.options[chosenKey] : null;
    const isActive = activeQuestion.id === blankNum;
    const isPractice = mode === 'practice' && Boolean(chosenKey);
    const isCorrect = q ? chosenKey === q.answer : false;

    let boxClass = isActive
      ? 'bg-indigo-100 text-indigo-900 border-indigo-500 ring-2 ring-indigo-500/25 dark:bg-indigo-900/60 dark:text-indigo-100 dark:border-indigo-400'
      : 'bg-amber-50 text-amber-900 border-amber-400 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-600';

    if (isPractice && !isActive) {
      boxClass = isCorrect
        ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-900/35 dark:text-emerald-200 dark:border-emerald-600'
        : 'bg-rose-50 text-rose-800 border-rose-400 dark:bg-rose-900/35 dark:text-rose-200 dark:border-rose-600';
    }

    const label = chosenText
      ? `(${blankNum}) ${chosenText.replace(/^"|"$/g, '')}`
      : `(${blankNum}) ____`;

    return (
      <span
        key={idx}
        className={`inline-flex items-center px-2 py-0.5 mx-0.5 rounded-md border font-semibold text-[0.92em] transition-colors ${boxClass}`}
      >
        [ {label} ]
      </span>
    );
  });
}

function renderHighlightedParagraph(text: string, highlightSentence?: string) {
  if (!highlightSentence || !text.includes(highlightSentence)) {
    return text;
  }
  const idx = text.indexOf(highlightSentence);
  const before = text.slice(0, idx);
  const after = text.slice(idx + highlightSentence.length);
  return (
    <>
      {before}
      <mark className="bg-amber-100 text-slate-900 dark:bg-amber-900/50 dark:text-amber-100 px-1 rounded">
        {highlightSentence}
      </mark>
      {after}
    </>
  );
}

export const PassageView: React.FC<PassageViewProps> = ({
  passage,
  activeQuestion,
  answers,
  mode,
  fontSize,
}) => {
  if (passage.type === 'article') {
    return (
      <div className="space-y-4" style={{ fontSize: `${fontSize}px` }}>
        <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
          {passage.instruction}
        </p>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 text-balance">
          {passage.title}
        </h2>
        <div className="space-y-4">
          {passage.paragraphs?.map((paragraph, index) => (
            <p key={index} className="leading-relaxed text-slate-700 dark:text-slate-300">
              {renderHighlightedParagraph(paragraph, activeQuestion.highlightSentence)}
            </p>
          ))}
        </div>
        {passage.source && (
          <p className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 break-all">
            Sumber: {passage.source}
          </p>
        )}
      </div>
    );
  }

  if (passage.type === 'cloze') {
    return (
      <div className="space-y-4" style={{ fontSize: `${fontSize}px` }}>
        <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
          {passage.instruction}
        </p>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 text-balance">
          {passage.title}
        </h2>
        <div className="space-y-4">
          {passage.paragraphs?.map((paragraph, index) => (
            <p key={index} className="leading-relaxed text-slate-700 dark:text-slate-300">
              {renderClozeParagraph(paragraph, activeQuestion, answers, mode)}
            </p>
          ))}
        </div>
      </div>
    );
  }

  if (passage.type === 'dialogue' || passage.type === 'dialogue_cloze') {
    return (
      <div className="space-y-4">
        <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
          {passage.instruction}
        </p>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 text-balance">
          {passage.title}
        </h2>
        <div className="space-y-3 pt-1">
          {passage.lines?.map((line, index) => {
            const isLeft = line.side === 'left';
            return (
              <div key={index} className={`flex flex-col ${isLeft ? 'items-start' : 'items-end'}`}>
                <span
                  className={`text-xs font-semibold mb-1 px-1 ${
                    isLeft
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-teal-700 dark:text-teal-300'
                  }`}
                >
                  {line.speaker}
                </span>
                <div
                  className={`max-w-[90%] px-4 py-2.5 border text-left leading-relaxed ${
                    isLeft
                      ? 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 rounded-2xl rounded-tl-sm'
                      : 'bg-teal-50 text-slate-900 border-teal-200 dark:bg-teal-950/60 dark:text-teal-50 dark:border-teal-800/80 rounded-2xl rounded-tr-sm'
                  }`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {passage.type === 'dialogue_cloze'
                    ? renderClozeParagraph(line.text, activeQuestion, answers, mode)
                    : line.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (passage.type === 'poem') {
    return (
      <div className="space-y-5" style={{ fontSize: `${fontSize}px` }}>
        <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
          {passage.instruction}
        </p>
        <div className="py-6 px-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            {passage.title}
          </h2>
          <div className="space-y-1">
            {passage.poemLines?.map((line, index) => (
              <p key={index} className="italic leading-loose text-slate-700 dark:text-slate-200">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" style={{ fontSize: `${fontSize}px` }}>
      <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
        {passage.instruction}
      </p>
      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
        {passage.title}
      </h2>
      <div className="space-y-2.5">
        {passage.sentences?.map((sentence, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80"
          >
            <span className="font-mono-num font-semibold text-indigo-700 dark:text-indigo-300 shrink-0">
              {sentence.label}
            </span>
            <span className="text-slate-800 dark:text-slate-200 leading-relaxed">
              {sentence.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
