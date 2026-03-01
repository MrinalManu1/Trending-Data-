require("dotenv").config();

module.exports = {
  YT_API_KEY: process.env.YT_API_KEY,
  REGION: process.env.REGION,
  MONGO_URI: process.env.MONGO_URI,
  REDDIT_CLIENT_ID: process.env.REDDIT_CLIENT_ID,
  REDDIT_CLIENT_SECRET: process.env.REDDIT_CLIENT_SECRET,
  REDDIT_USER_AGENT: process.env.REDDIT_USER_AGENT,
  X_BEARER_TOKEN: process.env.X_BEARER_TOKEN
};