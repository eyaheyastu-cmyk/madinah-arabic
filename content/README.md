# The content

Everything the site teaches is in these plain text files. Change a line, run `./build.sh`, and every page, the search, the quizzes and the word cards follow. The build stops with the line in question if something does not fit, for example a verse that does not contain the quoted phrase.

Fields are separated by `|`. Every text comes in Bangla and English. Pronunciation is worked out by the build, so it is not written here.

## Lessons: `lessons/book-1.txt` to `book-8.txt`

The first letter of a line says what it is.

| Line | Fields |
|---|---|
| `#` | a new lesson: number, Arabic title, Bangla title, English title, pages in the printed book, picture |
| `>` | what the lesson is about: Bangla, English |
| `V` | a word: Arabic, Bangla, English, picture, plural (or another form to know) |
| `R` | a new rule: title in Bangla, title in English |
| `T`, then `t` | an explanation: Bangla on the `T` line, English on the `t` line after it |
| `X` | an example: Arabic, Bangla, English; `[ ]` around the letters to colour |
| `N` | a tip in Bangla |
| `B` | a row of a table; the first `B` line is the heading |
| `D` | a line of conversation: speaker, Arabic, Bangla, English |
| `Q` | a verse: `surah:verse`, the phrase, which words to colour (counted from 0), Bangla, English, a note |
| `P` | a question: the question, three answers with `;` between them, the right one (0, 1 or 2), why |
| `W` | a sentence to write: Bangla, the Arabic answer |

In `book-1.txt` a verse gives the first and the last word by number instead of the phrase.

Tips, tables, notes, questions and writing sentences are written in Bangla; their English is in `english.json`, under the letter of the line, then the Bangla text. English can also be put right behind the Bangla: `বাংলা‖English`.

The name of a picture is the name of a file in `pictures/`; `picture-names.txt` gives some of them a shorter name, and `boy+book` shows two together.

## The other files

| File | What |
|---|---|
| `letters.txt` | the alphabet |
| `words-125.txt` | the 125 words, in groups (`G`): word, kind, root, how often it occurs, meaning, the pattern that finds it in the Qur’an, an example |
| `more-verses.txt` | more verses for the lessons, by `book.lesson` |
| `word-verses.json`, `word-verse-notes.txt` | which verse shows a word of a lesson; `-` leaves a word out, `=` chooses another verse |
| `surahs-word-by-word.txt` | the meaning of each word of the short surahs |
| `prayers.txt` | prayers from the Qur’an and when to use them |
| `surah-names.txt` | number, name in Bangla, English and Arabic, verses, where it was revealed, what the name means |
| `translations.txt` | the translations offered; the texts are in `vendor/quran/translations/` |
| `translation-fixes.txt` | what is put right in those texts: broken letters, sentences at the wrong verse, missing sentences (ours, in [ ]) |
| `pages.txt` | the information pages: questions and answers, about, sources, privacy, terms, contact, accessibility |
| `picture-extra.txt` | pictures used by the app itself |

## The Sirah section: `sirah/`

This section is in Bangla only. Each file explains its lines at the top.

| File | What |
|---|---|
| `life.txt`, `raheeq.txt`, `sahaba.txt` | the three books in our own words: chapters, their parts, what to learn from them, questions with the right answer first |
| `time.txt` | the timeline, by the age of the Prophet ﷺ |
| `places.txt` | the places and the journeys on the map |
| `people.txt` | the people, and the spellings they are found by |
| `words.txt` | the words of the Sirah and what they mean |
| `photos.txt` | the photographs: title, place, year, group, author, licence, source, caption. Where a photo shows writing from the Qur’an or from hadith (group 4 and a few more, see `written` in `src/sirah/20-book.js`), titles stand beside or below it, never over it |
| `links.txt` | which pages of Hayatus Sahabah belong to a part of the other two books |
| `belt.txt` | the two verses on the first page |
| `index.txt`, `map.json` | made by `build/books.py` and `build/map.py`, not by hand |
| `simple.txt`, `simple-figs.txt` | the book *Islam Simplified*: our Bangla and the English of the book, paragraph by paragraph, and its diagrams in Bangla. What each line means is written on top of `build/two.py` |

A part is named by its book, chapter and number: `life.5.3` is part 3 of chapter 5. When a part is added or taken away, `index.txt` has to be made again.
