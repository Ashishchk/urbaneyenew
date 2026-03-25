/* eslint-disable @typescript-eslint/no-explicit-any */
export const getAuthToken = () => {
  if (typeof window === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )jwt=([^;]+)'));
  if (match) return match[2];
  return null;
};

const handleResponse = async (res: Response) => {
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
       document.cookie = 'jwt=; Max-Age=0; path=/;';
       window.location.href = '/';
       return;
    }
    const contentType = res.headers.get("content-type");
    let errorMsg = `API error: ${res.status}`;
    if (contentType && contentType.indexOf("application/json") !== -1) {
      const error = await res.json().catch(() => ({}));
      errorMsg = error.message || error.error || errorMsg;
    }
    throw new Error(errorMsg);
  }
  
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return res.json();
  }
  return res.text();
};

export const api = {
  get: async (endpoint: string) => {
    const token = getAuthToken();
    const res = await fetch(endpoint, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return handleResponse(res);
  },
  post: async (endpoint: string, body: any) => {
    const token = getAuthToken();
    const isFormData = body instanceof FormData;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(!isFormData && { "Content-Type": "application/json" }),
      },
      body: isFormData ? body : JSON.stringify(body),
    });
    return handleResponse(res);
  },
  patch: async (endpoint: string, body: any) => {
    const token = getAuthToken();
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  }
};
