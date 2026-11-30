---
title: "Building Useful Authentication Anomaly Alerts"
date: "2026-11-29"
summary: "A practical starting point for turning sign-in telemetry into alerts that help an analyst investigate unusual activity."
category: Detection Engineering
tags:
  - Authentication
  - Detection
technologies:
  - Splunk
pinned: false
draft: true
---

Authentication telemetry is most useful when an alert explains what changed and gives an analyst enough context to decide what to investigate next.

## Start with a clear question

Choose a behavior worth investigating, such as a burst of failed sign-ins followed by a success, or a sign-in from an unfamiliar location after a long period of inactivity. Keep the first rule narrow enough that you can explain why each result matched.

## Add context before raising an alert

Group events by account and time window, then include the source address, application, result, and relevant identity context. A detection should help an analyst distinguish a real change in behavior from routine retries or expected travel.

## Tune with evidence

Review a sample of matches with the people who respond to alerts. Record which signals were useful, which benign patterns recur, and what additional context would make the alert actionable. Adjust the logic based on those observations and document the reason for each exception.
