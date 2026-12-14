# Bobo Chinese 波波中文

A personal Traditional Chinese (TOCFL A1) course built on the word lists and grammar of 當代中文課程 1, Lessons 1–15.

- Daily 90-minute lesson: review, vocabulary, dialogues, grammar, AI partner chat, quiz
- Spaced-repetition flashcards, weekly tests on a random day off, final A1 test with evaluation
- Installable on iPhone: open the site in Safari → Share → Add to Home Screen
- Free services: Supabase (login + sync), Google Gemini (AI partner, key stays on the device), browser speech for audio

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
