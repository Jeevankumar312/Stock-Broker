const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const parseResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
};

export const login = async (email) => {
  const response = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  return parseResponse(response);
};

export const getSubscriptions = async (email) => {
  const response = await fetch(`${API_URL}/api/subscriptions/${email}`);
  return parseResponse(response);
};

export const saveSubscriptions = async (email, subscriptions) => {
  const response = await fetch(`${API_URL}/api/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, subscriptions }),
  });

  return parseResponse(response);
};

export { API_URL };
