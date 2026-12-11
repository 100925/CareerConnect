import React, { useState } from 'react';

function Screen() {
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState('');
  async function download() {
    setBusy(true);
    notify('');
    try {
      const base = (
        import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
      ).replace(/\/$/, '');
      const response = await fetch(base + '/me/exports/applications.csv', {
        headers: {
          Authorization: 'Bearer ' + (sessionStorage.getItem('token') || ''),
        },
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || 'Unable to export applications.');
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = 'careerconnect-applications.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Your CSV download has started.');
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button disabled={busy} onClick={download}>
        {busy ? 'Preparing file…' : 'Download applications CSV'}
      </button>
      <p role="status">{message}</p>
    </>
  );
}

export default {
  title: 'Export applications',
  roles: ['candidate', 'recruiter'],
  description:
    'Download the applications visible to your account, including their status and interview details.',
  Screen,
};
