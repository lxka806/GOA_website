
const API_BASE_URL = import.meta.env.VITE_API_URL || "";

const sendRequest = async (endpoint, options = {}) => {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: options.method || "GET",
    credentials: "include",

    headers: {
      Accept: "application/json", // ველოდებით JSON პასუხს
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },

    body: options.body
      ? isFormData
        ? options.body
        : JSON.stringify(options.body)
      : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

export const api = {
  get: (endpoint) => sendRequest(endpoint),

  post: (endpoint, data) =>
    sendRequest(endpoint, { method: "POST", body: data }),

  put: (endpoint, data) =>
    sendRequest(endpoint, { method: "PUT", body: data }),

  delete: (endpoint) =>
    sendRequest(endpoint, { method: "DELETE" }),
};
