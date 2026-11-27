---
# TODO: review — the case-study text below is a draft written from the project brief.
title: TaskFlow
summary: A multi-tenant project management SaaS with organisations, role-based access and Stripe billing.
date: 2026-05-10 # TODO: confirm
translationKey: taskflow
featured: true
status: completed # TODO: confirm
icon: server
tech: [FastAPI, SQLModel, Alembic, PostgreSQL, React, Stripe, Docker Compose]
features:
  - Organisations with their own projects, members and roles.
  - Role-based access control on every endpoint.
  - Subscriptions through Stripe (test mode).
  - Versioned database migrations with Alembic.
  - The whole stack starts locally with one Docker Compose command.
challenge: >-
  Keep every organisation's data strictly separate while all of them share one database and one
  API, and make sure a member can only do what their role allows.
solution: >-
  Tenant scoping and role checks are enforced in the API layer, so every request only reaches its
  own organisation's data. Billing state from Stripe decides which plan features are available.
architecture: >-
  React single-page app → FastAPI with SQLModel → PostgreSQL, with Alembic for migrations and
  Stripe for billing. Docker Compose runs the full stack for development.
learned:
  - Multi-tenancy has to be part of the data model from the first table.
  - Payment flows need careful handling of failures and retries.
---

A multi-tenant project management SaaS. Each organisation gets isolated projects, members and
roles; subscriptions run through Stripe (test mode).
