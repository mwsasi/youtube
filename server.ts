import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Helper to format YouTube API errors
  const handleYouTubeError = (err: any, res: express.Response) => {
    console.error("YouTube API Error:", err);
    
    let userMessage = "An error occurred while connecting to YouTube.";
    let errorCode = "YOUTUBE_API_ERROR";
    const reason = err.errors?.[0]?.reason;

    if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") {
      userMessage = "YouTube API quota exceeded. This usually resets at midnight Pacific Time.";
      errorCode = "QUOTA_EXCEEDED";
    } else if (reason === "keyInvalid") {
      userMessage = "The YouTube API key is invalid. Please check your Secrets panel configuration.";
      errorCode = "INVALID_KEY";
    } else if (reason === "ipRefererBlocked") {
      userMessage = "This API key is restricted by IP or Referrer. Please check your Google Cloud Console settings.";
      errorCode = "RESTRICTED_KEY";
    } else if (err.code === 403) {
      userMessage = "Access denied. Ensure the 'YouTube Data API v3' is enabled in your Google Cloud project.";
      errorCode = "ACCESS_FORBIDDEN";
    } else if (err.code === 404) {
      userMessage = "The requested YouTube resource (channel or playlist) could not be found.";
      errorCode = "NOT_FOUND";
    }

    return res.status(err.code || 500).json({ 
      error: userMessage,
      code: errorCode,
      details: err.message
    });
  };

  // API Route to fetch YouTube videos
  app.get("/api/videos", async (req, res) => {
    const apiKey = process.env.YOUTUBE_API_KEY;
    
    if (!apiKey || apiKey === "undefined" || apiKey === "") {
      return res.status(400).json({ 
        error: "YouTube API Key is missing. Please add YOUTUBE_API_KEY to the Secrets panel in AI Studio.",
        code: "MISSING_KEY"
      });
    }

    try {
      // 1. Get Channel ID for @mwsasi using the handle
      const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=contentDetails,snippet&forHandle=@mwsasi&key=${apiKey}`;
      const channelResponse = await fetch(channelUrl);
      const channelData: any = await channelResponse.json();

      if (channelData.error) {
        return handleYouTubeError(channelData.error, res);
      }

      if (!channelData.items || channelData.items.length === 0) {
        return res.status(404).json({ 
          error: "YouTube channel '@mwsasi' not found. Please verify the handle is correct.",
          code: "CHANNEL_NOT_FOUND"
        });
      }

      const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

      // 2. Get videos from uploads playlist
      const playlistUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=20&playlistId=${uploadsPlaylistId}&key=${apiKey}`;
      const playlistResponse = await fetch(playlistUrl);
      const playlistData: any = await playlistResponse.json();

      if (playlistData.error) {
        return handleYouTubeError(playlistData.error, res);
      }

      const videos = playlistData.items.map((item: any) => ({
        id: item.contentDetails.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.maxres?.url || item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
        duration: "Video",
        category: "Course",
        description: item.snippet.description,
      }));

      res.json(videos);
    } catch (error: any) {
      console.error("Server Error:", error);
      res.status(500).json({ 
        error: "Failed to communicate with YouTube servers.", 
        code: "SERVER_ERROR",
        details: error.message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
