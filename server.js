import "dotenv/config";
import mongoose from "mongoose";
import app from "./src/app.js";

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
      console.log("Using HF Key:", process.env.HUGGINFACE_API_TOKEN);
    });
  })
  .catch((err) => {
    console.error("DB Connection Error:", err);
  });
