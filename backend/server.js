import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import userRoutes from "./routes/userRoutes.js";
import { SUPPORTED_STOCKS } from "./models/User.js";
import { findUser } from "./data/userStore.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const STOCKS = {
  GOOG: 1000,
  TSLA: 800,
  AMZN: 1500,
  META: 900,
  NVDA: 1200,
};

let stockPrices = Object.fromEntries(
  Object.entries(STOCKS).map(([symbol, price]) => [
    symbol,
    {
      symbol,
      price,
      previousPrice: price,
      trend: "same",
      updatedAt: new Date().toISOString(),
    },
  ]),
);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());
app.use("/api", userRoutes);

app.get("/api/stocks", (_req, res) => {
  res.json({
    supportedStocks: SUPPORTED_STOCKS,
    prices: stockPrices,
  });
});

const joinSubscriptionRooms = async (socket, email) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = findUser(normalizedEmail);
  const subscriptions = user.subscriptions;

  socket.join(`user:${normalizedEmail}`);
  SUPPORTED_STOCKS.forEach((symbol) => socket.leave(`stock:${symbol}`));
  subscriptions.forEach((symbol) => socket.join(`stock:${symbol}`));

  socket.emit("subscriptions:updated", {
    email: normalizedEmail,
    subscriptions,
  });

  socket.emit("stocks:update", {
    stocks: subscriptions.map((symbol) => stockPrices[symbol]),
    updatedAt: new Date().toISOString(),
  });
};

io.on("connection", (socket) => {
  socket.on("user:join", async ({ email } = {}) => {
    if (!email) {
      return;
    }

    try {
      await joinSubscriptionRooms(socket, email);
    } catch (error) {
      socket.emit("socket:error", {
        message: "Could not join stock update rooms.",
        error: error.message,
      });
    }
  });

  socket.on("subscriptions:refresh", async ({ email } = {}) => {
    if (!email) {
      return;
    }

    try {
      await joinSubscriptionRooms(socket, email);
    } catch (error) {
      socket.emit("socket:error", {
        message: "Could not refresh stock subscriptions.",
        error: error.message,
      });
    }
  });
});

setInterval(() => {
  stockPrices = Object.fromEntries(
    SUPPORTED_STOCKS.map((symbol) => {
      const current = stockPrices[symbol];
      const movement = Math.floor(Math.random() * 21) - 10;
      const nextPrice = Math.max(0, current.price + movement);

      return [
        symbol,
        {
          symbol,
          price: nextPrice,
          previousPrice: current.price,
          trend:
            nextPrice > current.price
              ? "up"
              : nextPrice < current.price
                ? "down"
                : "same",
          updatedAt: new Date().toISOString(),
        },
      ];
    }),
  );

  SUPPORTED_STOCKS.forEach((symbol) => {
    io.to(`stock:${symbol}`).emit("stocks:update", {
      stocks: [stockPrices[symbol]],
      updatedAt: stockPrices[symbol].updatedAt,
    });
  });
}, 1000);

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("Using in-memory user subscription storage.");
});
