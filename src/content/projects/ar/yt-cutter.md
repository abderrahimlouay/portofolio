---
# TODO: review — ترجمة مسوّدة من en/yt-cutter.md، راجعها.
title: YT Cutter
summary: قصّ مقاطع من فيديوهات YouTube حسب التوقيت، مع متابعة مباشرة للتقدّم وواجهة برمجية محميّة.
date: 2026-01-25 # TODO: confirm
translationKey: yt-cutter
status: completed # TODO: confirm
icon: scissors
tech: [FastAPI, yt-dlp, ffmpeg, SSE, React, TypeScript]
features:
  - قصّ أيّ فيديو على YouTube بين توقيتين.
  - متابعة التقدّم مباشرة في المتصفح عبر Server-Sent Events.
  - واجهة بـ React وTypeScript.
  - تحديد معدّل الطلبات والتحقق من المدخلات في الواجهة البرمجية العامة.
challenge: >-
  تنزيل الفيديو وقصّه بطيء ومكلف، ونقطة عامة تشغّل ffmpeg هدف سهل لإساءة الاستخدام.
solution: >-
  تعمل المهام في الخلفية وترسل تقدّمها عبر Server-Sent Events، بينما تتحقق الواجهة البرمجية من كل رابط
  وتوقيت وتحدّد معدّل الطلبات لكل عميل.
---

الصق رابط فيديو من YouTube، واختر وقت البداية والنهاية، ونزّل ذلك المقطع فقط. تتولّى واجهة FastAPI
تشغيل yt-dlp وffmpeg.
