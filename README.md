# Gemini Study Coach

English ｜ [繁體中文](README.zh-TW.md) ｜ [简体中文](README.zh-CN.md)

Make Gemini teach the way ChatGPT's study mode does: read your materials, plan the lessons, teach each lesson in full, and keep practice to the end of the lesson instead of constantly asking whether you understand. A companion userscript turns Gemini's replies into a readable lesson layout, with answer fields right under each practice question.

## What it looks like

| A whole lesson per reply: lesson card, source caption, enlarged lead, key sentence, outline and progress on the right | Diagrams drawn as SVG, following the light/dark theme |
|---|---|
| ![Lesson page](docs/images/lesson.png) | ![SVG diagram](docs/images/diagram.png) |
| **End-of-lesson practice: click a whole option line, fill in blanks, send in one click** | **Grading: large score, right/wrong colouring, correct answers given straight away, then the next lesson** |
| ![Practice](docs/images/practice.png) | ![Grading](docs/images/grading.png) |

The demo topic is hash tables (taught in Traditional Chinese); screenshots are from the Gemini web app in dark mode.

## Two components

| Component | File | What it does | Used on its own |
|---|---|---|---|
| Skill | [`skill/zh-TW/SKILL.md`](skill/zh-TW/SKILL.md) (Simplified Chinese: [`skill/zh-CN/SKILL.md`](skill/zh-CN/SKILL.md)) | Tells Gemini how to teach and which output format to use | The teaching rhythm works fully; the page looks like stock Gemini |
| Userscript | [`userscript/gemini-study-skin.user.js`](userscript/gemini-study-skin.user.js) | Re-lays out gemini.google.com and turns end-of-lesson practice into answer fields | Layout, typography and table fixes apply to any chat; lesson features (outline and progress, answer fields, score) need the skill's format |

Each can be installed alone; together they give the full experience.

## How they depend on each other

```mermaid
flowchart LR
  M[Course materials] --> G[Gemini + study-coach skill]
  G -- Markdown following the format contract --> P[Gemini web page]
  U[Userscript] -- parses format markers --> P
  P --> V[Lesson layout: outline and progress, answer fields, score]
```

The skill produces the format; the userscript consumes it. The only interface between them is the format contract below. As long as the contract stays the same, either side can change on its own.

### Format contract v1.1

| Marker (emitted by the skill) | Defined in SKILL.md | What the userscript does with it | Without the userscript | When the marker is missing |
|---|---|---|---|---|
| `# 第 N 課：Topic` (including `（重講）` retaught lessons) | §1, §3, §7.5 | Lesson card, outline, progress | Plain heading | Progress shows "no lessons yet" |
| `# 複習課：Scope` (review lesson) | §3.5, §7.5 | Lesson card, outline (does not alter lesson-number progress) | Plain heading | No effect |
| First column of the study-map table reads "第 N 課" | §0 | Total lesson count | Plain table | Progress shows the current lesson only |
| Line under the H1 starting with 「對應：」 (source pages) | §1, §7.5 | Shrinks to a small caption | Plain paragraph | No effect |
| Paragraph after the source line (lead) | §1 | Enlarged one step | Plain paragraph | Paragraphs over 180 characters are not enlarged |
| `> key sentence` | §7.5 | Enlarged with an accent bar | Gemini's own quote style | No effect |
| Paragraph starting with 「註：」 (note) | §7.5 | Small grey text | Plain paragraph | No effect |
| `## 課末練習` / `## 補強練習` (practice), numbered questions, `作答：1. ＿　2. ＿` | §2, §3, §7.5 | Answer fields under each question, send buttons | Type the answer line by hand | No answer fields without the answer line |
| Multiple-choice options as a sub-list `A. …` | §2 | Whole option line is clickable | Plain list | Falls back to A/B/C/D buttons when options are inline |
| `## 第 N 課批改：x / y` (or reinforcement / review grading) | §3, §7.5 | Large score | Plain heading | No effect |
| Last column of the grading table is ✓ / ✗ | §3, §7.5 | Right/wrong colouring | Plain table | No effect |
| `待複習：Concept A（第 1 課）、…` or `待複習：無` (to review) | §3, §7.5 | Pending-review box in the side panel; small grey text inline | Plain paragraph | Review box hidden when empty |
| `## 本課必記` (key points) | §1, §7.5 | Section marker colour | Plain heading | No effect |
| `下一步：回覆『X』` (next step) | §8 | Turns into a button | Type it by hand | No effect |
| ` ```svg ` code block | §6 | Gemini already renders it; the script only renders SVG in unlabelled code blocks | Still renders as a diagram | No effect |

The userscript accepts both Traditional and Simplified Chinese markers (課／课, 練習／练习, 對應／对应 …).

### Change rules

- When a marker changes, update together: the matching sections in both SKILL.md variants, the userscript's parser, this table, and all three READMEs.
- Versioning: the skill and the userscript each keep their own version; any change to the format contract bumps the contract version (v1 → v2) and goes into the [CHANGELOG](CHANGELOG.md).
- The userscript only adds styling, adds buttons and hides repeated boilerplate. It never rewrites what the content says. The only things it hides are question-type tags such as 「（單選）」 and boilerplate paragraph labels such as 「直覺說明：」.

## Install

### 1. Skill (Gemini web)

1. Download [`skill/zh-TW/SKILL.md`](skill/zh-TW/SKILL.md) (or [`skill/zh-CN/SKILL.md`](skill/zh-CN/SKILL.md) for Simplified Chinese output).
2. In Gemini, open Customize in the left sidebar and switch to the Skills tab (labels follow your interface language).
3. First install: choose Create, upload SKILL.md, then click Install.
   Updating: open the ⋯ menu on study-coach, choose Replace skill and upload the new file. **Replacing uninstalls the skill**, so open ⋯ again and click Install.
4. Done when study-coach shows up under Installed.

Uploading SKILL.md inside a chat and asking Gemini to "replace" the skill is unreliable; it often applies the file to that chat only.

### 2. Userscript (Chrome + Tampermonkey)

1. Install Tampermonkey from the Chrome Web Store.
2. Open `chrome://extensions`, go to Tampermonkey's details and turn on "Allow user scripts".
3. Open the [install link](https://raw.githubusercontent.com/8eoyw/gemini-study-coach/main/userscript/gemini-study-skin.user.js) and click Install on Tampermonkey's page.
4. Reload gemini.google.com. Tampermonkey updates the script automatically when this repo changes.

## Usage

- Upload slides or homework and say 「教我」 ("teach me") or 「我完全沒讀，救一下」 ("I haven't read any of it, help"). You get a study map first; if you are in a hurry, lesson 1 follows in the same reply.
- Commands you can use at any time: 看地圖 (show the map), 跳到第 X 課 (jump to lesson X), 繼續 (continue), 講細一點 (more detail), 講快一點 (faster), 多出幾題 (more questions), 複習 (review pending concepts), 收尾 (wrap up with review dates), 直接給答案 (just give the answer).
- The side panel shows the lesson outline and progress, pending review concepts, layout width (narrow / medium / wide), font size (small / medium / large) and a toggle for source citations. Settings are stored in the browser.

## Design principles

Teaching:
- No diagnostic quizzes, no asking how much you know. When information is missing, state a reasonable assumption in one line and start teaching.
- Teach each lesson in full. Practice comes only at the end and can be skipped. Wrong answers get the correct answer and derivation right away; the tutor decides from what went wrong whether to move on, reinforce the core concept first, or reteach the lesson—using judgment rather than rigid score thresholds, without asking you to choose.
- Missed concepts stay on a running review list, resurface naturally as callback questions in later quizzes, and are consolidated in a review lesson once a section or map wraps up.
- Answer side questions directly without asking anything back. No boilerplate paragraph labels.
- Step-by-step processes go in tables, one row per step. Diagrams are SVG, never ASCII box drawing.

Interface:
- Paragraphs, tables and diagrams share one column width and one left edge; tables that do not fit scroll inside the column.
- Dark mode uses softer white text one weight lighter, with bold reduced to medium; font size separates headings, lead, key sentences and notes.
- Practice is laid out like an exam sheet (circled numbers, dividers, answer fields) rather than flashy cards.

These principles come from comparing real use: in ordinary course chats, ChatGPT's study mode follows "read materials → plan lessons → teach a whole lesson → 3–5 questions at the end → grade with the answers → next lesson", while an earlier version of this skill made Gemini end every reply with a question, which killed the motivation to keep going within two rounds.

## Known limitations

- A redesign of the Gemini web app can break the userscript. Its selectors are kept together in the `SEL` object and at the top of the CSS.
- Gemini does not always apply the skill automatically. If a reply has no lesson format, add 「用 study-coach 上課」 ("teach with study-coach") to your message, or start the chat from Customize → Skills → ⋯ on study-coach → Use now.
- Gemini occasionally refuses by mistake ("I'm only a language model…"); regenerate the reply.
- Tested on desktop Chrome, mostly in dark mode.
- The skill is Chinese only for now (Traditional and Simplified).

## References

Approaches borrowed from [Gemini Voyager](https://github.com/voyager-crew/voyager), [Gemini Helper](https://github.com/urzeye/tampermonkey-scripts) and [gemini-inline-ui](https://github.com/Antonino545/gemini-inline-ui).

## License

[MIT](LICENSE)
