# Changelog

## 2026-12-01 — userscript 1.0.2, README screenshots

- **Userscript 1.0.2**: heading classification, ✓/✗ colouring and the large score are re-applied on every pass, because Gemini re-renders elements while streaming and drops added classes; the score heading also matches when the colon was already removed.
- **Userscript 1.0.1**: hides Gemini's own list bullet on clickable options (it overlapped the selection border).
- **README**: screenshots of the main effects; skill install steps now use Customize → Skills (replacing a skill uninstalls it, so install it again).

## 2026-12-01 — first public release

- **Skill v2** (`skill/zh-TW`, `skill/zh-CN`): lesson-based teaching modelled on ChatGPT's study mode. No diagnostic questions; a whole lesson per reply; practice only at the end of a lesson and skippable; grading gives the correct answer and moves on to the next lesson; SVG diagrams; tables for step-by-step processes; no boilerplate paragraph labels; markers for reading hierarchy (source caption, lead, key sentence, note).
- **Userscript 1.0.0**: one aligned column for paragraphs, tables and diagrams; dark-mode typography (softer white, lighter weight, medium bold); answer fields and clickable options under practice questions; lesson outline and progress panel; adjustable width and font size; accepts Traditional and Simplified Chinese markers; auto-updates from this repository.
- **Format contract v1**: see the README.
