const mongoose = require("mongoose");
const cron = require("node-cron");
const { MONGO_URI } = require("./config");

const { fetchTrendingVideos, fetchTrendingMusic } = require("./services/youtubeService");
const { fetchTrendingRedditPosts } = require("./services/redditService");
const { fetchTrendingHashtagsIndia } = require("./services/xService");
const TrendingX = require("./models/TrendingX");
const TrendingVideo = require("./models/TrendingVideo");
const TrendingMusic = require("./models/TrendingMusic");
const TrendingReddit = require("./models/TrendingReddit");

/* ------------------- YOUTUBE TRENDING VIDEOS ------------------- */

async function collectTrendingVideos() {
  try {
    console.log("Fetching trending videos...");

    const videos = await fetchTrendingVideos();

    const docs = videos.map(video => ({
      videoId: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      publishedAt: new Date(video.snippet.publishedAt),
      categoryId: video.snippet.categoryId
    }));

    if (docs.length) {
      await TrendingVideo.insertMany(docs, { ordered: false });
      console.log("Videos saved at:", new Date());
    }

  } catch (error) {
    console.error("Error collecting videos:", error.message);
  }
}

/* ------------------- YOUTUBE TRENDING MUSIC ------------------- */

async function collectTrendingMusic() {
  try {
    console.log("Fetching trending music...");

    const musicVideos = await fetchTrendingMusic();

    const docs = musicVideos.map(video => ({
      videoId: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      publishedAt: new Date(video.snippet.publishedAt),
      categoryId: video.snippet.categoryId
    }));

    if (docs.length) {
      await TrendingMusic.insertMany(docs, { ordered: false });
      console.log("Music saved at:", new Date());
    }

  } catch (error) {
    console.error("Error collecting music:", error.message);
  }
}

/* ------------------- REDDIT TRENDING ------------------- */

async function collectTrendingReddit() {
  try {
    console.log("Fetching Reddit hot posts...");

    const posts = await fetchTrendingRedditPosts();

    const docs = posts.map(post => ({
      postId: post.id,
      title: post.title,
      subreddit: post.subreddit,
      score: post.score,
      numComments: post.num_comments,
      url: post.url
    }));

    if (docs.length) {
      await TrendingReddit.insertMany(docs, { ordered: false });
      console.log("Reddit data saved at:", new Date());
    }

  } catch (error) {
    console.error("Error collecting Reddit posts:", error.message);
  }
}
async function collectTrendingX() {
  try {
    console.log("Fetching X trending hashtags...");

    const hashtags = await fetchTrendingHashtagsIndia();

    if (hashtags.length) {
      await Promise.all(
        hashtags.map(tag =>
          TrendingX.updateOne(
            { hashtag: tag.hashtag },
            { $set: tag },
            { upsert: true }
          )
        )
      );
    }

    console.log("X hashtags saved at:", new Date());

  } catch (error) {
    console.error("Error collecting X hashtags:", error);
  }
}
/* ------------------- START SERVER + CRON ------------------- */

async function startApp() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB Connected");

    // Run once on startup (parallel execution)
    await Promise.all([
      collectTrendingVideos(),
      collectTrendingMusic(),
      collectTrendingReddit(),
      collectTrendingX()
    ]);

    // Schedule cron every 30 minutes
    cron.schedule("*/30 * * * *", async () => {
  await collectTrendingVideos();
  await collectTrendingMusic();
  await collectTrendingReddit();
  await collectTrendingX();
});

  } catch (error) {
    console.error("Startup error:", error);
    process.exit(1);
  }
}

startApp();