# Madinah Arabic · মদিনা আরবি

**Madina Arabic Learning App by Md Eyah Eya**
MSc, Department of Statistics and Data Science, Jahangirnagar University

**Website: https://eyaheyastu-cmyk.github.io/madinah-arabic/** · বাংলা: https://eyaheyastu-cmyk.github.io/madinah-arabic/bn/

A free website for learning Arabic to understand the Qur’an, in English and Bangla.

- 123 lessons that follow the order of the Madinah Arabic Reader, books 1 to 8: words, grammar, conversations, verses, practice
- 125 frequent words of the Qur’an, a dictionary, the alphabet, grammar tables
- The whole Qur’an with 10 translations, pronunciation and recitation, plus short surahs word by word
- Sirah and the companions, in Bangla: the life of the Prophet ﷺ and the stories of his companions, three complete books in 477 parts, each part also as a short summary, with a map, a timeline, 60 people, 130 photographs, quizzes and games
- Flashcards that come back when it is time, games, a level test, progress that stays on the reader’s own device
- Works on phones and computers, without the internet, with a keyboard and with a screen reader
- No account, no ads, no cookies, no tracking

বাংলা আর ইংরেজিতে আরবি শেখার ফ্রি ওয়েবসাইট। মদিনা আরবি বই ১ থেকে ৮ ধরে ১২৩টা লেসন, কুরআনের ১২৫টা দরকারি শব্দ, আর অনুবাদসহ পুরো কুরআন। সাথে “সীরাহ ও সাহাবা”: নবীজি ﷺ এর জীবন আর সাহাবিদের গল্প সহজ বাংলায়, মানচিত্র, সময়রেখা আর আসল ছবিসহ।

## Build it

Needs Node 20 or newer and Python 3.11 or newer.

```sh
npm ci
npx playwright install chromium
pip install -r requirements.txt
./build.sh
npm run serve          # http://localhost:8080
```

This fills `dist/`, which is not kept in git:

| | |
|---|---|
| `dist/website/` | the website: every page as its own HTML file, English at the top, Bangla under `/bn/` |
| `dist/Madinah-Arabic.html` | the whole course in one file, for sending to someone or opening without a server |
| `dist/live/` | the same course as a small app inside another page |

## Put it online

`dist/website/` is plain files, so any web host can serve it. Tell the build where the site will live, so that search engines and shared links get full addresses and a sitemap:

```sh
SITE_URL=https://example.org/ ./build.sh
```

The same address can be written into `site.config.json`, together with the site’s name, who made it, and the email address and phone number shown on the contact page.

- **GitHub Pages:** in the repository’s settings open *Pages* and choose *GitHub Actions* as the source, not *Deploy from a branch*, which would show this README instead of the site. From then on every push to `main` builds, tests and publishes the site (`.github/workflows/site.yml`). Until then the same workflow only builds and tests.
- **Netlify, Cloudflare Pages:** build command `pip install -r requirements.txt && npx playwright install chromium && ./build.sh`, folder `dist/website`. `_headers` in that folder sets caching and security rules there.
- **Any other host:** upload the contents of `dist/website/`.

## Test it

```sh
npm test                       # everything, side by side
node tests/run.mjs quran       # one of them
```

| Test | What it checks |
|---|---|
| `pages-files` | every page: links, pictures, titles, descriptions, languages, structured data |
| `pages-phone` | every page on a phone: nothing wider than the screen, no errors |
| `phone` | the way back and the bar at the bottom, tapped with a thumb; and that pages are light enough for a weak phone |
| `touch` | what a finger can do: swipe between steps, throw cards to the side, pull a sheet down, unfold a book |
| `pages-kinds` | one page of each kind in all modes, light and dark, at five widths |
| `games` | quizzes, cards, games and the level test, played to the end |
| `quran` | reading, searching, translations, recitation, saved verses |
| `shell` | menus, search, settings, languages, addresses, progress, backup |
| `first-view` | the first page of a visit: nothing jumps, and it ends up exactly as the app draws it |
| `pieces` | a page that arrives in pieces over a slow connection: nothing on the screen moves |
| `offline` | the site without the internet, and a new version arriving |
| `copies` | the one-file copy, and the copy inside another page |
| `tafheem` | the Tafheem pages fill the screen |
| `sirah` | the Sirah section: reading, marks and notes, map, timeline, people, photos, games, search, backup |
| `access` | accessibility, with axe |

## Where things are

| Folder | What |
|---|---|
| `content/` | everything that is taught, as plain text: see [content/README.md](content/README.md) |
| `src/app/` | the app, one part per file, joined in the order of the numbers |
| `src/css/` | the design; colours and sizes are in `00-tokens.css` |
| `src/sirah/` | the Sirah section, code and design; a visitor gets it only when opening that section |
| `src/shell.html`, `boot.js`, `sw.js` | the frame of a page, the first lines that run, the offline part |
| `build/` | Python reads the content and prepares the fonts; Node writes the pages |
| `pictures/`, `static/` | lesson pictures, the photographs and the map of the Sirah section; the icon, the author’s photo, and books that are a page of their own |
| `books/` | the three books of the Sirah section; the rights stay with their publishers |
| `vendor/` | fonts, the Qur’an text and its translations, unchanged, with their licences |

## The Sirah section and its books

The section has the complete text of three books, with the permission of their publishers. The rights stay with the authors, translators and publishers: whoever wants to use these texts elsewhere has to ask them. `build/books.py` put the books into `books/`, one file for each; not a letter of them is changed by the site. The summaries of all parts in simple Bangla (`content/sirah/`) are ours. `BOOKS=0 ./build.sh` makes the site with the summaries only.

A fourth book, *Islam Simplified*, stands there in two languages: each paragraph of the English with our Bangla translation beside it. Its source is `content/sirah/simple.txt` (the texts) and `simple-figs.txt` (its diagrams in Bangla); `build/two.py` says what each line means. The pictures of the book are in `pictures/sirah/simple/`. The copy we have lacks the printed pages 92–101 and 145 to the end.

The same author's lecture series *The Islamic Civilization of Tomorrow*, told in Bangla with an editor's studies and sources, is a page of its own: `static/books/islamic-civilization.html`, with its fonts and code inside, served as `books/islamic-civilization.html`. Its page in the section, `sirah/tareq-al-suwaidan/` (`src/sirah/37-tareq.js`), is the *Dr. Tareq Al-Suwaidan collection* with both works; the first page of the section and the home page lead there.

Shaykh Muhammad Salih Al-Munajjid's book *Khuluqun Azim* (*How He Treated Them?*), volume 1, in its Bangla translation, is a page of its own in the same way: `static/books/khuluqun-azim.html`, with its cover `khuluqun-azim-cover.webp`, the whole text typed from the printed book with its 1132 footnotes and the printed page numbers. Its page in the section is `sirah/saleh-al-munajjid/` (`src/sirah/38-munajjid.js`).

The *library* (`sirah/library/`, `src/sirah/39-library.js`) puts every book of the section on one shelf, with its cover and kind, and the ones being read on top: the books of the section keep their progress in the app, the two books that are a page of their own in their own page in the same browser.

*Topics* (`sirah/topics/`, `src/sirah/40-topics.js`) run through all six books: `content/sirah/topics.txt` names each topic and the words that find it, and `build/topics.py`, called from `build/sirah.py`, keeps for every topic the places in each book that are most about it. A part of a book names its topics and leads to the same topic in the other books. The two books that are a page of their own get the same links at the end of each part from `build/readers.py`: run it after `build/sirah.py` when a book or the topics change, and keep the pages it changes.

`content/sirah/index.txt` (page numbers, length, who is named where, which verses are quoted) and `content/sirah/map.json` (coasts, rivers, heights) are made by `build/books.py` and `build/map.py`. The normal build only reads them.

## Sources and thanks

This is an independent project. It is not affiliated with the authors and publishers below, and the Madinah books themselves are not included.

- **Order of the lessons:** Madinah Arabic Reader by Dr. V. Abdur Rahim. The explanations, examples and exercises here were written for this site.
- **125 words and how often they occur:** “125 Words of the Qur’an”, Understand Al-Qur’an Academy.
- **Arabic text of the Qur’an:** [Tanzil Project](https://tanzil.net), Creative Commons Attribution 3.0, unchanged.
- **Translations:** from [tanzil.net/trans](https://tanzil.net/trans/), for non-commercial use only; the rights stay with each translator. The list is in [vendor/quran/SOURCES.md](vendor/quran/SOURCES.md); what the site puts right in these copies is in [content/translation-fixes.txt](content/translation-fixes.txt).
- **Recitation:** streamed from [everyayah.com](https://everyayah.com).
- **Tafheem pages:** shown live from [amartafheem.com](https://www.amartafheem.com), with permission.
- **Sirah section:** the complete text, with permission, of *Ar-Raheeq Al-Makhtum* by Safiur Rahman Mubarakpuri (Bangla translation by Khadija Akhter Rezayee), *The Noble Life of the Prophet* by Dr. Ali Muhammad As-Sallabi (English translation by Faisal Shafeeq) and *Hayatus Sahabah* by Muhammad Yusuf Kandhlawi (Bangla translation by Hafez Maulana Muhammad Zubair).
- ***Islam Simplified***, in the same section: by Dr. Tareq AlSuwaidan, edited by Dr. Azman Hussin, LeadUS, Malaysia, July 2020; a free e-book whose foreword asks to “share and help us spread this humble work”. The Bangla translation and the redrawn diagrams are ours.
- ***Khuluqun Azim***, in the same section: by Shaykh Muhammad Salih Al-Munajjid, Bangla translation by Shaykh Abu Saeed Muhammad Numan, edited by Mufti Muhammad Amimul Ihsan, Darut Tazkiyah, Dhaka, September 2020 (ISBN 978-984-8001-61-5); all rights reserved by the publisher, here with their permission.
- **Photographs of the Sirah section:** Wikimedia Commons, made smaller or cropped; author, licence and source of each are in [content/sirah/photos.txt](content/sirah/photos.txt) and beside each photograph.
- **Map:** coasts and rivers from [Natural Earth](https://www.naturalearthdata.com), heights from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (SRTM and GMTED2010: NASA and USGS; ETOPO1: NOAA).
- **Fonts:** Amiri, Scheherazade New, Alegreya, Commissioner, Noto Sans Bengali, Noto Serif Bengali (SIL Open Font License 1.1).
- **Pictures:** based on Microsoft Fluent Emoji (MIT).

Found a mistake? Please [open an issue](https://github.com/eyaheyastu-cmyk/madinah-arabic/issues) or write to eyaheyastu@gmail.com, and name the lesson or the verse.
