# Security blog starter

A static Nuxt site for publishing security articles from Markdown. Posts are versioned with the source code and published to GitHub Pages after changes are merged to `main`.

## Write a post

Create a Markdown file in `content/blog/`, for example `content/blog/session-security.md`:

```md
---
title: "Session Security Notes"
date: "2026-12-01"
summary: "A short description shown on the article list and in search previews."
category: Web Security
tags:
  - Web Security
# Optional: omit this field when an article is not about a specific product.
technologies:
  - Entra ID
links:
  - label: "Related documentation"
    to: "https://example.com/docs"
pinned: false
draft: false
---

Write the article in Markdown. Fenced code blocks receive syntax highlighting.
```

Use `category` for a broad topic, `tags` for concepts or techniques, and the optional `technologies` list for specific products or platforms. Add optional `links` entries with a `label` and `to` URL to show related resources on the article page. Set `pinned: true` to feature an article at the top of the homepage. The homepage supports text search and category, tag, and technology filters. Posts with `draft: true` appear with a Draft label on the local dev server and are excluded from the generated production site. Use a feature branch and pull request to review changes; merge approved changes to `main` to trigger deployment.

Filter selections are shareable URL query parameters: `?category=Detection%20Engineering`, `?tag=Authentication`, `?technology=Splunk`, and `?q=sign-in`. Article category, tag, and technology links open the homepage with that filter selected.

## Run locally

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and edit the public site values to change the name, tagline, description, optional logo, source link, and navbar project links. `NUXT_PUBLIC_NAV_LINKS` is a JSON array of `{ "label": "Project", "to": "https://example.com" }` entries. These values are baked into the static output during generation. In GitHub, configure matching repository **Actions variables** (`SITE_NAME`, `SITE_TAGLINE`, `SITE_DESCRIPTION`, `SITE_LOGO`, `SOURCE_URL`, `NAV_LINKS`) to brand and configure the published site; set `NAV_LINKS` to the JSON array without surrounding shell quotes.

Build the static site locally with `npm run generate`. Nuxt writes the deployable files to `.output/public`.

## GitHub Pages setup

In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. The workflow builds on pushes to `main` and manual dispatches from the Actions tab.

The workflow defaults to `/`, which is correct for the custom domain. Configure `random-it.ninja` in the repository's **Settings → Pages → Custom domain** field. If you later deploy at `username.github.io/repository-name/`, add a repository Actions variable named `SITE_BASE_URL` with the value `/repository-name/`.

GitHub Pages serves a static site publicly. Review articles and assets for secrets, private information, or details you are not ready to publish before merging.
