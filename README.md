# মদিনা আরবি · Madinah Arabic

বাংলা আর ইংরেজিতে আরবি শেখার ইন্টারঅ্যাকটিভ কোর্স: মদিনা আরবি বই ১ থেকে ৮ ধরে ১২৩টা লেসন, কুরআনের ১২৫টা দরকারি শব্দ, কুইজ, আর অনুবাদসহ পুরো কুরআন।

An interactive Arabic course in Bangla and English: 123 lessons that follow the Madinah Arabic Reader books 1 to 8, the 125 most useful Qur'an words, quizzes, and the whole Qur'an with translations. It works offline.

## Build

```sh
pip install fonttools brotli
./build.sh
```

This writes to `dist/` (not kept in git):

- `Madinah-Arabic.html`: everything in one file
- `website/`: the site to upload; see `README-website.txt`
- `website-live/`: a copy without the offline worker, with pictures packed in scripts

Check it with `tests/run.sh` (needs Node with Playwright).

## Where things are

| Folder | What |
|---|---|
| `src/content*.txt` | lessons, one file per book |
| `src/top125.txt`, `sura.txt`, `dua.txt`, `more1.txt` | 125 words, short surahs, prayers, extra examples |
| `src/b7_app.js`, `new.js`, `v9.js`, `patch8.py` | the app's code, joined by `patch8.py` |
| `src/b7_app.css`, `v8.css`, `v9.css`, `css8.py` | the design, joined by `css8.py` |
| `src/build.py`, `site.py` | make the single file and the website |
| `pictures/`, `static/icons/` | lesson pictures and app icons |
| `vendor/` | fonts and Qur'an text, with their licences |

`src/app.js`, `src/app.css` and `src/shell.html` are generated: do not edit them.

## Sources

- Lesson order: Madinah Arabic Reader, Dr. V. Abdur Rahim. Word list and counts: "125 Words of the Qur'an", Understand Al-Qur'an Academy. This project is not affiliated with them, and the books themselves are not included.
- Arabic Qur'an text: [Tanzil](https://tanzil.net). Translations: Muhiuddin Khan (Bangla) and Saheeh International (English), from the `quran-json` package.
- Recitation: Mishary Alafasy, streamed from everyayah.com. Tafheem pages: shown live from amartafheem.com.
- Fonts: Amiri, Scheherazade New, Noto Sans Bengali, Noto Serif Bengali (SIL Open Font License 1.1).
- Pictures: based on Microsoft Fluent Emoji.
