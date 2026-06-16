import express from "express";
import {
  findOrCreateUser,
  findUser,
  isValidEmail,
  normalizeEmail,
  updateSubscriptions,
} from "../data/userStore.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const user = await findOrCreateUser(email);

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: "Login failed.", error: error.message });
  }
});

router.get("/subscriptions/:email", async (req, res) => {
  try {
    const email = normalizeEmail(req.params.email);
    const user = await findUser(email);

    return res.json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Could not fetch subscriptions.",
      error: error.message,
    });
  }
});

router.post("/subscriptions", async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const user = await updateSubscriptions(email, req.body.subscriptions);

    req.app.get("io")?.to(`user:${email}`).emit("subscriptions:updated", {
      email: user.email,
      subscriptions: user.subscriptions,
    });

    return res.json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Could not save subscriptions.",
      error: error.message,
    });
  }
});

export default router;
