import { io } from "socket.io-client";
import { API_URL } from "./api.js";

export const createSocket = () =>
  io(API_URL, {
    transports: ["websocket"],
  });
