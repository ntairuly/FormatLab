# FormatLab


## 1. Creative Mode (For Writers & Content Creators)

*Focuses on narrative flow, readability, punctuation, and creative styling.*

* **Smart Punctuation Sanitizer:**
* *Smart Quotes Conversion:* Automatically replaces typewriter quotes (`" "`, `' '`) with typographic curly quotes (`“ ”`, `‘ ’`) or guillemets (`« »`).
* *Dash Standardization:* Converts double hyphens (`--`) into proper em-dashes (`—`) or en-dashes (`–`) based on context.


* **Whitespace & Paragraph Cleaner:**
* *Strip Redundant Spaces:* Trims trailing whitespaces at the end of lines and condenses multiple consecutive spaces into a single space.
* *Dialogue Line Formatting:* Standardizes narrative dialogue tags (e.g., ensuring every dialogue line starts with a proper dash and space).


* **Creative Case Transformers:**
* *Title Case:* Capitalizes the first letter of every major word (ideal for chapter titles).
* *Sentence Case:* Capitalizes only the first letter of each sentence.
* *Alternating Case (Meme Case):* Converts text into a MoCkInG or stylized format (`lIkE tHiS`) for social media/creative contexts.


* **Typography & Font Style Engine (Visual Transformation):**
* *Font Family & Script Styling:* Instantly switches the visual presentation or underlying Unicode characters of the output text between major typographical families (e.g., *Sans-Serif* for modern clean reading, *Serif* for classic novel layouts, *Monospace* for structural drafting, or *Pseudo-Arabic/Gothic* stylized maps for thematic creative writing).


* **Text Metrics & Analytics:**
* *Live Word & Character Counter:* Displays total characters (with/without spaces), words, and total paragraphs.
* *Read-Time Estimator:* Computes estimated reading time based on average words-per-minute (WPM) settings.



---

## 2. Dev Mode (For Programmers & Software Engineers)

*Focuses on code syntax preservation, variable naming conventions, data serialization, and escaping.*

* **Code Case Transformers (Variable Renaming):**
* `camelCase`: Converts separated words into camel case (e.g., `user attendance journal`).
* `snake_case`: Converts text into lowercase with underscores (ideal for Python/database fields).
* `PASCAL_CASE` / `PascalCase`: Converts text into capitalized words with no spaces (for class names).
* `SCREAMING_SNAKE_CASE`: Converts text into uppercase with underscores (for constants).
* `kebab-case` / `slug-format`: Converts text into lowercase with hyphens (ideal for URLs and CSS classes).


* **Code Sanitizer & Preparation:**
* *Straight Quotes Enforcer:* Replaces all curly smart-quotes (`“ ”`, `‘ ’`) with standard straight quotes (`" "`, `' '`) to prevent compiler syntax errors.
* *Character Escaping:* Encodes text strings into safe HTML entities or safely escaped JSON/Java/Python string formats (e.g., converting `"` to `\"`).


* **Typography & Visual Layout:**
* *Monospace & Code Font Injector:* Forces the output into system-optimized development fonts (e.g., Fira Code, JetBrains Mono layouts) to inspect variable alignment and indentation gaps accurately.


* **Data Layout Flattening:**
* *Minify Text/Code:* Strips out all indentation, line breaks, and whitespace to reduce payload size.
* *Prettify/Format:* Adds clean indentation and uniform line breaks to raw minified code or structural text logs.



---

## 3. Academic Mode (For Students, Researchers & Scientists)

*Focuses on structural uniformity, clean data ingestion from academic papers, and reference management.*

* **PDF Ingestion Repair (Un-Break Lines):**
* *Merge Broken Rows:* Automatically detects and eliminates accidental line breaks and hyphens caused by copying text across multi-column PDF layouts, rebuilding fluent paragraphs.


* **Bibliography & Reference Tools (List Management):**
* *Deduplicate Lines:* Scans the entire text line-by-line and removes duplicate references or entries in one click.
* *Alphabetical Sorting:* Sorts lists, indexes, or bibliographies alphabetically (A-Z or Z-A).
* *Line Length Sorting:* Sorts items by character count or word count.


* **Batch Prefix / Suffix Injector:**
* *Bullet & Numbered List Generator:* Automatically prefixes every line with custom bullets (`- `, `* `), numbered sequences (`1.`, `2.`), or brackets.
* *Wrap Entries:* Wraps every individual line or reference item in quotes or brackets uniformly.


* **Academic Typography Rules:**
* *Standard Submission Styling:* Enforces strict font layout rules required by academic standards (e.g., switching text instantly to Times New Roman/Serif style with explicit double-spacing simulation).


* **Academic Constraints Check:**
* *Strict Limit Monitoring:* Tracks hard page/word budget limits (e.g., alert triggers when approaching essay word caps).



---

## Global Utility Features (Applying to all modes)

* **Formatting Presets Engine (Instant Processing):**
* *Default Factory Presets:* Built-in, one-click layout configurations pre-configured by the platform (e.g., *"Clean Copy"*, *"Database Ready"*, *"Essay Polisher"*). Selecting a preset instantly triggers a chain of case transformers, sanitizers, and font adjustments simultaneously.
* *Custom User Presets:* Allows users to build, save, and name their own combination of active toggles and rules. Saved custom presets appear in a dashboard for instant future reuse.


* **One-Click Clipboard Stream:** An option to automatically intercept clipboard data on paste, execute the chosen style filter or active preset, and copy the processed result back instantly.
* **Local Session History:** Keeps a temporary, client-side history logs array in `localStorage` so users never lose their formatted essays, snippets, or chapters if a tab reloads.
