const axios = require("axios");
const { X_BEARER_TOKEN } = require("../../config");

// ... (Tumhara saara purana twitter/x code yahan daal do)

async function fetchTrendingHashtagsIndia() {
  try {
    const response = await axios.get(
      "https://api.twitter.com/2/tweets/search/recent",
      {
        headers: {
          Authorization: `Bearer ${X_BEARER_TOKEN}`
        },
        params: {
          query: "(india OR #india) -is:retweet",
          max_results: 50,
          "tweet.fields": "entities"
        }
      }
    );

    const tweets = response.data.data || [];
    
    const hashtagCount = {};

    tweets.forEach(tweet => {
      if (tweet.entities?.hashtags) {
        tweet.entities.hashtags.forEach(tag => {
          const text = tag.tag.toLowerCase();
          hashtagCount[text] = (hashtagCount[text] || 0) + 1;
        });
      }
    });

    const sorted = Object.entries(hashtagCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({
        hashtag: `#${tag}`,
        count
      }));

    return sorted;

  } catch (error) {
    console.error("Error fetching X data:", error.response?.data || error.message);
    return [];
  }
}

module.exports = { fetchTrendingHashtagsIndia };