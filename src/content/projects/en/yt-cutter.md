---
# TODO: review — the case-study text below is a draft written from the project brief.
title: YT Cutter
summary: Clip YouTube videos by timestamp, with live progress and a hardened API.
date: 2026-01-25 # TODO: confirm
translationKey: yt-cutter
status: completed # TODO: confirm
icon: scissors
tech: [FastAPI, yt-dlp, ffmpeg, SSE, React, TypeScript]
features:
  - Cut any YouTube video between two timestamps.
  - Live progress streamed to the browser with Server-Sent Events.
  - React + TypeScript interface.
  - Rate limiting and input validation on the public API.
challenge: >-
  Downloading and cutting video is slow and expensive, and a public endpoint that runs ffmpeg is
  an easy target for abuse.
solution: >-
  Jobs run in the background and report their progress over Server-Sent Events, while the API
  validates every link and timestamp and rate-limits each client.
---

Paste a YouTube link, pick a start and end time, and download just that clip. A FastAPI backend
drives yt-dlp and ffmpeg.
