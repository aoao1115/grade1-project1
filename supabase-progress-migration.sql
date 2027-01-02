alter table public.puzzle_progress
  add column if not exists word_stage integer not null default 0,
  add column if not exists word_unlocked_stage integer not null default 0,
  add column if not exists crossword_stage integer not null default 0,
  add column if not exists crossword_unlocked_stage integer not null default 0,
  add column if not exists memory_stage integer not null default 0,
  add column if not exists memory_unlocked_stage integer not null default 0;

alter table public.puzzle_progress
  drop constraint if exists puzzle_progress_word_stage_check,
  add constraint puzzle_progress_word_stage_check check (word_stage between 0 and 499),
  drop constraint if exists puzzle_progress_word_unlocked_stage_check,
  add constraint puzzle_progress_word_unlocked_stage_check check (word_unlocked_stage between 0 and 499),
  drop constraint if exists puzzle_progress_crossword_stage_check,
  add constraint puzzle_progress_crossword_stage_check check (crossword_stage between 0 and 499),
  drop constraint if exists puzzle_progress_crossword_unlocked_stage_check,
  add constraint puzzle_progress_crossword_unlocked_stage_check check (crossword_unlocked_stage between 0 and 499),
  drop constraint if exists puzzle_progress_memory_stage_check,
  add constraint puzzle_progress_memory_stage_check check (memory_stage between 0 and 499),
  drop constraint if exists puzzle_progress_memory_unlocked_stage_check,
  add constraint puzzle_progress_memory_unlocked_stage_check check (memory_unlocked_stage between 0 and 499);
