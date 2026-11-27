---
title: Mini Container Engine
summary: A tiny Docker written in Go, built to understand what docker run really does under the hood.
date: 2026-03-20 # TODO: confirm
translationKey: mini-container-engine
featured: true
status: completed # TODO: confirm
icon: box
tech: [Go, Linux namespaces, cgroups]
---

A small container runtime in Go, written to learn what actually happens when you type
`docker run`: process isolation, a separate filesystem root and resource limits, built directly
on Linux kernel features.
