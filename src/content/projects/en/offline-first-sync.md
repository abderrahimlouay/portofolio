---
# TODO: review — the case-study text below is a draft written from the project brief.
title: Offline-First Sync
summary: A local FastAPI + SQLite app that keeps working offline and syncs to a remote FastAPI + MySQL server.
date: 2025-11-10 # TODO: confirm
translationKey: offline-first-sync
status: completed # TODO: confirm
icon: sync
tech: [FastAPI, SQLite, MySQL, Python]
features:
  - Works fully offline on a local SQLite database.
  - A sync queue records every local change.
  - Conflict resolution when both sides changed the same record.
  - Network monitoring starts synchronisation automatically.
challenge: >-
  Keep the app fully usable without a connection, then merge changes from both sides without
  losing data.
solution: >-
  Every local write also goes into a sync queue. When network monitoring sees the server again,
  the queue is replayed against the remote API and conflicting edits are resolved.
architecture: >-
  Local FastAPI + SQLite ⇄ sync queue ⇄ remote FastAPI + MySQL.
---

An offline-first architecture: a local FastAPI + SQLite app keeps working without a connection
and synchronises with a remote FastAPI + MySQL server when it comes back.
