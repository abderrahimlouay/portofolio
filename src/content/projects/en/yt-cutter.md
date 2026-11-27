---
title: YT Cutter
summary: Clip YouTube videos by timestamp, with live progress and a hardened API.
date: 2026-01-25 # TODO: confirm
translationKey: yt-cutter
status: completed # TODO: confirm
icon: scissors
tech: [FastAPI, yt-dlp, ffmpeg, SSE, React, TypeScript]
---

Paste a YouTube link, pick a start and end time, and download just that clip.

- FastAPI backend driving yt-dlp and ffmpeg.
- Live progress streamed to the browser with Server-Sent Events.
- React + TypeScript interface.
- Rate limiting and security hardening on the public API.
