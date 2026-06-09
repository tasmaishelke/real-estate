import express from "express";
import leadRoutes from "./modules/leadModule/leadRoutes.js";

const app = express();

app.use(express.json());

app.use("/api", leadRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
