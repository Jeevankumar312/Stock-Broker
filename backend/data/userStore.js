import { SUPPORTED_STOCKS } from "../models/User.js";

const users = {};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (email = "") => email.trim().toLowerCase();
const isValidEmail = (email = "") => EMAIL_PATTERN.test(normalizeEmail(email));

const sanitizeSubscriptions = (subscriptions = []) => {
  const allowed = new Set(SUPPORTED_STOCKS);
  return [...new Set(subscriptions)].filter((symbol) => allowed.has(symbol));
};

const toUserResponse = (email, user) => ({
  email,
  subscriptions: user.subscriptions,
});

export const findOrCreateUser = (email) => {
  const normalizedEmail = normalizeEmail(email);

  if (!users[normalizedEmail]) {
    users[normalizedEmail] = {
      subscriptions: [],
    };
  }

  return toUserResponse(normalizedEmail, users[normalizedEmail]);
};

export const findUser = (email) => {
  const normalizedEmail = normalizeEmail(email);
  const user = users[normalizedEmail];

  if (!user) {
    return {
      email: normalizedEmail,
      subscriptions: [],
    };
  }

  return toUserResponse(normalizedEmail, user);
};

export const updateSubscriptions = (email, subscriptions) => {
  const normalizedEmail = normalizeEmail(email);

  users[normalizedEmail] = {
    subscriptions: sanitizeSubscriptions(subscriptions),
  };

  return toUserResponse(normalizedEmail, users[normalizedEmail]);
};

export { isValidEmail, normalizeEmail, users };
