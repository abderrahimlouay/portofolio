---
title: TaskFlow
summary: A multi-tenant project management SaaS with organisations, role-based access and Stripe billing.
date: 2026-05-10 # TODO: confirm
translationKey: taskflow
featured: true
status: completed # TODO: confirm
icon: server
tech: [FastAPI, SQLModel, Alembic, PostgreSQL, React, Stripe, Docker Compose]
---

A multi-tenant project management SaaS. Each organisation gets isolated projects, members and
roles; subscriptions run through Stripe (test mode).

- FastAPI backend with SQLModel and Alembic migrations on PostgreSQL.
- React frontend.
- The whole stack runs locally with Docker Compose.
