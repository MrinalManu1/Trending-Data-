const mongoose = require("mongoose");

const trendingXSchema = new mongoose.Schema(
  {
    hashtag: {
      type: String,
      unique: true
    },
    count: Number
  },
  { timestamps: true }
);

module.exports = mongoose.model("TrendingX", trendingXSchema);