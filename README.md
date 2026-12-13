# yt_goodboi: YouTube Comment Helper for Brave

A small Brave/Chrome extension that automatically likes watched YouTube videos and can prefill supportive comments.

- After **10 seconds** of actual playback (ads and pauses don't count), it fills a friendly comment into the video's comment box.
- Comments come from a built-in list of **3000** English comments, in a shuffled order that doesn't repeat until the whole list has been used.
- **It never posts for you.** A small popup in the corner shows the comment. Press **Post** to send it, or use **Go to comment** to jump to the box and edit it first. Use **Another one** to swap in a different comment, or close it to skip that video.
- The video is automatically liked after **5 seconds** of actual playback; this is independent of the comment-prefill checkbox.
- Click the extension icon to switch comment prefill on or off.

## Install in Brave

1. Download or clone this repo.
2. Open `brave://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick this folder.
5. Open any YouTube video and watch for 10 seconds.

## Change the comments

Edit `comments.js` directly, or change the word lists in `tools/generate_comments.py` and run `python3 tools/generate_comments.py` from the repo root.

## Limits

- Works on normal `/watch` video pages. It does not support Shorts.
- If comments are turned off for a video, nothing happens.
- YouTube changes its page layout from time to time. If the comment box stops filling in, the selectors in `content.js` need updating.
