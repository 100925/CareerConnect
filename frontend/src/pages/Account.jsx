import React, { useState } from 'react';

export default function Account({ api, signedIn, run, notify }) {
  const [register, setRegister] = useState(false);
  const [visible, setVisible] = useState(false);
  async function submit(form) {
    const fields = Object.fromEntries(new FormData(form));
    if (register) {
      await api('/register', 'POST', fields);
      setRegister(false);
      setVisible(false);
      form.reset();
      notify('Account created. Sign in now.');
    } else {
      const { token } = await api('/login', 'POST', fields);
      sessionStorage.setItem('token', token);
      signedIn(await api('/me'));
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        run(() => submit(form));
      }}
    >
      {register && (
        <>
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Account type
            <select name="role">
              <option value="candidate">Job seeker</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </label>
        </>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete={register ? 'new-password' : 'current-password'}
          minLength={register ? 8 : undefined}
          maxLength={register ? 128 : undefined}
          aria-describedby={register ? 'password-help' : undefined}
          required
        />
      </label>
      <button
        type="button"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        Show password
      </button>
      {register && (
        <p id="password-help">
          Use 8–128 characters with an uppercase letter, a lowercase letter, a
          digit and a non-space symbol.
        </p>
      )}
      <button>{register ? 'Register' : 'Sign in'}</button>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          setRegister(!register);
        }}
      >
        {register ? 'Existing account' : 'Create account'}
      </button>
    </form>
  );
}
