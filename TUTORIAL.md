# SOOP Chat Translator: user guide

Read the chat of a SOOP live in your language, as it arrives, without a SOOP account. This
guide gets you from zero to translated chat in a few minutes. No coding needed.

---

## Quick start (3 steps)

1. **Install** the extension (see below).
2. Open any live on **play.sooplive.com**. A bar appears at the top of the chat: **Translating**.
3. That's it. Messages in other languages now show a line in your language underneath.

> On **Chrome/Edge** it can run fully **on the device** (free, no quota).
> On **Brave** (or for the best European languages anywhere), add a **free DeepL key**: see
> ["Best quality"](#best-quality-free-deepl-key) below.

---

## Install

### Chrome / Brave / Edge

You load it as an "unpacked extension".

1. Unzip `soop-chat-translator-...-chromium.zip` to a folder you'll keep.
2. Open your browser's extensions page:
   - **Chrome**: `chrome://extensions`
   - **Brave**: `brave://extensions`
   - **Edge**: `edge://extensions`
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the **unzipped folder** (the one containing `manifest.json`).
5. (Optional) Pin the icon so it's always visible.

Open a SOOP live and you're ready.

### Firefox (128+)

1. Unzip `soop-chat-translator-...-firefox.zip`.
2. Open **`about:debugging#/runtime/this-firefox`**.
3. Click **Load Temporary Add-on...** and select the **`manifest.json`** in the unzipped folder.
4. Open a SOOP live: you're ready.

> **Temporary install:** Firefox removes it when you restart the browser. Requires **Firefox 128+**.

---

## Using it

### Where it works

The chat of a live opened at `play.sooplive.com/<streamer>/<number>`, signed in or not. Signed out, SOOP locks
part of each viewer's name; the messages themselves are complete. Lives played inside www.sooplive.com
and the phone app are not covered.

### The bar at the top of chat

- **Translating** means it is on.
- Its buttons set the language you read in, pause or resume this channel only, and open the **Options** (gear).

### Where translations show

Under each message written in another language, by default:

> **someone**: 방송인 노래 진짜 잘한다
> The streamer sings really well

You always keep the original message. Emoji stay as they are. The lines SOOP writes itself
(notices, arrivals, gifts) are left as they are.

### Re-translate a message

Hover a translation and click the small **⟳** to translate it again (handy if a result looks off:
it asks again, ignoring the cache).

### Write in Korean

> **Not tested with a real account.** Writing in SOOP chat requires a SOOP account, and this part was
> built and checked without one. Signed out, SOOP refuses messages and the extension adds nothing to the box.

Type in your own language. A preview above the message box shows your message in Korean. Press **Tab** or
click the preview, and that version replaces what you typed. **Ctrl/Cmd+Enter** always inserts it. Nothing
is ever sent for you: you press send.

### Keyboard

- **Alt+Shift+T** turns chat translation on or off.
- **Alt+W** turns the compose preview on or off.

Both can be changed in your browser's extension shortcuts page.

---

## Choose your language and look

Open **Options** (the gear on the bar, or right-click the icon and choose Options).

- **Display tab**
  - **Translate everything to**: the language you read in.
  - **Display style**: under the message (default), on the same line, in place of it, or only on hover.
  - Toggles for keeping the original, showing the language badge, and more.

---

## Best quality: free DeepL key

DeepL gives the nicest translations for European languages. The key is **free**; it takes about
2 minutes to create.

1. Go to **<https://www.deepl.com/pro-api>** and sign up for the free API plan.
   - What the free plan covers is set by DeepL and has changed: new accounts get 1,000,000 characters in total, not per month. Check the page when you sign up.
2. Copy your **Authentication Key**.
3. In the extension, open **Options, Providers**:
   - Paste the key into **DeepL, API key**.
   - If the key ends with **`:fx`**, set **Plan = Free (api-free.deepl.com)**.
   - In **Cloud engines**, click **+ DeepL** and move it to the top with the up arrow.
4. Done: chat now translates through DeepL.

> No key? It still works with **Google** and **MyMemory** (free, no signup), just with stricter
> limits in very busy chats.

---

## On-device translation (Chrome / Edge)

If your browser has it (Chrome and Edge 138 and later; **Brave disables it**), you can translate
**locally, with no key, no quota and no network**:

1. **Options, Providers, Engine**: pick **"On-device first"** (the default is cloud first) and keep **"Enable on-device translation"** on.
2. The first time a language appears, click the **"Local"** chip on the chat bar (or the language
   button in Options) to download its model **once**.
3. After that, that language translates on your computer.

Where it isn't available, the extension uses the cloud chain instead. Nothing to do.

---

## Handy options

In **Options**:

- **Filters**: skip bots, mute users or channels, hide lines containing a word, or translate only
  the languages you pick. *(Leave these empty if you want everything translated.)*
- **Advanced**
  - **Pause when tab is hidden** (on by default): background tabs don't translate, so they never
    spend your DeepL quota while you're not watching.
  - Cache size, speed, per-channel limit, backup and restore.
  - **Reset all settings to defaults**: fixes any odd state in one click.

---

## Nothing is translating?

Run down this list:

1. **Does the bar say Translating?** If it says **"Translation off"**, press the play button on the bar to turn it on.
2. **Is this channel paused?** The pause button on the bar is per channel. A channel is the streamer id in the
   address: `play.sooplive.com/<streamer>/<number>`, and the lists in **Filters** take that id, not the display name.
3. **Are you watching the tab?** Background tabs pause by design. Bring the tab to the front.
4. **Filters**: if you set a channel allowlist or a source-language allowlist earlier, it may be
   hiding everything. Clear them, or use **Options, Advanced, Reset all settings to defaults**.
5. **Same language**: messages already in your target language aren't translated. SOOP chat is almost
   all Korean, so a Korean reading language leaves nearly everything alone.
   The bar then says **"Chat in your language"**.
6. **DeepL not used?** Make sure the key is pasted **and** DeepL is in the chain (Options,
   Providers), with **Plan = Free** for an `:fx` key.

---

## Privacy

- No account with us and **no server on our side**.
- On-device only mode: nothing leaves your computer, and the preview of your own messages is off.
- Otherwise a message's text goes **only** to the translators in your list, the next one when the first fails, only to be translated.
- No usage statistics: this version sends none and never asks.

Full details in [PRIVACY.md](PRIVACY.md).

---

Questions or bugs: open an issue on the GitHub repository.
