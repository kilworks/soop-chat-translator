# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- "Translate slang", in the popup and in Filters: on, slang and abbreviations are put in plain words before the translation, in every language that has a table; off, messages are translated as typed. It is on for everyone at first, and takes effect at once.
- Options, Display: "Keep messages deleted by a moderator", off by default. On, the lines of a viewer a moderator kicks out stay readable, marked "Deleted", with the author's name, the words and their translation, each under the line before it. The oldest lines SOOP trims and a cleared chat keep nothing. Opening another live, or turning the option or the translation off, removes every kept line.
- Report a wrong translation from the chat: point at a translated line and press the flag. You see the exact text, say what is wrong and what it should say, then the extension copies it and opens the right Discord channel. It sends nothing itself, and mentions and links are taken out.
- Options, About: "Report a bug" copies a form with your version, browser and engine and opens Discord. "Correct the interface text" does the same for a badly translated button.
- After 200 translated lines on a page, the chat invites you once to report wrong translations. It never asks again.
- These texts are translated in all 43 languages.
- Options, Filters: "Languages I already read". Messages in the languages you tick stay as they are, everything else is translated.
- Options, Filters: "Hide messages from blocked users", off by default. On, their messages and stickers leave the chat, those already on screen included. Turning it off brings them back.

### Fixed

- The language list of the bar: a favourite language could not be found by typing its name. It now shows up like the others.
- The language list of the message box: Left and Right moved the focus out of the search field, and Down skipped the first language.
- A name or a link in a message no longer decides its language: a Russian line to "@czar123" was sent as Polish.
- Accents typed apart from their letter (some Vietnamese and Mac keyboards) are read as one letter. "yayy" is no longer Finnish, and a lone word beside a drawn face (ヽ(´▽`)ノ) is read as it is alone.
- English slang: "ur twitch sub" is a subscription, "what does unc mean by that" is about someone, "big W o7" is a win, "THAT'S A W clip" is praise, "young blud" stays as typed, "this fire" is amazing.
- French and other slang is also put in plain words beside an emoji such as a red heart. Portuguese abbreviations inside a name or a hashtag stay as typed.
- With "On-device only" chosen while lines waited to be hovered, hovering one still sent it to a cloud service.
- A draft: the language after "!tts:fr" stays with the command, an emoji typed against an "@name" stays whole, and a line break beside an emote no longer glues two words.
- When the computer's clock went back, a translation service that was resting for a second or two stayed out for as long.
- Translation on the device: a model that cannot be loaded is left alone for a minute after three tries, and pressing the download button twice loads it once.
- Lingva: an address pasted with a space works. MyMemory: a line in Traditional Chinese is no longer taken for Simplified.
- Changing the interface language also writes the notes on the lines already on screen in the new language.
- Popup, with "Translate a channel only after I switch it on in the bar": a channel you started, then paused from the bar, reads "Paused on this channel" with Resume, not "Not started". Resume takes one click on a channel you had also paused before choosing that option. In Chinese and Cantonese, the card names the channel with the same word in both cases.
- English slang read by the words around it: "drop W to reset Q" names a key, "smurfing this game" is dominating it, "alr spoke about it" is already, "make ure" is make sure. A name, a thing or a word cut by an emote stays as typed ("on np", "tmi list", "L OMEGALUL SER").
- With "Translate a channel only after I switch it on in the bar", the popup said "Paused on this channel" about a channel you had simply not started. It now says "Not started on this channel", with a Start button, in all 43 languages.
- Popup: in the longest languages (Tamil), a button could stick out of its card, cut by the popup's edge, and the popup could pass its 600 px and scroll. Options, About: a long word no longer runs out of its card at high zoom.
- A draft whose command is glued to its sentence ("!tts:hola amigo", "!加油，大家") kept the first words, or all of it, out of the translation. The command now ends where its letters do.
- The preview of your draft jumped to the top of the page while our own language menu was open. It stays on the message box.
- Options, Providers: DeepL read "Needs a key" or "Paused" until the page was opened again, even once its key was saved or corrected.
- "thats ure problem" and "is that ure dog" were read as "you're". They now give "your".
- After an outage, a line refused for itself (no translation for it) cancelled the retry already on its way: on a quiet chat, the lines left untranslated were not asked again.
- The bar read "Translating" on a chat where nothing was translated. It now says "Chat in your language" when the first lines need no translation, and "Translation failed", with a grey dot, while no translation service answers.
- "Retrying shortly" was not true on a quiet chat: a refused line waited for another message. One line now tries again on its own every 40 seconds until a service answers.
- Some translations ended with a blank line, and so did lines marked "Translation failed": the retry arrow, hidden until you point at the line, went to a line of its own. The arrow and the report flag now appear just above the end of the translation.
- When the services answered "too many requests" on a quiet chat, every line said "Translation failed" while the bar went on saying "Translating". After three such lines in a row, the bar says so too.
- "Translation failed" on the bar was cut to a few letters when the on-device button came beside it, "Не…" in Russian. It now has a line to itself.
- An English chat held about 40 MB of memory for the slang rules and froze for a moment on its first lines.
- A line that is only 主播 (the streamer) came back in French as "banderole" and in Spanish as "serpentina".
- English slang read with the words beside it: "bro cannot calculate smh" came back in German as "bro cannot count with disappointments", "L mods" as a loss, "yo what is this" with "yo" left as typed. They are now set apart or said plainly, and so are "tuff", "dis", "bout to" and "chat" when viewers are called.
- English slang that came back wrong: "hard af" as "dur comme de la merde", "my goat" as the animal or a broken phrase, "he is so locked in" as locked up, "he looks sus" as wary, and "ig" for Instagram as "I guess". "Ight" and "srsly" are said in full.
- Chat slang and abbreviations in Spanish, Portuguese, German, Russian and Polish, and a few in Turkish, are understood inside a sentence: "wey" came back as "wow", "скок" (how much) as "jump", "beka" (funny) as a burp, and the German "nd" lost the "not" of its sentence.
- Chat slang in Japanese, Korean, Chinese, Vietnamese, Thai and Indonesian is said plainly before the translation: 主播 (a streamer) came back as "anchor", 방종 (the end of the stream) as "self-indulgence", 鯖 (a server) as "mackerel", and `thua r` (lost already) as "lose r".
- The words of a live stream are understood in English: "tysm for the sub" came back in French as "tysm pour le sous", and now thanks for the subscription. Subtitles, a player sent in and the sandwich stay what they are.
- About sixty more English abbreviations ("g2g", "otw", "fkn", "deadass"), and slang written in full ("bet", "stop yapping", "he is crashing out") where the line shows the chat sense: "I bet 5 bucks" goes as typed.
- "i gtg see you tomorrow" was read as "I must go see you tomorrow".
- A small "w" inside an English sentence was read as a win: "come chat w me" is now "with me", and "max w first" stays a key. "She milked a goat" is about the animal again, and a site, a name, a command or an emote that holds an abbreviation is left alone.
- Some fifty more English chat abbreviations are spelled out before the translation: "idgaf what he says" came back in French as "idgaf ce qu'il dit", and now as "Je m'en fous de ce qu'il dit".
- They are read alone too: "wdym" was taken for Polish and came back as "smoke". The letters that are a word elsewhere (`ty` in Czech, `hru`, `kys` in Danish) count only in a line or on a channel in English.
- Korean typed by its first consonants ("승급 ㅊㅋㅊㅋ", "다들 ㅎㅇ") is translated, where it came back as "lol" or "haha". "ㅈㅅ" is said as an apology only alone or behind a few set reasons: it is also short for suicide. About thirty Japanese and five Korean chat lines are too: "おつです", "それは草", "こんちゃ", "킹받네", also with a laugh glued behind.
- Chat spelling of five more languages is understood: some fifty words such as "vcs", "vdd" (Portuguese), "mtn", "jsuis" (French), "gwn", "idd" (Dutch), "knk", "geliyo" (Turkish) and "nush", "bn" (Romanian) are written in full before the translation. Only in a message surely in that language, and never in a name, a link or a command. The message on screen stays as typed.
- In the writing preview, words in Chinese, Japanese, Korean or another script written without spaces, glued behind a bare www address ("www.example.comで見て"), are translated. With a path, a query, a fragment or a sign-in, nothing of it is sent.
- A line MyMemory reads as Traditional Chinese is badged as such, and no longer as Simplified Chinese.
- The tooltip of a line left for being too short is written in the language of the chat, and no longer in English.
- One stored setting this version cannot read, written by a newer version on another synced device or damaged, no longer resets all the others. It stays in sync as it was until you change that setting.
- Damaged counters no longer stop translations: what cannot be read counts from zero.
- The switches of the popup and its "order in options" link are easier to press with a finger: 24 px high instead of 20 and 16, at the same popup size.
- Japanese and Korean chat: `ﾅｲｽ` handed back as `ナイス` is no longer shown as a translation, an English line with `(づ￣ ³￣)づ` or `ヾ(´〇`)ノ` is no longer taken for Japanese, a name such as `yabai123` stays as typed inside a line of Japanese in Latin letters, and a Korean particle typed right after a link with a query goes back to the sentence.
- Firefox: closing the options with a number half typed saved it. 190 on the way to 19000 in the cache size deleted most of the cache. Like in Chrome, only a higher number is kept then.
- Firefox: every page, popup and chat opened left a "blocked eval" error in the console. The settings reader no longer tries it.
- Firefox, in Korean, on a very narrow options page: the title of the engine card was cut in two.
- The bar's power button works while translation is off everywhere, and says that it turns it on everywhere. What you paused stays paused. In manual start it also turns on what you had paused before.
- When the browser refuses to save a change made on the bar, the bar shows what is really on, and no longer "Translating".
- The options page shows what another tab or device changed while it is open, and leaving a list you did not edit no longer writes its old content back.
- Two tabs that pause or resume at the same moment both keep their change. A list changed on another device is no longer overwritten when you come back to its field without typing. Pausing one more than 50 is refused with a message, where the oldest pause used to be lifted.
- A switch in the options or the popup stays on what is really saved when the browser refuses the change several times in a row.
- A MyMemory address typed with spaces around it is accepted, without the spaces.
- The popup no longer scrolls when a DeepL key is saved, and a "Not saved." message gets two lines.
- At 400% zoom the options page showed an engine's name as one letter, cut every language button to a letter or two, and scrolled sideways on the Activity and Advanced tabs.
- In Arabic, Hebrew and Persian, the lists in the options no longer show "!fish" as "fish!", and our notices and questions are written right to left.
- Arrow Down from "Auto" in the bar's language list goes to the first language, not the third, and Arrow Up from any language of the first row reaches "Auto".
- The list of the button under the message box closes when the bar's list opens, instead of staying open across it.
- A screen reader hears which interface language is chosen.
- The counter on the bar is easier to read: it was under the 4.5 to 1 contrast text holds.
- A name typed with two "@" in a list matches again, and "click again to confirm" no longer gives up early on a second use.
- When Google answers a whole group of lines with nothing while it still translates them one by one, the lines are asked alone and Google is no longer set aside for every language.
- A name in capitals beside Korean, Japanese, Chinese, Arabic or Thai words stays in capitals for the engine: "US 서버" is the US server again.
- A one-syllable word after an emoji is translated with its line in Korean, Japanese and Chinese: "진짜? 😂 네" lost its "yes".
- A foreign word quoted in a sentence no longer names the whole line: "how do you say 사랑해 in korean please" is English.
- A Japanese or Korean face such as "(*^^*)" no longer changes the language of the line it is in, and a face alone or a laugh with tears ("ㅋㅋㅠㅠ") is not sent to be translated.
- Korean typed in Latin letters is translated when it is a line of its own: "annyeonghaseyo", "gamsahamnida", "daebak". Google handed it back as typed.
- A Japanese word typed in Latin letters on a line of its own ("yabai", "omedetou", "daijoubu") is translated: "yabai" came back as "thank you" and the others as typed.
- A Japanese word glued to figures ("yabai123") is read as a name, not as a Japanese sentence.
- Our Japanese and Korean text says its language to the browser: Japanese keeps the Japanese shape of its characters and a screen reader its voice, and a Korean word is no longer cut in the middle at the end of a line.
- A browser set to Traditional Chinese with its script and region ("zh-Hant-TW") gets Traditional, not Simplified, and a language written another way in a settings file ("es-419", "pt-BR", "zh-CN") is kept instead of going back to automatic.
- A settings file that writes the language of a channel as "zh-CN", "pt-BR" or "es-419" keeps it on import, where it was dropped.
- An Arabic, Persian or Hebrew translation that starts with a Latin name ("Valorant ...", "GG ...") was drawn left to right, its punctuation on the wrong side. It now reads right to left when its words do.
- An everyday Russian word on its own, such as "да", "топ" or "ясно", was taken for Bulgarian or Ukrainian: a reader who only allows Russian lost the line.
- The Chinese chat initials "yyds" and "yysy" were read as Finnish because of their double y: a Finnish reader did not get the line translated.
- A Japanese, Korean or Chinese line that holds a name in Latin letters ending like a Portuguese word is read by its own script. It was sent as Portuguese and came back untranslated.
- The options page writes its dates and counts the way the interface language does: 11 December was "12/11" in every language.
- A single word is no longer given a wrong language: words shared by neighbouring languages ("vamos", "mano") could be named after a third one, then hidden or sent under the wrong name.
- Switching translation off no longer leaves "Translation failed" on a line that arrived at that very moment.
- The "Verbose console logs" box now decides whether debug messages are written to the console: they were written with it off as well.
- When the first read of the settings failed, the background worker ran on the factory settings until the next change. It now reads them again.
- More laughter is recognised and no longer sent to be translated: "sjsj", "dksjdksjd", "héhéhé", "xptdr", "muahaha", "jojojo". In Polish, "ale jaja" goes out whole instead of as "ale" ("but").
- Letters such as the Polish "ł" and the Turkish "ı" may be left unmarked like any accent: "wloski" and "fransizca" find their language in the lists, and "lodz" blocks "łodz".
- More laughter is left alone in Cyrillic ("пхахах", "хе-хе", "лол"), in Arabic and Persian ("ههههاي", "هخخخ") and in Chinese ("哈哈哈啊", "噗哈哈").
- A line whose translation took a second or so could be asked twice on a chat that was scrolling to its newest message.
- Turning "Pause when the tab is hidden" off while a tab was in the background did nothing for that tab until it was shown again.
- A list typed just before the options page closes is saved.
- A DeepL key typed fast keeps every character.
- A settings file whose accent colour is not offered here is imported, with the default colour.
- The options show only once the saved settings are read: a list typed before that replaced the real one. The MyMemory email and the Lingva address being typed when the page closes are saved.
- An address with a subdomain ("portfolio.github.io") stays whole. Only its end was taken for a link, and the translation could show another address.
- One dropped connection to Google no longer leaves a line without its translation: the request is made once more before Google is set aside.
- MyMemory past its daily allowance is left alone for five minutes at a time. It was read as a passing throttle and asked again every few seconds. A new contact email is tried at once.
- A line too long for MyMemory (500 bytes) no longer sets it aside for the lines that follow.
- A line is translated even when the question about its language never gets an answer: it waited for it without end.
- The popup no longer scrolls when an update is offered on a paused or blocked page, and long names wrap in the options at 200% zoom.
- Traditional Chinese could be badged with your own language, and a line then left as already readable. A line written in Chinese characters is no longer taken for a language that does not use them.
- MyMemory past its allowance for the day is no longer asked once for every line of a group: the first refusal answers for the others.
- When every translation service was down, the lines refused meanwhile stayed without translation. Once a service answers, each one still on screen is asked again, one after the other.
- An Arabic, Persian or Hebrew translation that starts with a link was drawn left to right. It now reads right to left.
- After an update of the extension with the chat open, the bar could stay on screen with buttons that did nothing until the page was reloaded. A question left under the bar by the version before goes away too.
- A settings file is no longer refused whole for one value this version cannot read: that setting stays as it was. An old one no longer brings back the old default engine.
- A JSON file that is no settings file ("{"foo":1}") is refused with a message. It was accepted, and put every setting back to its default.
- When Google refused and the next service had nothing to say about a line (too long for it, or left blank), the bar went on saying "Translating" over a chat left as it was. The refusal is now what counts.
- Pausing translation while a translation was still being written into the message box did not stop it: the text could change after the pause.
- A file of another program that shares one setting name with ours ("targetLang", "enabled") was accepted as a settings file, and put every other setting back to its default. It is refused; the files exported by every published version still come in.
- On a full disk, the first start of the day stopped halfway, and old translations were no longer cleaned up.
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
- A Chinese visitor on a Japanese channel is translated as Chinese: "加油" came back in English as "Added oil" and "恭喜" as "Kyouki", and a Japanese reader got no translation of them at all. Now "come on" and "Congratulations".
- A number with its unit, such as "x2", "1.5x", "200k" or "1080p", stays as typed. It got a translation that said the same ("1,5x") and the badge of a language nobody wrote.
- Once a day, the clean-up of old translations held the chat's new lines for 1 to 3 seconds, longer on a large store. They no longer wait for it.
- Enter, or a click on the site's send button, while the translation was still being written into the box sent the line untranslated. Both are now held until the write answers, three seconds at most.
- A translation that took longer than that to reach the box was written there all the same, over whatever you had typed since. It is now dropped the moment you change the words, and after three seconds it is copied instead, with a notice.
- With the default budget, a long fast chat spent its requests a little faster than it came back, then lost lines. Under a quarter of the budget, lines are grouped a little more instead, and only as long as the budget asks for.
- While every translation service rested, each line it refused still used up the budget, and the lines after the rest were refused too.
- The lines refused to one very busy chat no longer use up the share of your other tabs.
- The interface in 42 languages was read line by line and about a thousand texts were corrected. Four of them said the opposite of the English in Hungarian, Vietnamese, Tamil and Bulgarian, among them "chat text is never encrypted". The last texts added spoke to the reader formally in catalogues written informally, and options such as "On-device" were used as if they were the subject of a sentence.
- In the writing preview, a word with a capital inside is no longer cut at an accented letter ("ÇokGüzel bir oyun" went out as "Ç üzel bir oyun"), and "playStation5", "csGO2" or "eaFC26" stays in its sentence.
- In an Arabic, Hebrew or Persian interface, the form that reports a translation and the question that offers it are written right to left. In Japanese and Korean, they say their language to the browser.
- In an Arabic, Hebrew or Persian interface, the style preview in the options is laid out left to right, as the chat is.
- A higher number typed when the options page closes is saved. A lower one is not: it may be half typed.
- "that steak place ($$$)" lost its "($$$)", and "he called me a (***)" its censored word: one sign repeated between brackets was taken for a face. The bow "m(_ _)m" left its second "m" as a word when others followed.
- When Google went blank on a group of lines, then refused lines asked alone, it was asked again at once. It now rests, and the next service answers.
- After a change of interface language, the bar, its language lists and the mark of a deleted line still told a screen reader the old one, and two buttons of the bar kept their old names.
- Searching a language by its Korean name found nothing until each syllable was whole.
- Korean text of the site itself was broken at its spaces only, a rule meant for our own text.
- One damaged language in the stored settings put every setting back to its default.
- With translation off everywhere, the tooltip of the power button said paused channels stay paused, while the one being watched is turned back on: it now says the other ones do.
- After a change of interface language, the preview of a message kept its old language for a screen reader and in its tooltips.
- The options page stayed empty when the settings could not be read at first: it now asks again until they come.
- A face drawn with one sign was sent as words when it had arms, "m(**)m" or "＼(**)／", and a bow right after a Japanese or Korean word left its second "m".
- "(★★★☆☆)", "($$/$$$)", "($$$+)" and "(+/-)" were taken for faces and left out of the translation.
- So were "($$ - $$$)", "($/€/£)" and "(★/★★★)". And "ありがとうo(^_^)o" left its first "o" as a word.
- Searching a language by its Korean name found nothing on the first consonant of a syllable.
- Two quick changes of interface language could leave the bar in the first one, marked as the second.
- A line refused because all channels together had reached the limit still used up one request of its own channel.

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
