---
# TODO: review — the case-study text below is a draft written from the project brief.
title: Mini Container Engine
summary: A tiny Docker written in Go, built to understand what docker run really does under the hood.
date: 2026-03-20 # TODO: confirm
translationKey: mini-container-engine
featured: true
status: completed # TODO: confirm
icon: box
tech: [Go, Linux namespaces, cgroups]
features:
  - Process isolation with Linux namespaces.
  - A separate root filesystem for each container.
  - CPU and memory limits through cgroups.
  - A small command-line interface modelled on docker run.
challenge: >-
  Docker hides a lot behind a single command. To really understand containers, I wanted to rebuild
  the core myself, directly on top of Linux system calls.
solution: >-
  The engine starts the requested command inside new namespaces, switches it to the container's
  own root filesystem and applies cgroup limits before handing over control.
learned:
  - What namespaces and cgroups each isolate, and what they don't.
  - Why container runtimes set up the environment before running the user's command.
  - How much of "containers" is plain Linux, with no magic in between.
---

A small container runtime in Go, written to learn what actually happens when you type
`docker run`: process isolation, a separate filesystem root and resource limits, built directly
on Linux kernel features.
