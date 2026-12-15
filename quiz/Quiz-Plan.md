# Python & API Engineering | Practice plan

**Planning only · 14 December 2026**  
One portable offline quiz. Two tracks. 280 coding exercises. Unlimited repeats.

Keep the current 160 Python exercises across 16 concepts and add 120 API Engineering exercises across 12 concepts. Each concept has ten typed answers. Start with an example, try it from memory, then solve a variation. The [Harvard CS50 Web Python lecture](https://cs50.harvard.edu/web/notes/2/) anchors the first track. API Engineering is supplementary practice I designed for full-stack development.

## 1. One continuous practice session

1. Open **Python** or **API Engineering** in the top navigation. Each remembers its own topic, question, drafts, answer visibility and completed exercises.
2. Read the task and expected result. Type in **Your code** alongside the visible reference. **Hide answer** lets you practice from memory.
3. **Enter** or **Run & check** submits once. **Shift + Enter** inserts an indented line. Keep the multiline preference for longer answers, with Command or Ctrl + Enter to submit. Tab indents. Escape then Tab moves to the next control.
4. **Correct** gives a short mint checkmark animation and fills one progress segment on the first pass. After about 450 milliseconds, load the next question and focus the editor. The new prompt stays visible. No click required. Holding Enter or clicking Next during the transition cannot skip a second question.
5. **Last answer** stays available beside the new task, labeled with the previous number and title. A one-sentence takeaway stays visible. Expand for your code, the reference, output and full explanation. It remains available as you type. Reopen any completed question’s notes from its numbered button. **Repeat last** returns to a blank attempt without losing the current draft.
6. **Incorrect** keeps your code, caret and question. Show expected versus actual output, the relevant line when known, and one concrete correction. Explain errors in ordinary language. A blank submission or runtime loading delay never counts as a mistake.
7. **Previous** and **Next** remain available. Skipping saves the draft and leaves the exercise incomplete. Question 10 advances to the next topic with a brief recap. At the end of a track, return to skipped items first. When everything is done, show a summary with repeat and review actions. Never switch tracks automatically.

## 2. UI audit and decisions

I examined the existing local Python-Practice.html and its desktop and phone previews. The following are findings from the current design and proposed changes.

| Current issue | Change |
|---|---|
| Completed buttons replace their numbers with checks. The same number appears in several places while the track is implicit. | Keep each number visible. Add a small completion mark and an outline for the current question. Show the track total once and topic progress once. |
| Opening another question hides feedback. Typing also dismisses it. Feedback scrolls toward bottom navigation. | Keep past explanations separate from live errors. Anchor the next prompt and editor together. Never move focus to a celebration. |
| Clear and Practice again currently do the same thing. The retry control appears after success, shifting the phone layout. | Use one fixed editor action labeled Clear on drafts and Practice again on passed items. Put Repeat last inside the previous result. |
| The example has syntax colors while the editor is plain. Hiding the example can leave unused space. | Match font, line height, gutters, indentation and syntax colors. Keep the caret and selection legible. Collapse the hidden reference and widen the editor. |
| On phones the answer takes up space above the editor and the keyboard shortcuts sit below navigation. | Keep the prompt and editor close. Make the reference collapsible, place shortcuts by the action, and keep Run reachable above the mobile keyboard. |
| A single 160-question counter and fixed last index assume one track. | Use stable IDs per track, concept and question. Preserve existing Python completions and keep repeat counts separate. |

**Visual direction.** Retain the light canvas, navy editor and mint action. Use one spacing scale, consistent panel edges, one primary action and clearly labeled text buttons. Reserve amber for errors. Keep the question more prominent than the stats. No dashboard before practice.

**Accessibility.** Announce outcomes and the new question to screen readers. Use text and icons alongside color. Support reduced motion, visible focus, keyboard exit from the editor, zoom and touch. Follow [WCAG 2.2](https://www.w3.org/TR/WCAG22/) sections 2.1.2, 2.4.7, 2.5.8, 2.3.3 and 4.1.3.

## 3. API Engineering curriculum

An API is an agreed way for programs to exchange requests and responses. You will write Python on both sides of that exchange using a small fictional task app. Each row contains ten exercises.

| # | Concept | What you will be able to do |
|---|---|---|
| 1 | Requests and responses | Identify the method, path, headers, body and status of a request and its reply. |
| 2 | JSON and Python | Decode JSON text, read nested fields, handle missing values and encode a response. |
| 3 | Paths and query parameters | Build a URL for a task ID, encode a search term and filter results. |
| 4 | Methods and resources | Choose GET, POST, PUT, PATCH or DELETE and predict what happens if the request repeats. |
| 5 | Headers and credentials | Send JSON headers, read a content type and handle missing permissions with fictional tokens. |
| 6 | Status codes and errors | Handle creation, empty responses, missing tasks and server errors without blindly decoding every body. |
| 7 | Python clients | Write a reusable function that calls a simulated service, checks the reply and returns usable data. |
| 8 | Pagination and filtering | Follow next-page links, combine results and stop correctly on the last page. |
| 9 | Reliability | Set timeouts, respect a server’s retry delay, cap retries and avoid duplicate writes. |
| 10 | Endpoint handlers | Write Python functions that accept a request and return a status and body for a task resource. |
| 11 | Validation and contracts | Check required fields, types and ranges. Return a consistent error shape and match a documented response. |
| 12 | Tests and integration | Test a client and handler together, including a valid task, a bad input and a missing record. |

**The ten-question sequence in each topic** starts with three guided examples, three changes to inputs, two debugging tasks, one recall challenge and one short integration task. The reference remains available throughout. A repeat can use the same prompt or a new data example with the same learning goal. Both count toward one completion.

**How checking works.** Real Python runs locally. A simulated service supplies repeatable responses, including timeouts and errors. Check the request sent, returned values and behavior on different inputs where appropriate. Accept equivalent implementations. Explain any required technique in the prompt. No real credentials, live server, paid service or internet connection needed. Live FastAPI deployment is outside this offline edition.

**Technical references.** [MDN methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods) and [status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) guide request behavior. [Python JSON](https://docs.python.org/3/library/json.html) covers conversion. GitHub documents [pagination](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) and [rate limits](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api). The [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) and [testing guide](https://fastapi.tiangolo.com/tutorial/testing/) inform the handler exercises.

## 4. What a finished answer teaches

Every exercise gets a short takeaway, a line-by-line walkthrough of the reference, a trace from input to output, a common mistake with a fix and a realistic use. When your code differs, show it separately and label which solution the notes explain. Each topic recap collects the ten takeaways and links to examples worth repeating.

### Example note · Read a task title

**Takeaway.** JSON arrives as text. Decode it before looking up a field by name.

**Input** · The variable `body` holds the text `{"title":"Study Git","done":false}`.

1. `import json` makes Python’s built-in JSON tools available.
2. `task = json.loads(body)` converts the text into a Python dictionary. The JSON value `false` becomes Python’s `False`.
3. `print(task["title"])` looks up the key named `title` and prints its value, `Study Git`.

**Common mistake.** Writing `body["title"]` asks Python to look up a named field in a string. A string uses numeric positions. Decode the text first. If a client has already returned a dictionary, use it directly.

**Where you’ll use it.** A task list can display titles from an API while keeping the completion flag for a checkbox.

**Try from memory.** Which line would you change to print whether the task is done?

## 5. Motivation and evidence

| Research | Decision for this quiz |
|---|---|
| [A meta-analysis of ten learning techniques](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2021.581216/full) reviewed 242 studies and found strong support for practice testing and distributed practice. | Add a small Review due button. Resurface missed or guided items after 1, 3 and 7 days, advancing the interval after unaided success. Keep ordinary repeats unlimited. |
| [Shute’s formative feedback review](https://onlinelibrary.wiley.com/doi/10.1002/j.2333-8504.2007.tb02053.x) explains how feedback can help learners change their thinking or behavior. | Give a precise next action on errors and a lasting worked example after success. |
| [Harkin and colleagues](https://pubmed.ncbi.nlm.nih.gov/26479070/) reviewed 138 randomized studies on monitoring progress and reaching goals. | Show visible topic progress, unique completions and a small session count. Distinguish guided passes from recall attempts. |
| [Sailer and Homner’s meta-analysis](https://link.springer.com/article/10.1007/s10648-019-09498-w) found benefits from gamification that varied by outcome and context. | Give immediate visual acknowledgement on every pass, including repeats. Add a small milestone flourish at five and ten unique passes per topic. No lost streaks, random prizes or forced daily sessions. |

The exact timing, review intervals and milestones are design choices to test. These studies do not establish a specific dopamine response. Keep sound off by default. Reduced motion replaces animation with a static check and text. No reward blocks typing.

## 6. Moving the folder and checking quality

Keep the original Python-Practice.html intact. Put the future standalone app and its notes in CS50-Web/quiz. Add **Export progress** and **Import progress** for drafts, passes, preferences and review dates. Moving a local file can change its storage location, as [MDN explains](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). Read the original saved data where accessible. If the browser isolates the old file, provide a migration step at its original location before moving. Do not assume copying the folder copies browser data.

**Build order after approval**

1. Preserve the original and verify migration. Separate track data, saved state and feedback history.
2. Implement the navigation, keyboard flow, responsive layout, repeat controls and reduced-motion success effects.
3. Write the API exercises and expand all Python notes. Add review scheduling and topic recaps.
4. Run every reference answer and representative wrong and alternative solutions. Test rapid Enter, errors, question 10, skips, the final question, repeating and switching tracks. Verify export and import after moving a copy.
5. Inspect desktop, tablet and phone layouts at 320, 390, 768, 1024 and 1440 pixels, plus zoom and keyboard-only navigation. Check long examples, a hidden reference, error messages, completed states and narrow screens.

**Release standard.** All 280 reference answers pass. One submission advances at most once. Errors never advance. No completed item is counted twice. Prior explanations remain retrievable. Your original quiz stays available.
