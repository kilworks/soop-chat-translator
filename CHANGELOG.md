# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Report a wrong translation from the chat: point at a translated line and press the flag. You see the exact text, say what is wrong and what it should say, then the extension copies it and opens the right Discord channel. It sends nothing itself, and mentions and links are taken out.
- Options, About: "Report a bug" copies a form with your version, browser and engine and opens Discord. "Correct the interface text" does the same for a badly translated button.
- After 200 translated lines on a page, the chat invites you once to report wrong translations. It never asks again.
- These texts are translated in all 43 languages.

### Fixed

- A nickname after @, or after the full-width ＠ the Korean keyboard types, is read whole in any script (Korean, Japanese, Hindi, Persian, with a dash, a dot or an accent): it stays out of the translation and is no longer translated as a word. The same goes for the message you write. A full stop right after the nickname stays outside it, and so do words written right after a Latin nickname in Korean, Japanese, Chinese or Thai ("@user안녕하세요" translates "안녕하세요").
- A copied translation report no longer shows a nickname typed after the full-width ＠, or one with Korean, Thai or Hindi marks, symbols or joiners in it: the whole name becomes @user. Links typed without https or a path (example.com, an e-mail address) become [link].
- When Google's answer for a group of messages cannot be read and it starts refusing them one by one, the extension leaves it alone for a moment instead of asking again at once. The other services take over meanwhile.
- A line whose translation was still on its way when you changed the reading language no longer comes back in the old language.
- A live opened while paused, or waiting for a manual start, now translates the lines already on screen when you resume or start it. They used to stay untranslated: only the lines that came after were read. The chat of a paused live still on screen after you move to another one is not taken for the new live's, down to its very last line, and lines that came in a hidden tab stay with the live they were said in.
- Arriving on a paused or not yet started live takes our translations of the previous one off the lines still on screen, so they can never sit under the new live's messages.
- In the writing preview, an @mention or a link that holds something shaped like an emote name ("@pepeLaugh") is kept whole instead of being cut.
- A writing preview asked before you changed its language no longer lands over the one in the new language.
- In "translate on hover" mode, a reused chat row no longer keeps the "…" of the message it held before.

### Changed

- The "…" that marks a line waiting for its translation appears after one second instead of a quarter of a second, so it no longer flashes on lines that are translated right away. In "translate on hover" mode it still comes at once, since you asked for that line.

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
