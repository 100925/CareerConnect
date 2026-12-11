import { useEffect, useState } from 'react';

export default function usePortalRows(api, path) {
  const [result, setResult] = useState({ rows: null, error: '' });
  useEffect(() => {
    let current = true;
    setResult({ rows: null, error: '' });
    api(path)
      .then((rows) => {
        if (current) setResult({ rows, error: '' });
      })
      .catch((error) => {
        if (current) setResult({ rows: null, error: error.message });
      });
    return () => {
      current = false;
    };
  }, [api, path]);
  return result;
}
