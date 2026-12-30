import { useEffect, useState } from 'react';

/** Loads data when the page opens (or when `key` changes). */
export function useFetch<T>(load: () => Promise<T>, key = '') {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setData(undefined);
    setError('');
    load()
      .then((result) => !cancelled && setData(result))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { data, setData, error, setError };
}
