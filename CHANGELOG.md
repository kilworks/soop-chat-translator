# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Options, Display: "Keep messages deleted by a moderator", off by default. On, the lines of a viewer a moderator kicks out stay readable, marked "Deleted", with the author's name, the words and their translation, each under the line before it. The oldest lines SOOP trims and a cleared chat keep nothing. Opening another live, or turning the option or the translation off, removes every kept line.
- Report a wrong translation from the chat: point at a translated line and press the flag. You see the exact text, say what is wrong and what it should say, then the extension copies it and opens the right Discord channel. It sends nothing itself, and mentions and links are taken out.
- Options, About: "Report a bug" copies a form with your version, browser and engine and opens Discord. "Correct the interface text" does the same for a badly translated button.
- After 200 translated lines on a page, the chat invites you once to report wrong translations. It never asks again.
- These texts are translated in all 43 languages.
- Options, Filters: "Languages I already read". Messages in the languages you tick stay as they are, everything else is translated.
- Options, Filters: "Hide messages from blocked users", off by default. On, their messages and stickers leave the chat, those already on screen included. Turning it off brings them back.

### Fixed

- SOOP emoticon codes (`/name/`) in a message you write are no longer sent to the translation engine, and stay as typed.
- The play button of the chat bar now translates when the extension was switched off from the popup, the options or the shortcut.
- A chat flooded with emoji costs less again: a message with no sign of an address is no longer searched for one.
- An address with an apostrophe or a quote in it ("https://example.com/a'b?token=abc") stays whole, and so does one without https when more of it follows wide punctuation ("x.com/a，b?token=abc"). Their end was sent to the translation service. A sentence around a site is still translated.
- In the writing preview, a name or an address right behind a laugh typed "www..." stays as typed ("www...@별빛"). It was sent to the translation service.
- A nickname after @, or after the full-width ＠ the Korean keyboard types, is read whole in any script (Korean, Japanese, Hindi, Persian, with a dash, a dot or an accent): it stays out of the translation and is no longer translated as a word. The same goes for the message you write. A full stop right after the nickname stays outside it, and so do words written right after a Latin nickname in Korean, Japanese, Chinese or Thai ("@user안녕하세요" translates "안녕하세요").
- A copied translation report no longer shows a nickname typed after the full-width ＠, or one with Korean, Thai or Hindi marks, symbols or joiners in it: the whole name becomes @user. In the two lines taken from the chat, so does one with ":", "#" or brackets in it. Links typed without https or a path (example.com, an e-mail address) become [link].
- When Google's answer for a group of messages cannot be read and it starts refusing them one by one, the extension leaves it alone for a moment instead of asking again at once. The other services take over meanwhile.
- A line whose translation was still on its way when you changed the reading language no longer comes back in the old language.
- A live opened while paused, or waiting for a manual start, now translates the lines already on screen when you resume or start it. They used to stay untranslated: only the lines that came after were read. The chat of a paused live still on screen after you move to another one is not taken for the new live's, down to its very last line, and lines that came in a hidden tab stay with the live they were said in.
- Arriving on a paused or not yet started live takes our translations of the previous one off the lines still on screen, so they can never sit under the new live's messages.
- Changing a setting in the half second after you open another live no longer translates its first lines twice, and nothing goes on reading the page when you leave for one that has no live.
- In the writing preview, an @mention or a link that holds something shaped like an emote name ("@pepeLaugh") is kept whole instead of being cut.
- A writing preview asked before you changed its language no longer lands over the one in the new language.
- In "translate on hover" mode, a reused chat row no longer keeps the "…" of the message it held before.
- A message no longer gets the translation kept for another one that differs only by its end. "nice 👎" showed the answer of "nice 👍", "50€" the one of "50$", and a question the one of the same words without the question mark. Translations already stored are asked again once.
- When a translation service stops answering for a group of messages, the next one of your list is asked in time. A timer late by a millisecond was enough to leave the whole group untranslated.
- When Chrome's on-device translation stops or stalls, the next line starts it again. Every line of that language used to fail until the page was reloaded.
- A server error from Google no longer loses the line: the same request goes out once more through Google's other address before the next service is asked.
- The writing preview leaves chat commands alone. "/w name message", "/ban name" or "!command text" was translated whole, name and command included, and Tab put that in the message box. Behind "/me", or a "!command" followed by three words or more, only the sentence is translated and the command stays as you typed it. A title or a name behind "!sr", "!songrequest", "!play", "!so" or "!shoutout" is never translated, in the chat either, however long it is.
- A "!command" followed by a sentence in Japanese, Chinese or Thai is translated, in the chat and in the writing preview. These languages put no space between words, so the whole sentence counted as one word.
- The chat stays on its newest line when you come back to the tab. A translation asked before you left could land under the last line while the tab was hidden, and the chat then stayed stuck above its end.
- The writing preview keeps the "!", the capitals and the emoji you add. After a pause, "hola" then "HOLA!" still offered the translation of "hola", and Tab put that in your message.
- Drafts translated by the writing preview are no longer written to the translation cache on your device. The page remembers them until it is closed or reloaded.
- A message made only of emoji is never sent to be translated. Those built from several signs (a heart on fire, a flag with a symbol, a keycap digit) were taken for words: under emoji spam they used up requests meant for real sentences.
- Emoji spam and fast chats cost the page less: the language of a line is looked up once instead of three times, and a translation that comes back for a line that changed finds its place faster.
- When someone writes a message, then another, then the first one again, the first line keeps its translation after you change the reading language or the display, or scroll back up to it. It was taken for a repeat of the later one and stayed untranslated.
- Writing in Japanese, Korean, Chinese, Hindi and the other languages with their own script: a short line such as "petit stream" is no longer spelled out by sound when you read in French, Spanish, Portuguese or Italian. Common stream phrases ("bon stream", "bonne année", "dommage", "que crack") are translated by what they mean.
- After a change of reading language, an error or a second attempt still on its way for the old language no longer lands on the line.
- A link, even written without https ("example.com/page"), comes out of the translation exactly as it was typed, in its place in the sentence, and your glossary leaves it alone. It used to be cut out, and "go to example.com/page for the gift" reached you as "go for the gift". Words with a dot that only look like a link are kept as words.
- Names such as "macOS", "youTube", "gtaRP" or "afreecaTV" are no longer taken for emotes and dropped from the sentence in the writing preview.
- A word shouted at its end reads better: "letsGOOOO" is no longer dropped by the writing preview, and the chat asks for it in small letters, where it came back half translated.
- Words typed against an emoticon are no longer stuck together before being translated.
- While the writing preview refreshes after you typed more, Tab no longer moves you out of the message box, and Escape closes the preview for good.
- Writing Korean or Vietnamese: Tab, Escape and Ctrl+Enter act on the preview even while the last letter is still open. They did nothing there, and Tab left the message box. With Japanese or Chinese they stay with the input method while it composes a word, and no longer reach the site. In the language lists, the Enter that confirms a word no longer picks a language.
- On a Mac, Cmd+Enter pressed on a word still open puts the translation in the box once the word closes. It was lost.
- DeepL is tried again as soon as you correct its key, and a message you write in another language no longer puts Google ahead of a DeepL that works.
- One blank answer from Google among others no longer makes the extension give up on that service for a moment.
- Your glossary writes "$" signs exactly as you typed them.
- Two settings changed at the same moment are both kept.
- Options, Providers: the DeepL allowance is the one of the key in the box. Another key showed the numbers of the first one for half a minute, and a wrong key showed "0 / 0".
- Options, Advanced: the numbers follow a cleared cache and reset statistics at once.
- The numbers of the day start again at midnight, even before the first line of the new day. The popup's "Today" showed yesterday's.
- Options, Activity: the languages seen in chat have their names in the interface language you chose, not in the one of the browser.
- Options, Display: a slider is saved when you let it go. Dragging it could use up the saves the browser allows in a minute, and the settings were then refused with a message about your lists.
- The counter of the bar no longer falls back to zero when the site redraws the chat.
- A translation you double-click to copy no longer stays pale.
- Options, Filters: a blocked word is also found when its capitals are other letters ("scheiße" hides "SCHEISSE", the Turkish "sıkıcı" hides "SIKICI") and when it is written in bold or wide letters ("𝗖𝗮𝘀𝗶𝗻𝗼").
- A message that holds an invisible character no longer sends "KEKW" or laughter to be translated, nor gets the same message translated twice.
- The writing preview comes back when you type again a text you had just erased.
- Lines that a word taken off the blocked list gives back are translated too.
- With translation off, resting the pointer on a line asks nothing, and the retry button no longer replaces a good translation with an error.
- The language button in the message box comes and goes with its setting, without reloading the page.
- Reading in Portuguese (Portugal) gives the Portuguese of Portugal with Google: "autocarro" and "casa de banho", no longer the Brazilian "ônibus" and "banheiro". Messages already translated change within three days. A browser set to "Portuguese" alone reads in Brazilian.
- English chat slang is translated by what it means: "he is cooked", "no cap", "he got clapped" or "this game is mid" came back as cooked food, a bottle cap, applause and a half. Expressions that can also be meant literally are left as they are.
- Options, Filters: every filter now applies to the messages already on screen, not only to the next ones: languages, channels, users, bots, minimum length and glossary. Taken off, it gives the translations back.
- In a translation into Arabic, Hebrew or Persian, the @name a reply starts with keeps its place at the start of the sentence, on the right, and the punctuation goes to the correct end. The name used to turn the whole sentence left to right. The same goes for the writing preview. A nickname with a dash or a dot ("@moon-light") counts whole.
- Options say what three settings really do. Saving DeepL depends on the language you translate into, not on the one of the chat. Lines clearly in your language are skipped even with "Skip messages already in target language" off. With "On-device only", the options now say that the compose preview is off, since nothing is sent online.
- Chat slang in French, Spanish, Portuguese, German, Italian, Turkish, Polish, Russian, Indonesian, Japanese, Korean and Arabic is translated by what it means, for about 110 expressions: "oh la vache" came back as "oh the cow", "que onda" as "what a wave", "ないす" as "Noisu". The message on screen does not change.
- An @name inside a sentence stays in its place in the translation. "merci à @a et @b pour le raid" came back as "@a @b thanks to and for the raid". A name typed right after a Korean word ("고마워@name") is read as a name too. The translation service still never sees the name, and names that open a message stay in front.
- Options, Providers: the numbers of your DeepL key are named "characters used". They said "used this month", but the free plan of DeepL gives its characters once.
- Back on a tab that was hidden, the lines that came in meanwhile are read once. They were read twice.
- The bar and the statistics count a line once when a setting makes the extension read the chat again.
- The name of someone who already wrote in this chat, typed without its @, stays as typed in the translation when it cannot be a word ("bob_99", "Shadow7", or "bluemoon" for "BlueMoon", not "pepper", "gr8" nor "honeycomb"). It could come back translated. Your own glossary still wins.
- A laugh no longer decides the language of a line: "abi ne bu kkkkk" was taken for Portuguese and "no puedo mas wkwk" for Indonesian. The words are read without it.
- Japanese typed in Latin letters, such as "nani kore yabai", is translated with Google. It came back as it was, or was read as Italian or Slovenian.
- "donated 555" keeps its amount in the translation: 555 and 2333 are laughter beside Thai or Chinese only.
- A shouted "no" at the start of a sentence no longer turns it into its opposite. "nooo se me ha cortado el wifi" (my wifi went down) could be asked a second time as "no se me ha cortado el wifi" (it did not). The same goes for "nãooo", "nieee", "nuuu", "neiiin", "nooon" and the others. When nothing else in the line is stretched, a line the service hands back now stays untranslated.
- A link typed without https stays whole and in its place in the writing preview. "rejoins discord.gg/abcXYZ pour jouer avec nous" lost "abcXYZ", which came back at the end of the sentence. A message that is only such a link gets no preview, as with https.
- The writing preview keeps every @name and link when MyMemory answers in place of Google. "@some_user no vas a ganar hoy" came back as "⟧ you won't win today ⟦0", or without the name, and a link was glued to the next word. What loses its place goes to one end of the sentence.
- "amig@s" is a word for the writing preview too. "merci@Rose" and "hola@별빛" still keep the name.
- The writing preview translates a message of one Chinese or Korean character that is a word, such as "好", "对" or "네", as the chat already does. Laughter in one character ("草", "ㅋ") is still left alone.
- The question mark, comma or full stop that ends an Arabic, Urdu or Hindi sentence is no longer taken for the end of a link, in the chat and in the writing preview alike. "discord.gg/abc؟" opened a wrong address.
- An address followed by wide punctuation and by another https glued behind a letter ("https://example.com/a，seehttps://example.com/b?token=abc") stays whole. Its end was sent to the translation service.
- In the writing preview, a Japanese laugh typed "www..." is no longer taken for an address: the sentence behind it is translated.
- A Chinese or Japanese sentence right behind an address that starts with https or www is translated: in "https://example.com/a，太好笑了", everything up to the next space was taken for the address. Wide punctuation such as "，" "。" "！" now ends it, unless the address already has a "?" or a "#", or a "/", "?", "&", "=" or "#" follows before the next space or the next https: then it stays whole, and nothing of it is sent. A title in a pair of wide brackets, such as "C（言語）", stays in the address too.
- FACEIT stays FACEIT in the writing preview, as in the chat. "i hate faceit so much" was sent as it was, and Portuguese made "encarar" of the name.
- A click on the writing preview with the right or middle button no longer replaces the message you typed. Only the left button inserts the translation.

### Changed

- The "…" that marks a line waiting for its translation appears after one second instead of a quarter of a second, so it no longer flashes on lines that are translated right away. In "translate on hover" mode it still comes at once, since you asked for that line.
- Options, Filters: a blocked word is also found when it is disguised. "fish" hides "fiiish", "f1sh" and "f!sh", "casino" hides "c@sino" and "casino777", and a star at the end takes everything that starts the same ("viewbot*"). Short words and real words around them are left alone.
- With languages picked in the allowlist, a line whose language the extension cannot tell is now translated instead of dropped. If the service finds it is in a language you did not pick, the line is left as it is.
- Options, Filters: picking one variant of a language in the allowlist takes the others too. "Portuguese (Brazil)" alone let no Portuguese message through.
- Options, Filters: the address of a live pasted in a channel list ("play.sooplive.com/streamer/123") counts as its streamer, in the lists you already saved too. It matched nothing, and in the channel allowlist it stopped every translation.
- Options, Advanced: exported settings now hold your paused channels and the language kept for each channel, as in Kick Chat Translator. A line beside the button says that channel names are in the file. Importing a file without them keeps yours.
- Options, Filters: a comma in the blocked words separates two of them. "fish, spam" on one line hid nothing, it now hides both. A list saved before is read that way too, and the comma of a number ("10,000") is left alone.
- Options, Filters: the name of an emoticon in the blocked words hides the messages that use it. "샤방" only hid messages where the name was typed as text, not those showing the picture.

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
