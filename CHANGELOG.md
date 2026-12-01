# Changelog

## 2026-12-01 — userscript 1.1.0, adaptive reinforcement & review (format contract v1.1)

- **Skill (`skill/zh-TW`, `skill/zh-CN`)**: grading now uses judgment principles (modelled on real ChatGPT study-mode sessions) instead of blindly advancing or applying rigid score cutoffs—minor calculation slips advance while core blockers trigger targeted `## 補強` + `## 補強練習` or `# 第 N 課（重講）`, and time-crunch / 「繼續」 always move forward. Maintains a running `待複習：` list, naturally weaves callback questions (`（回顧第 N 課）`) into later quizzes, schedules `# 複習課` when sections wrap up, and adds 「複習」 and 「收尾」 commands.
- **Userscript 1.1.0**: adds a pending-review box in the right side panel parsed from the latest `待複習：` line (handling commas inside parentheses and hiding when empty), styles `待複習：` inline as a muted note, protects contract markers from boilerplate label stripping, recognises `重考` quiz headings, and restricts lesson-number progress matching to leading `第 N 課` headings so review lessons do not skew progress.
- **Format contract v1.1**: documents `待複習：`, `## 補強練習`, `# 第 N 課（重講）`, and `# 複習課` across all three READMEs.

## 2026-12-01 — userscript 1.0.2, README screenshots

- **Userscript 1.0.2**: heading classification, ✓/✗ colouring and the large score are re-applied on every pass, because Gemini re-renders elements while streaming and drops added classes; the score heading also matches when the colon was already removed.
- **Userscript 1.0.1**: hides Gemini's own list bullet on clickable options (it overlapped the selection border).
- **README**: screenshots of the main effects; skill install steps now use Customize → Skills (replacing a skill uninstalls it, so install it again).

## 2026-12-01 — first public release

- **Skill v2** (`skill/zh-TW`, `skill/zh-CN`): lesson-based teaching modelled on ChatGPT's study mode. No diagnostic questions; a whole lesson per reply; practice only at the end of a lesson and skippable; grading gives the correct answer and moves on to the next lesson; SVG diagrams; tables for step-by-step processes; no boilerplate paragraph labels; markers for reading hierarchy (source caption, lead, key sentence, note).
- **Userscript 1.0.0**: one aligned column for paragraphs, tables and diagrams; dark-mode typography (softer white, lighter weight, medium bold); answer fields and clickable options under practice questions; lesson outline and progress panel; adjustable width and font size; accepts Traditional and Simplified Chinese markers; auto-updates from this repository.
- **Format contract v1**: see the README.
