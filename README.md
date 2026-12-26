# Madinah Arabic · মদিনা আরবি

**Madina Arabic Learning App by Md Eyah Eya**
MSc, Department of Statistics and Data Science, Jahangirnagar University

**Website: https://eyaheyastu-cmyk.github.io/madinah-arabic/** · বাংলা: https://eyaheyastu-cmyk.github.io/madinah-arabic/bn/

A free website for learning Arabic to understand the Qur’an, in English and Bangla.

- 123 lessons that follow the order of the Madinah Arabic Reader, books 1 to 8: words, grammar, conversations, verses, practice
- 125 frequent words of the Qur’an, a dictionary, the alphabet, grammar tables
- The whole Qur’an with 10 translations, pronunciation and recitation, plus short surahs word by word
- Flashcards that come back when it is time, games, a level test, progress that stays on the reader’s own device
- Works on phones and computers, without the internet, with a keyboard and with a screen reader
- No account, no ads, no cookies, no tracking

বাংলা আর ইংরেজিতে আরবি শেখার ফ্রি ওয়েবসাইট। মদিনা আরবি বই ১ থেকে ৮ ধরে ১২৩টা লেসন, কুরআনের ১২৫টা দরকারি শব্দ, আর অনুবাদসহ পুরো কুরআন।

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
| `access` | accessibility, with axe |

## Where things are

| Folder | What |
|---|---|
| `content/` | everything that is taught, as plain text: see [content/README.md](content/README.md) |
| `src/app/` | the app, one part per file, joined in the order of the numbers |
| `src/css/` | the design; colours and sizes are in `00-tokens.css` |
| `src/shell.html`, `boot.js`, `sw.js` | the frame of a page, the first lines that run, the offline part |
| `build/` | Python reads the content and prepares the fonts; Node writes the pages |
| `pictures/`, `static/` | lesson pictures; the icon and the author’s photo |
| `vendor/` | fonts, the Qur’an text and its translations, unchanged, with their licences |

## Sources and thanks

This is an independent project. It is not affiliated with the authors and publishers below, and the books themselves are not included.

- **Order of the lessons:** Madinah Arabic Reader by Dr. V. Abdur Rahim. The explanations, examples and exercises here were written for this site.
- **125 words and how often they occur:** “125 Words of the Qur’an”, Understand Al-Qur’an Academy.
- **Arabic text of the Qur’an:** [Tanzil Project](https://tanzil.net), Creative Commons Attribution 3.0, unchanged.
- **Translations:** from [tanzil.net/trans](https://tanzil.net/trans/), for non-commercial use only; the rights stay with each translator. The list is in [vendor/quran/SOURCES.md](vendor/quran/SOURCES.md).
- **Recitation:** streamed from [everyayah.com](https://everyayah.com).
- **Tafheem pages:** shown live from [amartafheem.com](https://www.amartafheem.com), with permission.
- **Fonts:** Amiri, Scheherazade New, Alegreya, Commissioner, Noto Sans Bengali, Noto Serif Bengali (SIL Open Font License 1.1).
- **Pictures:** based on Microsoft Fluent Emoji (MIT).

Found a mistake? Please [open an issue](https://github.com/eyaheyastu-cmyk/madinah-arabic/issues) or write to eyaheyastu@gmail.com, and name the lesson or the verse.
