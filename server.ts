import express from "express";
import path from "path";
import ytdl from "@distube/ytdl-core";
import cors from "cors";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API to fetch video info
  app.get("/api/info", async (req, res) => {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      res.status(400).json({ error: "Missing or invalid URL" });
      return;
    }

    try {
      if (!ytdl.validateURL(url)) {
        res.status(400).json({ error: "Invalid YouTube URL" });
        return;
      }

      const info = await ytdl.getInfo(url);
      
      const title = info.videoDetails.title;
      const lengthSeconds = parseInt(info.videoDetails.lengthSeconds, 10);

      // Check max duration (6 hours = 21600 seconds)
      const MAX_LENGTH = 6 * 60 * 60;
      if (lengthSeconds > MAX_LENGTH) {
        res.status(400).json({ error: "Video exceeds maximum length of 6 hours limit." });
        return;
      }

      const thumbnails = info.videoDetails.thumbnails;
      const thumbnail = thumbnails.length > 0 ? thumbnails[thumbnails.length - 1].url : "";
      
      const formats = ytdl.filterFormats(info.formats, "audioandvideo").map(f => ({
        itag: f.itag,
        qualityLabel: f.qualityLabel,
        hasAudio: f.hasAudio,
        hasVideo: f.hasVideo,
        mimeType: f.mimeType,
        contentLength: f.contentLength
      }));

      const audioFormats = ytdl.filterFormats(info.formats, "audioonly").map(f => ({
        itag: f.itag,
        qualityLabel: "Audio Only",
        audioBitrate: f.audioBitrate,
        hasAudio: f.hasAudio,
        hasVideo: f.hasVideo,
        mimeType: f.mimeType,
        contentLength: f.contentLength
      }));

      // Best video plus best audio
      res.json({
        title,
        lengthSeconds,
        thumbnail,
        formats: [...formats, ...audioFormats]
      });
    } catch (error) {
      console.error("getInfo error:", error);
      res.status(500).json({ error: "Failed to fetch video information. Ensure the video is public." });
    }
  });

  // API to download the video
  app.get("/api/download", async (req, res) => {
    const { url, itag } = req.query;

    if (!url || typeof url !== "string" || !itag || typeof itag !== "string") {
      res.status(400).json({ error: "Missing parameters" });
      return;
    }

    try {
      if (!ytdl.validateURL(url)) {
        res.status(400).json({ error: "Invalid YouTube URL" });
        return;
      }

      const info = await ytdl.getInfo(url);
      const videoTitle = info.videoDetails.title.replace(/[^a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ가-힣-_\s]/g, ""); // basic sanitize
      
      const selectedFormat = info.formats.find(f => f.itag === parseInt(itag, 10));
      
      if (!selectedFormat) {
         res.status(404).json({ error: "Format not found" });
         return;
      }

      const isAudioOnly = !selectedFormat.hasVideo;
      const ext = isAudioOnly ? "mp3" : "mp4";
      const filename = `${videoTitle}.${ext}`;

      res.header("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
      if (selectedFormat.contentLength) {
        res.header("Content-Length", selectedFormat.contentLength);
      }
      res.header("Content-Type", selectedFormat.mimeType || (isAudioOnly ? "audio/mpeg" : "video/mp4"));

      ytdl(url, { format: selectedFormat }).pipe(res);
      
      req.on('close', () => {
         // handle early client disconnect
      });

    } catch (error) {
      console.error("download error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to download video." });
      }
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
