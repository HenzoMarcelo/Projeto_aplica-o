import express from "express";
import { pool } from "./db.js";
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import interactionRoutes from "./routes/interaction.routes.js";
import albumRoutes from "./routes/album.routes.js";
import cors from "cors";
import path from "path";
import searchRoutes from "./routes/search.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Disponibiliza as imagens enviadas pelos usuários
app.use(
  "/uploads",
  express.static(path.resolve("uploads"))
);

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api", commentRoutes);
app.use("/api", interactionRoutes);
app.use("/api/albums", albumRoutes);
app.use("/api/search", searchRoutes);

app.get("/", (_req, res) => {
  res.json({
    message: "API do Prisma funcionando!",
  });
});

app.get("/health", async (_req, res) => {
  try {
    const resultado = await pool.query("SELECT NOW()");

    res.json({
      status: "ok",
      database: "connected",
      time: resultado.rows[0].now,
    });
  } catch (erro) {
    console.error("Erro ao consultar o PostgreSQL:", erro);

    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.listen(PORT, () => {
  console.log(`API do Prisma disponível na porta ${PORT}`);
});