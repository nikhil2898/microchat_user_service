import "./config/env.js";

import express from "express";
import connectDb from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import cors from "cors";

const app = express();

app.use(express.json());

const port = process.env.PORT || 5000;

connectDb();
connectRabbitMq();
connectRedis();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://microchat-frontend.onrender.com",
    ],
    credentials: true,
  }),
);

import userRoutes from "./routes/user.route.js"
import { connectRabbitMq } from "./config/rabbitMq.js";

app.use("/api/v1",userRoutes);

app.listen(port, () => {
  console.log(`server running on port:${port}`);
});

