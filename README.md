# Bobo Chinese 波波中文

A personal Traditional Chinese (TOCFL A1) course built on the word lists and grammar of 當代中文課程 1, Lessons 1–15.

- Daily 90-minute lesson: review, vocabulary, dialogues, grammar, AI partner chat, quiz
- Spaced-repetition flashcards, weekly tests on a random day off, final A1 test with evaluation
- Installable on iPhone: open the site in Safari → Share → Add to Home Screen
- Also: radicals library, notebook, flip cards, 小美 AI chat partner, works offline after the first visit
- Free services: Supabase (login + sync), Google Gemini (AI partner, key stays on the device)
- Audio: recorded male-voice clips in `audio/` (`audio/index.json` maps text to clip); the device voice is used when a clip is missing or offline

## Where things are

- `index.html`, `sw.js`, `manifest.webmanifest`, `icons/`, `vendor/`: the app (bump the version label in Settings together with `CACHE` in `sw.js`)
- `content/`: lesson source. `b1-3.js` lessons, `x1-4.js` extra practice, `r1-2.js` radicals. Run `npm i` then `node build.js` in `content/` to rebuild `lessons.json`. New levels (Book 2, A2) go here the same way.
- `hw/`: stroke-order data for every character Sang writes (lesson words + radicals), from hanzi-writer-data (Arphic Public License, see `hw/ARPHICPL.TXT`). After adding words, run `node hw.js` in `content/` to refresh it and `vendor/hanzi-writer.min.js` (MIT).
- `content/audio/`: scripts and notes for recording new clips

Edit `config.js` to set the Supabase project URL and anon key.

## Supabase setup (SQL editor)

```sql
create table if not exists progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated bigint not null default 0
);
alter table progress enable row level security;
create policy "own row" on progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```
