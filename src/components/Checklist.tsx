import type { Answer, Answers } from '../types/session';

interface ChecklistProps {
  items: string[];
  answers: Answers;
  onChange: (answers: Answers) => void;
}

const choices: { answer: Answer; symbol: string; label: string }[] = [
  { answer: 'yes', symbol: '✓', label: 'Sí' },
  { answer: 'no', symbol: '✕', label: 'No' },
];

export function Checklist({ items, answers, onChange }: ChecklistProps) {
  // Clicking the selected choice again leaves the item as not asked.
  const toggle = (item: string, answer: Answer) => {
    const next = { ...answers };
    if (next[item] === answer) delete next[item];
    else next[item] = answer;
    onChange(next);
  };

  return (
    <ul className="checklist">
      {items.map((item) => (
        <li key={item}>
          <span>{item}</span>
          {choices.map(({ answer, symbol, label }) => (
            <button
              key={answer}
              className={`choice ${answer}`}
              aria-label={`${item}: ${label}`}
              aria-pressed={answers[item] === answer}
              onClick={() => toggle(item, answer)}
            >
              {symbol}
            </button>
          ))}
        </li>
      ))}
    </ul>
  );
}
