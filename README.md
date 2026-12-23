# SNS Media Downloader

🌐 English | [日本語](README.ja.md)

> **The media is already on your screen. This puts a save button next to it.**

**SNS Media Downloader** is a browser extension for **X (Twitter)**, **Bluesky**, **Poipiku**, **Privatter**, **Privatter+**, **Skeb** and **Niconico Seiga** (including Niconico Manga).

It adds a download button to the action bar of every post that has media, and saves the
**original** files — full-resolution images, the highest-bitrate video — straight to your
download folder, under a filename you design yourself.

No API keys, no third-party service, no ZIP to unpack, no "open this post on our website".

---

## 🤔 What problem does this solve?

Saving one image from a post is a right-click away. Everything past that gets tedious fast.

| What you actually want | What the browser gives you | What this extension does |
| :--- | :--- | :--- |
| The original image | The display-sized copy that happened to be on screen | Refetches it at `name=orig` |
| The video | Nothing — X hands the player a `blob:` URL that only exists inside the page | Reads the real MP4 URL and picks the highest bitrate |
| All four images at once | Four right-clicks, four dialogs | One click |
| A filename you can find later | `GxAbCdEfGhIjKlM.jpg` | `x/example_user-1234567890123456789-20260819_142530-img2.jpg`, or whatever you specify |

---

## ✨ Features

* 🐦 **Seven sites** — X (Twitter), Bluesky, Poipiku, Privatter, Privatter+, Skeb and Niconico Seiga (with Niconico Manga), each with its own adapter and accent colour.
* 🖼️ **Originals, not previews** — `name=orig` for X images, the highest-bitrate MP4 variant for
  video, `com.atproto.sync.getBlob` straight from the author's PDS for Bluesky, and the signed
  full-size URL the page itself uses for Poipiku, and the full-size link already on the page for Privatter and Privatter+.
  On Skeb, the images, videos and audio shown on a work's page are saved exactly as shown (see
  "Skeb: what gets saved" below). On Niconico Seiga, an illustration's full-size image behind "原寸大で見る"
  (view full size); on Niconico Manga, the page images as shown.
* 🎯 **Whole post or one item** — the action-bar button saves everything; a small button on each
  thumbnail saves just that one (it appears once a post has two or more).
* ❤️ **Save when you like** — optionally, liking a post (sending an emoji reaction, on Poipiku;
  picking a reaction icon from ♡いいね, on Privatter; picking a reaction, on Privatter+; adding to a clip folder, on Niconico Seiga)
  saves its media at the same time.
  **Off by default**; turn it on in settings when you want it.
* 📊 **Progress and saved state at a glance** — a counter in the bottom-left corner shows
  *Pending* and *Done* (and *Failed*, if anything failed — in which case it stays up until you close
  it). Buttons for media you've saved turn into a green check mark, and ones that failed into a red
  "!", and stay that way across page changes and reloads until you close the browser.
* 🏷️ **Filename templates** — 24 placeholders, subfolders, conditional blocks, per-variable length
  limits, and a live preview of nine sample posts while you type.
* ⚡ **Three downloads at once** — files are saved three at a time, so a ten-image post or several
  posts in a row finish sooner (one at a time when a setting may ask you where to save).
* 🔁 **Failed transfers are retried** — up to three times, with a growing pause between attempts.
  Anything that still won't come down is reported as an error and cleared away, rather than left in
  your download folder as a broken file.
* 🔑 **No API keys, no account** — nothing to register, nothing to sign in to.
* 🌍 **9 UI languages** — English, 日本語, 한국어, Deutsch, Español, Français, Português (BR),
  简体中文, 繁體中文.
* 🌗 **Follows your system theme** and honours *reduce motion*.
* 🔒 **No analytics, no telemetry, no developer server** — see [PRIVACY.md](PRIVACY.md).

---

## 🛠️ Installation

There's no build step. The repository *is* the extension — download it and load it as-is.

### 🌐 Chrome / Edge / Brave / other Chromium browsers

1. Download this repository as a ZIP and extract it (or `git clone` it).
2. Type `chrome://extensions` into the address bar and press Enter.
3. Turn on **Developer mode** with the toggle in the top-right corner.
4. Click **Load unpacked** and pick the extracted folder — the one containing `manifest.json`.

> The extension stays installed until you remove it. You can pin its icon to the toolbar from
> the puzzle-piece menu.

### 🦊 Firefox

> `manifest.json` works in Firefox as it is — there's nothing to swap. Firefox may list warnings
> about the Chrome-only keys in it (such as `minimum_chrome_version` or `background.service_worker`);
> it simply ignores those keys, and the extension works normally.

**A. Temporary install (easiest, but disappears when you close Firefox)**

1. Type `about:debugging#/runtime/this-firefox` into the address bar.
2. Click **Load Temporary Add-on…**.
3. Select the **`manifest.json`** file inside the extracted folder.

**B. Permanent install (Developer Edition / Nightly only)**

1. ZIP up the *contents* of the folder (not the folder itself).
2. Open `about:config` and set `xpinstall.signatures.required` to **`false`**.
3. Open `about:addons` → ⚙️ gear icon → **Install Add-on From File…** → choose your ZIP.

### ✅ Check that it works

Open any post with an image on [x.com](https://x.com/) or [bsky.app](https://bsky.app/).
A ⬇️ button should appear in the row with reply / repost / like. On [poipiku.com](https://poipiku.com/)
it appears next to the share / bookmark buttons of each post, on a post's own page and in the
こそフォロ (secret-follow) and フォロータグ (followed-tags) lists. On [privatter.net](https://privatter.net/)
it appears after the お気に入り / いいね / Share row of an image post (`/i/…`) or a text post with
images in it (`/p/…`). On [privatter.me](https://privatter.me/) (Privatter+) it appears right after the
リアクション / コメント (reactions / comments) tabs under a post (`/page/…`). On [skeb.jp](https://skeb.jp/) it
appears at the top right of a work's page (`/@{creator}/works/{number}`), after the シェア (share) buttons. On
[Niconico Seiga](https://seiga.nicovideo.jp/) illustrations (`/seiga/im…`) and [Niconico Manga](https://manga.nicovideo.jp/)
episodes (`/watch/mg…`) it appears right after the post date at the top. Click it, and a counter appears
in the bottom-left corner; once the save finishes, the button turns into a green check mark.

---

## 🕹️ Using it

| Button | Where it is | What it saves |
| :--- | :--- | :--- |
| **Main button** | In the action bar, next to like / bookmark. Shows a small count badge when the post has more than one media item. | Every media item in the post |
| **Item button** | Top-right corner of each thumbnail. Only appears when the post has **two or more** items. | That one item |
| **The like button** | The site's own like button (on Poipiku, any emoji reaction button; on Privatter, any reaction icon under ♡いいね; on Privatter+, any icon in the reaction picker; on Niconico Seiga, the button that adds an illustration to a clip folder) — only when you switch this on in settings. | Every media item in the post |

### The download counter

Progress is shown by a counter in the bottom-left corner of the page.

| Label | What it counts |
| :--- | :--- |
| **Pending** | Files waiting their turn, plus the one being transferred |
| **Done** | Files that were saved |
| **Failed** | Files that still failed after retrying — only shown when there's at least one |

It counts files, not posts, and it's the total across every open tab. Saves started by a button and
saves started by a like are counted the same way. **Five seconds** after *Pending* reaches zero the
counter fades out, and *Done* resets to zero. If another save starts within those five seconds, the
counter stays up and keeps its numbers.

**If anything failed, the counter doesn't go away on its own.** It gets a red outline and a close (×)
button at its right end, and stays up — adding any further saves to the same totals — until you close
it. Closing it hides the counter in every open tab at once and resets the numbers (if something is
still saving, only *Failed* is reset and the counter fades out as usual once the queue empties).

Clicks pass straight through the counter (all but the × button), so whatever the site has underneath it (the account
switcher, for instance) still works. On narrow, phone-sized layouts it sits above the bottom
navigation bar.

Failures are also reported with a toast — how many saved and how many failed, or just how many
failed if nothing made it. A fully successful save shows no toast; the counter already says so. A
file that fails is retried up to three times before it counts as failed, and a transfer that never
completes is cleared away instead of leaving a partial file behind.

### Saved-state buttons

Once a media item has been saved, its buttons change:

* **Item buttons** turn into a green check mark and stay visible without hovering, so you can see
  at a glance which images in a set you've already saved.
* **The main button** turns into a check mark when every item in the post is saved. When only some
  are, its count badge reads like `2/4`.

### Failed-state buttons

A media item that still failed after retrying — or whose URL couldn't be found when you tried to save
it — gets a **red circle with an exclamation mark** on its buttons:

* **Item buttons** turn red and stay visible without hovering, so you can see which ones failed.
* **The main button** turns into a red "!" while any item in the post is still failed (it stays a
  check mark if everything has been saved).

Press a failed button to try again; once that item saves, the mark is replaced by the check mark.
Closing the save dialog or cancelling from the browser's download list isn't a failure. The marks
survive navigation and reloads like the saved state, are cleared when you close the browser, and stay
on the buttons when you close the counter.

A checked button still works — press it and the file is saved again. The record is kept per post ID
and item number, so the same post shows the same state when it turns up as a repost or in another
tab, and it survives navigating around and reloading.

The record is **cleared when you close the browser**, and also when the extension is updated or
reloaded. Saves made in a private window are kept separately from normal windows, and are cleared
as soon as the last private window closes.

### Saving when you like a post

Turn on **Also download when you like a post** and the like button starts doing two jobs. The
filename, the folder and the conflict behaviour are exactly the same as pressing the download
button — this only changes *when* a save begins, never *what* it produces.

It is **off by default**, and deliberately so: a download you didn't ask for is a worse surprise
than one you have to click for. A few details worth knowing:

* **Only liking triggers it.** Removing a like does nothing — the two states are different buttons
  underneath, and only the "not yet liked" one is watched. On X, saving starts once the like has actually
  registered, so nothing is saved when you're logged out, or when a post with a community note only
  opened its menu. On Poipiku, every emoji reaction you
  send counts as a like. On Privatter, picking any reaction icon (heart, paw, face…) from the panel
  that ♡いいね opens counts as a like; opening the panel itself doesn't, and neither does ★お気に入り.
  On Privatter+, picking any icon in the reaction picker counts as a like. Clicking a reaction that's
  already been sent (which cancels it on Privatter+) and the bookmark button don't. Skeb has no like
  button, so this setting does nothing there — use the download button. On Niconico Seiga, adding an
  illustration to a clip folder (the "○○に追加" button) counts as a like; that button looks the same
  after you press it, so every press counts, but an illustration that's already saved isn't saved again.
  While you have no clip folder yet (the button reads "作成", create), it doesn't count. Niconico Manga's
  お気に入り (favourite) applies to a whole series, not an episode, so it isn't linked.
* **Text-only posts are ignored silently.** No toast, no error. Nothing happens at all.
* **A like never re-saves something already saved.** Like → unlike → like again produces one set
  of files, not two. The same goes for a post you saved with a button: if every item is saved, a
  like does nothing; if only some are, it saves the rest. This uses the same record as the
  saved-state buttons above, so it lasts until you close the browser. (Buttons, by contrast, will
  save again as often as you like.)
* **The like itself is untouched.** The extension watches the click and gets out of the way; it
  never cancels or delays the site's own handling.

### What it deliberately leaves alone

* **Quote posts.** Media inside the quoted post belongs to that post, not this one, so it's
  excluded on both sites. Open the quoted post itself and it gets its own button.
* **Link-card previews** (`card.*`, or in X's newer layout external links that open in a new tab, on X;
  `<a href="http…">` thumbnails on Bluesky).
* **External GIF embeds** such as Tenor — they aren't hosted by the site.
* **The lightbox, except on X.** No buttons are injected into the full-screen image viewers of the
  other sites; use the buttons on the post itself. X's viewer gets only the main button (save every
  item) under the image — no per-item buttons, since it shows one item at a time.
* Avatars, banners, and anything that isn't post media.
* **On Poipiku: anything you haven't unlocked.** Password, follower-only, age-gated and warning
  posts only get buttons for the images you can already see. The extension never enters a password
  or opens a post for you. While such a post is still locked, its main button is shown anyway;
  pressing it just tells you to unlock the post first (a reaction on a locked post does nothing). Buttons appear only on a post's own page (`/{user}/{post}.html`) and in the
  こそフォロ / フォロータグ lists (`/MyHomePcV.jsp`, `/MyHomeTagPcV.jsp`), not in other lists or
  timelines (the お気に入り bookmark list uses a different layout).
* **On Privatter: anything you haven't unlocked, and the lists.** A password or login-only post shows
  no images until you open it yourself; once you do, the page reloads with the images and the buttons
  appear. The extension never enters a password or signs in for you. Buttons appear only on image
  posts (`/i/…`) and text posts (`/p/…`), not on user pages (`/u/…`) or other lists. Privatter+ works the
  same way: a password-protected post gets buttons once you've entered the password and the page has
  reloaded, and buttons appear only on posts (`/page/…`), not on user pages (`/user/…`) or other lists.
* **On Skeb: originals and unwatermarked images.** Skeb's image, video and audio URLs are signed, so only
  what the page shows can be fetched — for images, usually an 800px-wide WebP — and when you're neither
  the client nor the creator, it still carries the "SAMPLE" watermark. The extension never removes the
  watermark or goes after the delivered originals (PSD files and the like). Videos and audio are saved in
  the format the page plays (MP4, MP3 and so on). Buttons appear only on a work's page, not on creator
  pages, search results or other lists.
* **On Niconico: manga originals, and the lists.** On Niconico Manga, what's saved is the page image as
  shown (WebP). An illustration's full-size image on Niconico Seiga can only be fetched while you're signed
  in. Buttons appear only on illustration pages (`/seiga/im…`) and manga episode pages (`/watch/mg…`), not
  on user pages or lists.

---

## 🏷️ Filenames

The default template is:

```
{site}/{user}-{id}[-{datetime}]-{kind}{n}.{ext}
```

which produces, for the second image of a four-image X post:

```
x/example_user-1234567890123456789-20260819_142530-img2.jpg
```

Open the settings popup and the nine sample previews update as you type, so you never have to
save a file to find out what the template does.

### Placeholders

**Author & post**

| Placeholder | Value |
| :--- | :--- |
| `{site}` | `x`, `bsky`, `poipiku`, `privatter`, `privatterplus`, `skeb` or `niconico` |
| `{user}` | Screen name (X), handle (Bluesky), numeric user ID (Poipiku), user name (Privatter, Privatter+), the creator's user name (Skeb — not the client's) or the numeric user ID of the poster or author (Niconico) |
| `{name}` | Display name |
| `{id}` | Post ID. On Privatter, the post type plus its number — `i7962168` for an image post, `p12082367` for a text post (the two are numbered separately). On Privatter+, the post's ID from its URL (`6975d5e22c2c3`). On Skeb, the work number (`12` in `/works/12`). On Niconico, the work ID with its prefix (`im10935628`, `mg821133`) |
| `{text}` | Post body, with URLs removed. On Privatter, the caption of an image post, or the title of a text post. On Privatter+, the post's title. On Skeb, the request text (the translation if one is shown first). On Niconico Seiga, the illustration's title; on Niconico Manga, "series title episode title" |

**Date & time** — the post's own timestamp, converted to your local timezone. Poipiku pages don't
show when a post was made, so these are empty there (wrap them in `[ ]`, or use `{dl_datetime}`).
Privatter and Privatter+ show the time in Japan time, and it is read as such

| Placeholder | Example |
| :--- | :--- |
| `{datetime}` | `20260819_142530` |
| `{date}` | `20260819` |
| `{time}` | `142530` |
| `{yyyy}` `{mm}` `{dd}` | `2026` `08` `19` |
| `{hh}` `{mi}` `{ss}` | `14` `25` `30` |
| `{dl_date}` `{dl_datetime}` | When *you* pressed the button, not when it was posted |

**Media**

| Placeholder | Value |
| :--- | :--- |
| `{n}` | Index within the post — `1`, `2`, `3` … |
| `{nn}` | Same, zero-padded — `01`, `02` … |
| `{n?}` | Same as `{n}`, but empty when the post has only one item |
| `{total}` | How many items the post has |
| `{kind}` | `img` / `vid` / `gif` / `aud` (`gif` covers GIFs on X, and videos posted as GIFs on Bluesky) |
| `{ext}` | `jpg`, `png`, `mp4`, `webm` … |
| `{media_id}` | The original file's ID — the CID on Bluesky, the media hash on X, the file name on Poipiku, Privatter and Privatter+, the file's ID (a UUID) on Skeb, the illustration number on Niconico Seiga, the page image's number on Niconico Manga |
| `{res}` | `1280x720` for X video, the aspect ratio for Bluesky, `orig` for X images, the loaded size for Skeb images and Niconico Manga pages (empty on Niconico Seiga illustrations, Poipiku, Privatter and Privatter+) |

### Syntax

| Syntax | Meaning |
| :--- | :--- |
| `/` | Subfolder separator (relative to your download folder) |
| `[ … ]` | Conditional block — if any placeholder inside it is empty, **the whole block disappears** |
| `\[` `\]` | A literal square bracket |
| `:20` | Length limit, e.g. `{text:20}` or `{name:12}` — works on any placeholder |

Conditional blocks are what make one template work everywhere. `{user}-{id}[-{res}].{ext}` gives
you `user-123-1280x720.mp4` for an X video and `user-123.jpg` for an image, without leaving a
dangling hyphen behind.

### Rules the renderer applies for you

* Characters that filenames can't contain are stripped from **values**, so a display name full of
  emoji and slashes can't break out into a folder path. That is `\ / : * ? " < > |`, control
  characters, and the invisible *format* characters Chrome and Firefox refuse to save under:
  zero-width joiners and spaces, direction marks, soft hyphens, byte-order marks and tag characters.
  The zero-width joiner sits inside joined emoji, so `👨‍💻` comes out as `👨💻` — leaving it in
  would make the browser reject the whole download.
* The same characters are also stripped if you typed them into the template itself (a literal `:`
  or `?`, say), so the browser never rejects the name.
* Runs of whitespace — line breaks and tabs included — collapse to a single space, and
  leading/trailing spaces are trimmed.
* Length limits (`:20` and so on) count *visible characters*, so even joined emoji like `👨‍👩‍👧`
  are never cut in half.
* Each path segment has leading and trailing dots, spaces and `~` removed (Chrome refuses a `~` at
  either end of a folder or file name), and empty segments are dropped — which also means `..`
  can never survive into the path.
* Each segment — folder or file name — is capped at **150 bytes** of UTF-8: roughly 150 Latin
  characters, or about 50 Japanese ones. File names are trimmed from the stem so the extension
  survives. Most file systems allow 255 bytes; the rest is headroom for the temporary suffix the
  browser adds while downloading.
* A segment that turns out to be a reserved Windows name (`CON`, `NUL`, `COM1`, `CLOCK$` …) or
  `desktop.ini` / `Thumbs.db` gets a `_` prefix, and one ending in an extension the browsers refuse
  (`.lnk`, `.local`, `.url`, `.scf`, `.desktop`) gets a `_` suffix.
* If the file-name part renders to nothing, the file is saved as `download`.
* If the template itself is blank (or only spaces), the default template is used instead.
* A name that isn't in the placeholder list, such as `{toString}`, renders as nothing (and the
  settings screen warns about it).

---

## ⚙️ Settings

Click the toolbar icon (or open the extension's options page — it's the same screen).

| Setting | Default | What it does |
| :--- | :--- | :--- |
| **Filename** | `{site}/{user}-{id}[-{datetime}]-{kind}{n}.{ext}` | The template. Warnings appear below it for unbalanced `[ ]`, unknown placeholders, and a missing `{ext}`. |
| **If a file exists** | Save with a number suffix | `uniquify` / `overwrite` / `prompt`, passed straight to the browser's download API. Firefox doesn't support `prompt` (*Ask every time*), so it isn't offered there. |
| **Always show the save dialog** | OFF | Ask where to put every single file. |
| **Also download when you like a post** | OFF | Liking a post saves its media too. See above. |
| **Restore defaults** | — | Puts all four back. |

There's no Save button. Switches and the drop-down are saved the moment you change them; the
filename is saved about 0.4 seconds after you stop typing (or as soon as you leave the field or
close the popup). A short *Saved* appears in the corner.

Settings live in `storage.sync`, so they follow your browser profile to your other devices if
you're signed in. The record behind the saved-state buttons — post IDs and which items of each
were saved — is kept separately in `storage.session`: it isn't synced, and it's gone when you close
the browser.

---

## 💡 How it works

Every site goes through the same core (`shared/core.js`): find posts, inject buttons, hand the
post and its list of media to the background script — which builds each filename from your
template with the same code the settings page previews with, and queues the downloads — update the
counter and the buttons' saved state, and show a toast if something failed.
Everything site-specific lives in an adapter. The adapters solve very different problems.

### X — reading the response the page already received

The player's `<video>` element has `src="blob:https://x.com/…"`. A blob URL is a handle to data
the page already holds in memory; it means nothing outside that page and can't be downloaded.
The real MP4 URL is in the GraphQL JSON that X itself fetched moments earlier.

So `sites/x/interceptor.js` runs in the **MAIN world** — the same JavaScript world as the page,
which is the only place `window.fetch` can be wrapped — and monkey-patches `fetch` and
`XMLHttpRequest`. For any request to `/graphql/` or `/i/api/`, it clones the response (the body
can only be read once, and X needs its copy), walks the JSON recursively, and picks out every
`rest_id` / `id_str` that has a media array next to it — `media_entities2` directly on the post in the
format X has been sending since December 2026 (where `legacy.entities.media` is left as an empty
shell), or `extended_entities.media` under `legacy` in the older format.

X receives a great many API responses, so all of this is extra work on top of rendering the page.
The response is therefore read as text first, and anything that doesn't contain `"media_url_https"`
— badge counts, settings and the like — is skipped without ever being parsed as JSON. Parsing and
walking run through `requestIdleCallback`, when the browser has nothing better to do (within a second
at most, well before anyone presses a download button). The one exception is an XHR whose
`responseType` is `"json"`: the browser has already parsed it, and X may modify that object
afterwards, so it's walked on the spot — which is cheap, since there's nothing left to parse.

Images become `pbs.twimg.com/media/…?format=…&name=orig`. Videos get their `variants` filtered
down to `video/mp4` and sorted by bitrate, keeping the highest. The result is posted to the
content script with `postMessage`, which validates it before caching. Because scripts on the page
can post messages of the same shape, only `https` URLs on `pbs.twimg.com` / `video.twimg.com` and
image / MP4 extensions are accepted. Media that couldn't be converted stays in the list as `null`,
so item numbers keep lining up with what's on screen. The cache is keyed by post ID, by video ID and by video thumbnail name — the latter two can be
recovered from a thumbnail's `poster` attribute when the post ID isn't reachable (the video ID from
the older `…/amplify_video_thumb/{id}/…` form, the name from the newer `pbs.twimg.com/media/{name}.jpg`
form X has been using since around 2026).

If the interceptor missed the response — you opened the page on a permalink, or the entry was
served before the script ran — `scrapeDom()` takes over and reconstructs what it can from the
DOM: `name=orig` images, GIFs (whose real URL is derivable from the thumbnail name), and any
video whose `src` isn't a blob. Because newer video thumbnails look exactly like photo URLs, nothing
inside a video player is ever treated as a photo — a video whose real URL can't be found counts as
missing rather than having its thumbnail saved in its place.

In December 2026 X moved to a new page layout and dropped almost every `data-testid` the adapter used
to rely on. The adapter now reads the new markers — `data-engagement-action` on the action bar and on
image links, `{id}-author` / `{id}-time` / `{id}-text` ids on timeline posts, `data-press-control` on
video players, `data-slot="xds-modal-surface"` on the media viewer — and keeps the old selectors as
a fallback in case the new layout is rolled out gradually. Two quirks of the new layout matter: a
retweet wraps the original post in a second `<article>`, and a quoted post is also an `<article>`,
nested inside the quote frame (`div[role="link"]`); only the outermost `<article>` counts as a post.
The new layout has no `<time datetime>`, so the post date comes from the post ID, which encodes the
time to the millisecond.

Photos look different again when you're logged out of the new layout: the image link carries no
`data-engagement-action`, and instead of wrapping the image it is a separate link to `/photo/1` laid
over the image's frame (`div[inert]`). There the adapter treats the element holding both as one
media item, and the per-item button is raised above that link so it stays clickable.

### Bluesky — the URL already contains everything

No interception needed. A Bluesky image URL is
`cdn.bsky.app/img/feed_…/plain/{did}/{cid}@jpeg`, and a video poster is
`video.bsky.app/watch/{did}/{cid}/…`. The DID identifies the account permanently and the CID
identifies the file by its content, which is all `com.atproto.sync.getBlob` needs.

Since 2026 a post can carry up to ten images (five or more show as a carousel; the record type is
`app.bsky.embed.gallery`). Every carousel image is in the DOM, so each gets an item button just like
the four-image grid.

What the DOM *doesn't* give you is the post text, the timestamp, the true MIME type, or the
resolution. So when you press save, the extension calls `app.bsky.feed.getPosts` **once** and
fills those in. The timestamp it takes is `indexedAt` — the moment the server received the post.
`record.createdAt` is whatever the author's device claimed it was, and isn't used at all. The blob
itself is then fetched from the author's own PDS, resolved through `plc.directory` (or the
`did:web` document) and falling back to `bsky.social`.

Every one of those calls is optional. If the API is unreachable, the DID and CID from the DOM
are enough to build a working download URL — you just lose the nicer metadata.

### Poipiku — asking for the same URL the page asks for

The thumbnails on a Poipiku post are 640-pixel previews (`cdn.poipiku.com/{user}/{file}_640.jpg`).
The full-size file is behind a CloudFront signed URL (`…/{file}?Expires=…&Signature=…`), which is
what the page itself requests from `/f/ShowIllustDetailF.jsp` when you click an image to enlarge it.
Like the page, it sends the post's password box (`PAS`) as it is: empty for an ordinary post, and the
password you typed for a password-protected one. Sending anything else makes Poipiku return no images.
When you press save, the adapter sends that same request **once**, with your own session, picks the
signed URLs out of the reply and matches them to the thumbnails on screen by file name.

Only thumbnails that are actually on screen are saved. The placeholder images Poipiku shows for a
locked or warning post (`/img/…`) are ignored, and nothing is unlocked on your behalf: a password,
follower-only or age-gated post gets buttons only once you've opened it yourself. If you aren't
signed in, Poipiku doesn't hand out full-size URLs, so nothing can be saved. The page carries no
post date, so the date placeholders are empty.

A single-image warning post is a special case: unlocking it jumps straight to the enlarged view, and
the thumbnail on the page stays a warning image. The enlarged view (`#DetailOverlay`) sits outside the
post, so the adapter watches it separately. Once it shows a signed image belonging to this post, the
warning thumbnail gets a button for that image and the URL already on screen is used directly, with
no extra request. The URL is remembered, so closing the enlarged view doesn't take the button away.

### Privatter — the link is already on the page

Privatter is the easy one. Each image on a post is a resized copy
(`d2pqhom6oey9wx.cloudfront.net/img_resize/{file}`) wrapped in a lightbox link that points straight at
the original (`…/img_original/{file}`, same file name). That URL needs no signature and no session,
so the adapter makes **no requests of its own**: it reads the links already on the page. Images are
lazy-loaded (the `src` is a blank GIF until you scroll to it, and the real URL sits in
`data-original`), so the adapter looks at the link's `href`, then `data-original`, then `src`.

A whole page is one post, and its content lives in the left column (`#left`). Text posts get the
same treatment for any images embedded in the body. Password and login-only posts render a page
without that column until they're unlocked, which reloads the page with the images in it, so a
locked post simply has no buttons. The posting time is printed in Japan time
(`2026-10-10 01:16:59`) and read as `+09:00`. Image and text posts are numbered separately, so the
post ID carries a type letter (`i…` / `p…`) to keep the saved-state record from mixing them up.

Each image link is an inline element wrapped around a block image, so its box doesn't cover the
image. `content.css` turns only the links that carry an item button into image-sized blocks
(centred when the image is), so the button lands on the image's corner and the page layout is
otherwise unchanged.

### Privatter+ — the same idea, on its own site

Privatter+ (`privatter.me`) is a separate service with its own markup. A post lives at
`/page/{id}`, and its images are lazy-loaded `<img>`s whose `src` — and the lightbox link around
them — already point at the original (`media.privatter.me/img/{user number}/original/{file}`), so,
again, the adapter makes no requests of its own. The post is the column that holds the body's
divider (`hr#contents`); a password-protected post renders without it until it's unlocked, so a
locked post has no buttons. The author link (`/user/{name}`) gives the user name and its text the
display name, the title gives `{text}`, and the posting time is read as Japan time.

The reaction picker and the list of reactions already sent use the same class, and clicking a sent
reaction cancels it, so save-on-like only watches the picker (`#reaction_icons .add-reaction`).
Images there are inline and separated by `<br>`, so the links that carry an item button become
`inline-block` rather than blocks (a block would add a blank line). The main button goes right after
the リアクション / コメント tabs under the post, because the share-button row at the top is missing on
some posts; a post without the tabs falls back to the share row, then to the date box. The button is
centred in the row, and its padding isn't counted towards the row's height, so nothing below shifts.

### Skeb — what's shown, signature and all

Skeb (`skeb.jp`) is a single-page app: it switches screens without reloading. So the adapter is loaded
on every skeb.jp page and adds buttons only while a work's page (`/@{creator}/works/{number}`) is shown.
Which work it is gets read again on every redraw — from the share buttons' links on screen, or from the
address bar if there are none — rather than once at load.

A work's media sit one per box in the left column (`.image-column`). Images are `/uploads/origins/{ID}`
on `si.imgix.net`; videos and audio are `/uploads/outputs/{ID}` on `fcdn.skeb.jp`, from the `<source>`
inside the player. Both are signed, and changing even one character of the query breaks them, so the
URL on the page is saved as it is. There's an API for a work's details, but it needs the page's own
credentials, so it isn't used. The extension comes from imgix's `fm` for images (usually `webp`) and from
the `<source>`'s `type` for videos and audio (`video/mp4` → `mp4`, `audio/mp3` → `mp3`, …); audio's
`{kind}` is `aud`.

Work numbers count up per creator, so the saved-state record uses "user name/work number"
(`skeb:example_user/12`) while `{id}` gets the work number alone. The page shows no delivery date, so
the date placeholders are empty. The main button goes after the round シェア (share) buttons in the
right column.

### Niconico Seiga and Niconico Manga — the full size is behind "view full size"

The image on a Niconico Seiga illustration page (`seiga.nicovideo.jp/seiga/im{number}`) is a reduced copy
(`lohas.nicoseiga.jp/thumb/{number}i`). The full-size URL (`lohas.nicoseiga.jp/priv/{signature}/{expiry}/{number}`)
is minted on demand and isn't on the page. The page's 原寸大で見る link (`/image/source/{number}`) redirects a
signed-in user to the full-size page (`lohas.nicoseiga.jp/o/{signature}/{expiry}/{number}`), whose image is the
full-size one. So when you save, the background opens that same link (the browser attaches your Niconico
sign-in cookie) and picks out the full-size URL. The content script can't, because the redirect goes to
another host and the page isn't allowed to read the reply (CORS). The URL doesn't reveal the file type, so a
`HEAD` request asks for just that.

On a Niconico Manga episode page (`manga.nicovideo.jp/watch/mg{number}`), each page image
(`deliver.cdn.nicomanga.jp/thumb/{image number}p?{number}`, a JPEG, held in `data-original` until it lazy-loads;
until December 2026 it was a signed `/thumb/{…}.webp`) is saved from the URL on the page, as it is. The author comes from the author link under 作品情報 (`/manga/list?user_id=…`).

`{id}` keeps the `im` / `mg` prefix, because illustrations and manga are numbered separately. The post date is
read as Japan time. The main button goes right after the post date at the top. Save-on-like follows the
illustration's "add to clip folder" button (`#ko_clip button.add_clip_button`); since that button never
changes its look, it only counts while the clip-folder list has an entry (the button reads "○○に追加").

### Injecting the buttons

X and Bluesky replace their timelines continuously as you scroll, so there's no load event to hook.
A `MutationObserver` watches the whole document instead — but since the DOM never stops changing on
either site, it never rescans the page. (Poipiku is a plain server-rendered page, but unlocking a
post adds its images later, so it uses the same mechanism. Privatter's images load lazily, and the
same mechanism picks them up too.) Only **the posts that changed** are looked at again:

* **Only relevant changes mark a post.** A post is marked when an element containing posts is
  added; when, inside a post, an element the buttons depend on (the adapter's `watch`: media, links
  to the post, action-bar buttons) is added or removed; or when an image's `src`, a video's
  `poster` or a link's `href` changes. A playing video's timestamp, or the extension's own buttons
  being added, don't mark anything.
* **Marked posts are handled together on the next animation frame**, via `requestAnimationFrame`,
  so new buttons make it into the next paint.
* **Reading and writing happen in separate passes.** Reading an element's size forces the browser to
  lay out the page, so interleaving reads and writes would cost one layout per post. Every marked
  post is examined first; only then is anything written. Sizes are read only when looking for a
  place to put the button of a newly found media item.
* **Buttons are remembered**, in `WeakMap`s keyed by the media item and the post, so the DOM isn't
  searched again. Those entries disappear with their elements, so nothing accumulates.
* **Clicks are caught in one place**: a single capture-phase listener on `document` rather than one
  per button. It runs before anything on the page, so the site's own handlers (opening the post and
  so on) never see the click.

Injection is idempotent: a post that already has buttons gets no new ones, only a refresh of their
saved state — and a button whose look hasn't changed isn't touched at all. An exception on one post
doesn't stop the others.

Item buttons need an ancestor that has a size and doesn't contain any *other* media in the post
— otherwise every button in a four-image grid would stack in the same corner. `anchorOf()` walks
up from the thumbnail until it finds one. If nothing has a size yet — an image that hasn't loaded,
say — it tries again every half-second, up to six times, before giving up on that one item.

### Watching the like button

The like button is not one button but two: X's newer layout marks a liked post's button
`aria-pressed="true"` (the older one swapped `data-testid="like"` for `data-testid="unlike"`), and
Bluesky does the same with `likeBtn` and `unlikeBtn`. An adapter supplies a selector for the
not-yet-liked state only, which is what makes "like saves,
unlike doesn't" fall out of the selector rather than out of extra state-tracking. Poipiku has no
like, only emoji reactions that can be sent repeatedly, so every reaction button counts; the
saved-media record is what stops a second reaction from saving the same files again.

The listener sits on `document` in the capture phase, so it still fires on sites that stop
propagation further down. It reads the event and returns — no `preventDefault()`, no
`stopPropagation()`. Liking remains entirely the site's business.

What it deliberately *doesn't* do is watch the DOM for a post's like state flipping. That would
also catch the keyboard shortcut, but both timelines recycle elements as you scroll, and a
recycled node changing state looks identical to a real like. Downloads that start on their own are
worse than downloads that occasionally don't, so only a real click counts.

On X, though, clicking the like button doesn't always like the post: logged out, you get a sign-in
prompt, and on some posts a menu opens first. So on X only, and **only after such a click**, the
extension watches that one action bar for up to 30 seconds and saves when it turns into the liked state
(the adapter's `likedButton`). If the element has been recycled for another post by then, it does nothing.

### Saving, and what happens when it fails

Browsers stop an idle background script. Chrome stops it after 30 seconds with nothing happening,
or when a single event takes more than five minutes to handle; Firefox stops it after 30 seconds
without an incoming event, and merely calling APIs doesn't count. So the background script never
sits inside a function waiting for a download to finish. Instead, it's built to **pick up where it
left off whenever it's woken**:

* **The queue, the item being saved and the counter are written to `storage.session` on every
  change.** A restarted background script reads them back and carries on.
* **A save request is answered immediately** with how many items were accepted. Progress and
  results follow separately — the counter together with any file that was just saved
  (`smdUpdate`), and the result of one button press (`smdBatch`), which is also what clears the
  button's busy state.
* **Completion arrives as a `downloads.onChanged` event.** `downloads.download()` returns as soon as
  a transfer *starts*, so this event is what tells a finished file from a 404. Only `complete`
  counts as a success.
* **An `alarms` tick every 30 seconds** (only while something is queued) catches any missed event,
  and gives up on a transfer whose received byte count hasn't moved for **three minutes**. Total
  time doesn't matter, so a big video on a slow line still gets to finish. A transfer given up on
  this way is left in place, since the user may simply have paused it.

Up to **three saves run at the same time**, even across posts; each time one finishes, the next file
from the head of the queue starts. It stops at three because more parallel transfers fail more often.
With *Always show the save dialog* on, or *If a file exists* set to *Ask every time*, saves go one at a
time instead, so a stack of dialogs never opens at once. A file waiting out a retry delay doesn't hold up the files queued behind it. The background script also
checks every URL and file name itself: nothing but X's media hosts, Bluesky's `getBlob` and
Poipiku's `cdn.poipiku.com` and Privatter's `img_original` path on its CloudFront host and Privatter+'s `/img/{user number}/original/` path on `media.privatter.me` and Skeb's `/uploads/origins/` on `si.imgix.net` and `/uploads/outputs/` on `fcdn.skeb.jp` and Niconico's `/priv/` on `lohas.nicoseiga.jp` and `/thumb/{image number}p` (or the older `/thumb/{…}.webp`) on `deliver.cdn.nicomanga.jp` are downloaded, and nothing is written outside the downloads folder. Anything rejected counts as failed.
`getBlob` requests never go to an IP address or a local-network name.
Only image, video and audio file extensions are accepted; anything else becomes `jpg`, `mp4` or `mp3` depending on the kind.

Failures are retried — three times, waiting 0.3 s, then 0.8 s, then 1.5 s. Interruption reasons that
can't change on a second attempt (a 404, a 403, no disk space, and so on) skip the retries and fail
immediately. Each failed attempt is erased from the download history before the next one, so a file
that never arrives leaves nothing behind — no broken file, no row in the downloads list.

Closing the save dialog, or cancelling a download from the browser's download list, doesn't count as
a failure: it isn't added to *Failed*, and no toast appears.

### The counter and the saved-media record

The counter is stored in `storage.session` alongside the queue, and every time a file changes
state the background sends an `smdUpdate` message to every open X / Bluesky / Poipiku / Privatter / Privatter+ / Skeb / Niconico tab (a file that was
just saved rides along in the same message, halving the number of messages). Because it's saved
with the queue, the numbers stay right even if the background script is stopped and restarted. The
background also decides *when* the counter should disappear (`hideAt`) and sends that along, so every
tab hides it at the same moment; the next save after that starts counting from zero again.

The saved-media record lives in `storage.session`, shaped like `{ "x:1234567890": value }`. The key
is `site:postId`, and the value is a single number: *media count × 2³² + a bit mask of the saved
items*, where bit *n* is set once item *n* (zero-based) has been saved — so items 1 and 3 of four
saved is `4 × 2³² + 0b101`. That's much lighter than an object or array per post, in memory, in
messages and in writes (and it's why only posts with up to 32 media items are recorded; Bluesky
stops at ten, and X has allowed more than four since 2026). A Poipiku post with more than 32 images still saves normally, it just
never shows the saved state — and for the same reason, reacting to it again saves it again. It's capped at 3000 posts, oldest dropped first. A tab that has just
loaded sends `smdState` to receive the current counter and the part of the record for its own site.

X sometimes reuses a post's elements to show a different post. Link `href` changes are watched too,
so the buttons are repainted when that happens. When a file is saved, only the places showing that
post are repainted.

Normal and private windows share the same background script, so both the counter and the record
are kept per the sending tab's `incognito` flag. Because `storage.session` survives until the whole
browser closes, the private-window record is dropped from a `windows.onRemoved` listener as soon as
no private windows remain. In Firefox, a save requested from a private window is also started as a
private download (`downloads.download({ incognito: true })`), so it stays out of the normal download
history; Chrome has no such option.

---

## ❓ Troubleshooting

**No button appears on a post.**
The post has no media the extension recognises — link-card previews, Tenor GIFs and quoted media
are excluded on purpose. If the timeline was mid-render, scrolling away and back re-triggers the
scan. Full-screen lightboxes get no buttons, except X's, which gets the main button only.

**Liking a post doesn't download anything.**
Check the setting is on — it ships off. Then check the post actually has media the extension
recognises: quoted media, link-card previews and Tenor GIFs are excluded here exactly as they are
for the buttons. Note also that X's `L` keyboard shortcut isn't detected; only a click on the like
button is. And a like never re-saves media that's already saved — if the buttons show a check
mark, that's why. Press the download button instead; buttons will save again as often as you like.

**The saved-state check marks disappeared.**
The record is cleared when the browser closes, and when the extension is updated or reloaded.
Private-window records are cleared when the last private window closes.

**The counter shows more files than I saved in this tab.**
It's the total across all open tabs (private windows are counted separately), so saves running in
another tab are included.

**On X: "Could not get the media URL. Please reload the page."**
The GraphQL response for that post was never seen, and the DOM fallback found nothing usable —
which is the normal outcome for a video whose `src` is a blob. Reload the page so X refetches it
with the interceptor already in place.

**A Bluesky download fails for one particular account.**
That account probably self-hosts with a `did:web` identity. Its DID document lives on its own
domain, which isn't in `host_permissions`, so the PDS can't be resolved and the request falls
back to `bsky.social` — where the blob isn't. Adding `"https://*/*"` to `host_permissions` in
`manifest.json` fixes it, at the cost of granting read access to every site. The default is
deliberately narrow.

Accounts whose PDS address is an IP address or a local-network name (`localhost`, `.local`, `.internal`
and so on) can't be saved from either. Authors write that address themselves, so this keeps a post from
sending requests to devices on the network of whoever presses the save button.

**"Failed to download N file(s)."**
The transfer was attempted four times — once, then three retries — and never completed. On Bluesky
this usually means the PDS lookup landed on the wrong server (see the `did:web` entry above); on X
it usually means the media URL had already expired, and reloading the page gets a fresh one. The
failed attempts are erased, so there's no half-written file to clean up.

**Files are saved without an extension.**
Your template is missing `{ext}` — the warning line under the input says so.

**Firefox doesn't offer "Ask every time".**
Firefox's download API doesn't support it. To choose a location for every file, turn on
*Always show the save dialog* instead.

**Part of the filename vanished.**
Either a conditional block was dropped because a placeholder inside it was empty, the characters
were illegal in a filename and were stripped, or the segment hit the 150-byte cap. `{text}` also has all URLs removed, so
a post that was nothing but a link renders as empty.

**Everything is landing in one folder / in strange subfolders.**
`/` in the template creates subfolders relative to your download folder. Remove it, or add one.

**The save dialog appears for every file (or never appears).**
That's **Always show the save dialog**, plus your browser's own "ask where to save each file"
setting — both have to be off for silent saving.

**On Poipiku: "Could not get the media URL."**
You need to be signed in to Poipiku — the full-size URLs are only handed out to a signed-in
session. For a locked post (password, follower-only, age-gated, warning), open it first; only
images that are already visible on the page are saved. Buttons only appear on a post's own page
and in the こそフォロ / フォロータグ lists, not in other lists.

**On Privatter: no button appears.**
Buttons only appear on image posts (`/i/…`) and text posts (`/p/…`) whose images you can see. For a
password or login-only post, enter the password or sign in first; the page reloads with the images
and the buttons appear. User pages (`/u/…`) and other lists get no buttons. On Privatter+, buttons
appear only on posts (`/page/…`); for a password-protected post, enter the password first.

**On Skeb: no button appears, or the image is watermarked.**
Buttons only appear on a work's page (`/@…/works/…`). What gets saved is exactly the media the page
shows, so unless you're the client or the creator it carries the "SAMPLE" watermark, and an image is the
size it's shown at (usually 800px wide).

**On Niconico Seiga: "couldn't get the media URL".**
An illustration's full-size image can only be fetched while you're signed in to Niconico. Sign in and press
the button again. Buttons only appear on illustration pages (`/seiga/im…`) and manga episode pages (`/watch/mg…`).

**Settings reset themselves on another machine.**
They're stored in `storage.sync` and follow your browser profile. If two devices disagree, the
last write wins.

---

## 🌐 Requirements

* **Manifest version:** V3
* **Google Chrome:** latest (the manifest's floor is v126)
* **Mozilla Firefox:** latest (the manifest's floor is v140.0)

**Only the latest Chrome and Firefox are targeted.** There is no compatibility code for older
versions or for other browsers, Chromium-based ones included.

The floors written into the manifests come from things the extension actually uses. On Chrome it's
`URL.parse` (Chrome 126), used to validate URLs; older versions of Chrome can't install it.

On Firefox the binding constraint isn't a JavaScript or CSS feature at all — it's
`browser_specific_settings.gecko.data_collection_permissions`, the key that declares this
extension collects nothing. Firefox only understands it from **140** onwards, and Mozilla's own
guidance is to set `strict_min_version` to match so the extension can't install somewhere the
declaration would be silently ignored.

`manifest.json` is written to load as it is in both browsers. It carries the browser-specific key
for each side (`minimum_chrome_version` for Chrome, `browser_specific_settings` for Firefox) and
declares the background both ways: `service_worker`, which Chrome uses, and `scripts`, which Firefox
runs as an event page. Each browser ignores the half meant for the other — both have accepted this
since version 121, well below the floors above. `manifest-chrome.json` and `manifest-firefox.json`
are single-browser versions that keep only their own side of those three keys; everything else is
identical across all three.

**Firefox for Android is not supported.** The `downloads` API — which is the entire point of this
extension — is documented inconsistently there, and `saveAs: true` is known to raise an error.
Until that's tested on real hardware, claiming support would be guessing.

---

## 🔒 Privacy

No analytics, no telemetry, no identifiers, no ads, and no server belonging to the developer.

The extension asks for three permissions — `downloads` to save files (and to follow each save to
completion, so failures can be retried and cleared away), `storage` to remember your four settings
and, until the browser closes, which media you've saved and what's still queued, and `alarms` to
check on a running download every 30 seconds — plus access to `x.com`, `twitter.com`, `bsky.app`,
`public.api.bsky.app`, `plc.directory`, `poipiku.com`, `cdn.poipiku.com`, `privatter.net`, `privatter.me`, `skeb.jp`, `seiga.nicovideo.jp`, `manga.nicovideo.jp` and `lohas.nicoseiga.jp`.

It does make network requests, and it's worth being precise about which: **only when a save is
triggered** — by the download button, or by a like if you turned that on — and only to Bluesky's
public API and the author's PDS, or, on Poipiku, to `poipiku.com` itself (the same request the page
makes when you enlarge an image, sent with your Poipiku session) and its image server, or, for a
Niconico Seiga illustration, to its 原寸大で見る link (`seiga.nicovideo.jp`, redirecting to `lohas.nicoseiga.jp`,
sent with your Niconico session). On X, Privatter, Privatter+, Skeb and Niconico Manga it makes no requests of its own apart from the download itself — it reads what the page
had already received (on Privatter and Privatter+, the image links on the page; on Skeb and Niconico Manga, the URLs of the media shown). Which media you've saved is recorded only on your device, in
`storage.session`, for the saved-state buttons — never synced, never sent, and cleared when the
browser closes. What you view and which posts you like aren't recorded at all (a save triggered by a
like is remembered as a save, nothing more), and nothing about what you view or save is transmitted.
Full details in [PRIVACY.md](PRIVACY.md).

---

## 🧑💻 For developers

### Project layout

```
manifest.json             Extension manifest (MV3) — loads as-is in both Chrome and Firefox
manifest-chrome.json      Chrome-only version: minimum_chrome_version, service-worker background
manifest-firefox.json     Firefox-only version: browser_specific_settings, event-page background
background.js             Service worker: filenames, download queue (retries, resumes after being stopped), counter, saved-media record, Bluesky API, DID → PDS resolution, caching
popup.html/.css/.js       Settings UI (also serves as the options page)
content.css               Button, toast and counter styles, injected into every site
shared/template.js        SMD  — settings, defaults, filename templates (used by the background and the settings page)
shared/core.js            SMDCore — button injection, save flow, toasts, counter, saved-state buttons, helpers for adapters
sites/x/interceptor.js    MAIN world: wraps fetch / XHR to harvest media URLs
sites/x/content.js        X adapter
sites/bluesky/content.js  Bluesky adapter
sites/poipiku/content.js  Poipiku adapter
sites/privatter/content.js  Privatter adapter
sites/privatterplus/content.js  Privatter+ adapter
sites/skeb/content.js     Skeb adapter
sites/niconico/content.js Niconico Seiga / Niconico Manga adapter
_locales/                 UI translations for 9 languages
icons/
```

`shared/core.js` holds everything that isn't site-specific. Each site supplies one adapter object
— six required keys plus one optional — and calls `SMDCore.start()`:

| Key | Role |
| :--- | :--- |
| `site` | `"x"` / `"bluesky"` / `"poipiku"` / `"privatter"` / `"privatterplus"` / `"skeb"` / `"niconico"`. Selects the CSS accent colour via `<html data-smd-site>` |
| `postRoot` | Selector matching the container of a single post |
| `mediaContainers(root)` | The elements wrapping each media item |
| `postId(root)` | Just the post ID (or `null`), quickly. Called every time the buttons are repainted, so keep it light |
| `readPost(root)` | `{ site, screenName, postId, name, text, time }` or `null`. May be expensive (it reads the post text); only called when saving |
| `getMedia(root, post)` | `[{ kind, url, ext, id, res }]`, in the same order as `mediaContainers`, with `null` for any item whose URL is unknown (never drop it — item buttons are matched by position). May also fill in fields on `post` |
| `actionBar(root)` | The element the main button is appended to |
| `likeButton` | *Optional.* Selector for the like button, used by save-on-like. Must **not** match the un-like button. Omit it and only that feature switches off |
| `likedButton`, `likeBar` | *Optional, used together.* Selectors for the already-liked button and the action bar around it. With them, a save starts only once the bar shows the liked state after a click; without them, it starts on the click |
| `isLocked(root)` | *Optional.* `true` for a post whose media exists but isn't shown yet (password, warning…). Such a post gets a main button even with no media, and pressing it asks the user to unlock the post first. Omit it and posts without media get no buttons |
| `watch` | *Optional.* Selector for the elements the buttons depend on (media, links to the post, action-bar buttons). Only additions or removals of these inside a post cause its buttons to be looked at again. Omit it and any change inside a post does (it works, just more slowly) |

### Adding a site

Write an adapter with those keys, add its content-script entry (and any `host_permissions`)
to all three manifests, add the site to the `SITE` map in `shared/template.js` so `{site}` renders
sensibly, and add an accent-colour block to `content.css`. `shared/core.js` shouldn't need to
change. It also offers a few small helpers that adapters tend to need: `SMDCore.decode()` (URL
decoding that never throws), `SMDCore.textOf()` (an element's text with `<br>` turned into line
breaks), `SMDCore.jstTime()` (a Japan-time date match → ISO 8601) and `SMDCore.photoOf()` (a media
item built from an image's file name).

### Debugging

There's no build step, so `chrome://extensions` → **Reload** picks up every edit.

* **Content scripts, the toast and the counter** — the page's own console.
* **The interceptor** — also the page's console, but note it runs in the MAIN world, so it shares
  globals with X itself.
* **`background.js`** — the service worker's console, reachable from the extensions page. It stops
  when idle and restarts on the next message, which empties its cache; that's expected. The queue
  and counter (key `queue`) and the saved-media record can be inspected there with
  `chrome.storage.session.get()` — unlike the cache, they survive the service worker stopping.

To preview a UI language without changing your browser settings, note that `popup.js` reads
`chrome.i18n.getUILanguage()` — switch the browser's display language, or load the folder with a
different `default_locale` while testing.

---

## License

Licensed under either of

* Apache License, Version 2.0 ([LICENSE-APACHE](LICENSE-APACHE) or http://www.apache.org/licenses/LICENSE-2.0)
* MIT License ([LICENSE-MIT](LICENSE-MIT) or http://opensource.org/licenses/MIT)

at your option.

### Contribution

Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in
the work by you, as defined in the Apache-2.0 license, shall be dual licensed as above, without any
additional terms or conditions.
