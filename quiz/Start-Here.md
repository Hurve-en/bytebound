# Code Practice

Open **Code-Practice.html** directly in Chrome on your Mac. No installation, server or sign-in is needed. The file contains Python, the quiz and all notes. Wait for **Python ready** before the first check.

## Practice

- Choose Python or API Engineering. The topic menu and ten numbered buttons let you go anywhere.
- Type the example in Your code. **Shift + Enter** starts another line. The editor adds indentation after a colon. Press **Enter** to check. A correct answer advances automatically.
- **Tab** inserts four spaces. **Escape**, then **Tab** leaves the editor. For longer programs turn off Enter to check in Settings and use **Command + Enter** to submit.
- Open **View notes** on the previous answer, or revisit a completed number for its explanation. Topic recap collects the main ideas.
- For recall practice, hide the reference before repeating. Practice again clears the editor and keeps your completion. An API variation changes the input. Correcting a mistake or passing an exercise schedules a review.
- The settings icon at the top right controls sound and backups. Sound starts off.

## Take progress with you

1. Before moving the file, choose **Settings → Export progress**. Keep the downloaded JSON backup with the folder. It contains your drafts and answers, so keep it private.
2. Open Code-Practice.html at its new location. If your progress is missing, choose **Settings → Import progress** and select the JSON file.
3. Check the counts before confirming. Import replaces the current progress. Keep a backup of each device before switching.

If you used the old Python Practice, the app checks for its saved data on first open. Browsers may isolate different local files. If the previous quiz still shows your progress, you can recover it in Chrome on the original device. Open the original quiz in the same browser profile and location, press Option + Command + I, then open Application → Local Storage. Select the file entry and copy the value of python-practice-v1. Save that value alone as a plain text file named previous-progress.json. Import it in the new app. This requires the old browser data to still exist. Old progress includes drafts and completion marks, but no review history.

## What the checks cover

The app runs real Python in a browser worker with Pyodide 0.27.7. It compares printed output, required Python constructs and selected values. API functions are also tested on another input. Follow the names in the task. An equivalent technique may fail when a particular method is part of the exercise. A passing result covers the tested cases only.

The API service is simulated. Its requests stay local and reset on each check. The supplied send and handle functions exist only in exercises that introduce them. All credentials are fictional. Practice with the reference examples and your own code. Never use real secrets or paste untrusted code.

This is an independent study tool. Progress stays in your browser or exported file and does not submit work to CS50.
