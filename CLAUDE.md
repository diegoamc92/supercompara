# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`scarp-precios-chile` — a price scraper targeting Chilean retail/e-commerce sites. The project is in early initialization; no source code exists yet.

## Environment

The project routes Claude API calls through a local proxy:

```json
ANTHROPIC_BASE_URL=http://127.0.0.1:8787
```

This is set in `.claude/settings.local.json`. Ensure the proxy is running before using Claude-powered features.
