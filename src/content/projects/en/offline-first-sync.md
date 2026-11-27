---
title: Offline-First Sync
summary: A local FastAPI + SQLite app that keeps working offline and syncs to a remote FastAPI + MySQL server.
date: 2025-11-10 # TODO: confirm
translationKey: offline-first-sync
status: completed # TODO: confirm
icon: sync
tech: [FastAPI, SQLite, MySQL, Python]
---

An offline-first architecture: a local FastAPI + SQLite app keeps working without a connection
and synchronises with a remote FastAPI + MySQL server when it comes back.

- A sync queue records local changes.
- Conflict resolution when both sides changed the same record.
- Network monitoring triggers synchronisation automatically.
