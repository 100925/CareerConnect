import React from 'react';
export default function PostJob({ api, run, onPosted, me }) {
  const submitting = React.useRef(false);
  const [publishing, setPublishing] = React.useState(false);
  const key = 'careerconnect.post-draft.' + me.id;
  const [draft] = React.useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  });
  function remember(form) {
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify(Object.fromEntries(new FormData(form))),
      );
    } catch {
      /* The form remains usable if storage is unavailable. */
    }
  }
  const [preview, setPreview] = React.useState(null);
  return (
    <>
      <form
        onChange={(e) => {
          remember(e.currentTarget);
          setPreview(null);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (submitting.current) return;
          submitting.current = true;
          setPublishing(true);
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          run(async () => {
            try {
              await api('/jobs', 'POST', fields);
              try {
                sessionStorage.removeItem(key);
              } catch {
                /* Publishing already succeeded. */
              }
              onPosted();
            } finally {
              submitting.current = false;
              setPublishing(false);
            }
          });
        }}
      >
        {['Title', 'Company', 'Location', 'Skills'].map((label) => (
          <label key={label}>
            {label}
            <input
              name={label.toLowerCase()}
              defaultValue={draft[label.toLowerCase()] || ''}
              required
            />
          </label>
        ))}
        <label>
          Description
          <textarea
            name="description"
            defaultValue={draft.description || ''}
            required
          />
        </label>
        <button
          type="button"
          onClick={(e) => {
            const form = e.currentTarget.form;
            if (form.reportValidity())
              setPreview(Object.fromEntries(new FormData(form)));
          }}
        >
          Preview job
        </button>
        <button disabled={publishing}>
          {publishing ? 'Publishing…' : 'Publish job'}
        </button>
      </form>
      {preview && (
        <article aria-label="Job preview">
          <h2>{preview.title}</h2>
          <p>
            {preview.company} · {preview.location}
          </p>
          <p>{preview.description}</p>
          <p>Skills: {preview.skills}</p>
        </article>
      )}
    </>
  );
}
