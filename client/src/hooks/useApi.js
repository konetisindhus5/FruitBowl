import { useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const call = useCallback(async (method, url, data = null, options = {}) => {
    setLoading(true);
    setError(null);
    try {
      const config = { method, url, ...(data && { data }), ...options };
      const res = await axios(config);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Something went wrong';
      setError(msg);
      if (!options.silent) toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const get = (url, opts) => call('GET', url, null, opts);
  const post = (url, data, opts) => call('POST', url, data, opts);
  const put = (url, data, opts) => call('PUT', url, data, opts);
  const del = (url, opts) => call('DELETE', url, null, opts);

  return { loading, error, get, post, put, del, call };
};

export default useApi;
