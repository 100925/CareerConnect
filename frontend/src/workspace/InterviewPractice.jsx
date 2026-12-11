import React, { useState } from 'react';

const packs = Object.values(
  import.meta.glob('../practice/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.topic.localeCompare(b.topic));

function Exercise({ card, response, setResponse }) {
  const [shown, reveal] = useState(false);
  return (
    <article>
      <h3>{card.question}</h3>
      <p>{card.context}</p>
      <label>
        Your practice answer
        <textarea
          value={response}
          onChange={(e) => setResponse(e.target.value)}
        />
      </label>
      <button onClick={() => reveal(!shown)} aria-expanded={shown}>
        {shown ? 'Hide review points' : 'Review my answer'}
      </button>
      {shown && (
        <>
          <h4>Check your reasoning</h4>
          <ul>
            {card.checks.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p>
            <strong>Follow-up question</strong> {card.followup}
          </p>
        </>
      )}
    </article>
  );
}
function Screen() {
  const [subject, choose] = useState('');
  const [answers, save] = useState({});
  const pack = packs.find((p) => p.topic === subject);
  return (
    <>
      <label>
        Practice topic
        <select value={subject} onChange={(e) => choose(e.target.value)}>
          <option value="">Choose a topic</option>
          {packs.map((p) => (
            <option key={p.topic}>{p.topic}</option>
          ))}
        </select>
      </label>
      {pack && (
        <section key={subject}>
          <p>{pack.overview}</p>
          {pack.cards.map((card) => (
            <Exercise
              key={card.question}
              card={card}
              response={answers[subject]?.[card.question] || ''}
              setResponse={(value) =>
                save((previous) => ({
                  ...previous,
                  [subject]: { ...previous[subject], [card.question]: value },
                }))
              }
            />
          ))}
        </section>
      )}
    </>
  );
}
export default {
  title: 'Interview practice',
  description:
    'Rehearse realistic interview scenarios and compare your reasoning with a review guide.',
  Screen,
};
