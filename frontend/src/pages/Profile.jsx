import React, { useState } from 'react';

export default function Profile({ api, me, refresh, run, notify }) {
  const adviceRequest = React.useRef(0);
  const [advice, showAdvice] = useState('');
  const [draftSkills, setDraftSkills] = useState(me.skills || '');
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const name = new FormData(e.currentTarget).get('name');
          run(async () => {
            await api('/me/name', 'PUT', { name });
            await refresh();
            notify('Display name saved');
          });
        }}
      >
        <label>
          Display name
          <input name="name" defaultValue={me.name} required maxLength={100} />
        </label>
        <button>Save display name</button>
      </form>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          run(async () => {
            await api('/me/skills', 'PUT', fields);
            await refresh();
            notify('Skills saved');
          });
        }}
      >
        <label>
          Skills (comma separated)
          <textarea
            name="skills"
            value={draftSkills}
            onChange={(e) => {
              adviceRequest.current += 1;
              setDraftSkills(e.target.value);
              showAdvice('');
            }}
          />
        </label>
        <button>Save skills</button>
        <button
          type="button"
          onClick={() =>
            run(async () => {
              const request = ++adviceRequest.current;
              try {
                const result = await api('/coach', 'POST', {
                  skills: draftSkills,
                });
                if (request === adviceRequest.current)
                  showAdvice(result.advice);
              } catch (error) {
                if (request === adviceRequest.current) throw error;
              }
            })
          }
        >
          Career advice
        </button>
        {advice && <p>{advice}</p>}
      </form>
    </>
  );
}
