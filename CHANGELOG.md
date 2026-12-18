# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-18

### Added

- Live chat translation for SOOP lives (`play.sooplive.com`), built from Douyin Chat Translator 1.0.0, itself a sister of
  Twitch Chat Translator.
- A platform layer for SOOP's chat (`src/content/platform/soop.ts`), read signed out on real lives: notices, gifts, stickers
  and arrivals left alone, emoticon codes kept out of the text, channel language taken as Korean.
- The compose preview in Korean and the writer for SOOP's message box. Not tested on the real site, which asks for a SOOP
  account; the settings say so.
- The interface in 43 languages and a cyan accent.
- A live tool (`test/e2e/soop_live.py`) and a drift check (`scripts/dom-drift.ts`) for the day SOOP changes its page.

### Removed

- Everything that belonged to Twitch: 7TV, BetterTTV and FrankerFaceZ emote lists, the channel language lookup, VOD and clip
  replay, and their permissions.
- The statistics question: no statistics account exists for this extension, so it asks nothing and sends nothing.
