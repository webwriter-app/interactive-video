<!-- webwriter:metadata:start -->
# Interactive Video (`@webwriter/interactive-video@4.2.0`)
[License: MIT](LICENSE) · Version 4.2.0 · `npm install @webwriter/interactive-video`

Add interactive popups to audio and video content. Supports several providers (YouTube, Vimeo, TikTok, direct links).
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
## Overview
`webwriter-interactive-video` makes a video or audio recording interactive: it pauses at chosen moments to show a popup (a question, a hint, an explanation, an image) and offers chapters to jump between. Each popup is a `webwriter-video-interaction` child, never used on its own.

## Authoring structure
```html
<webwriter-interactive-video video-url="https://www.youtube.com/watch?v=XXXXXXXXXXX">
  <script type="application/json" slot="data">{"chapterConfig":[{"title":"Introduction","startTime":0},{"title":"The experiment","startTime":95}]}</script>
  <webwriter-video-interaction id="0" starttime="42" endtime="47" posx="25" posy="25" width="400" height="225">
    <p>What do you expect to happen next?</p>
  </webwriter-video-interaction>
  <webwriter-video-interaction id="1" starttime="120" endtime="126" posx="5" posy="70" width="720" height="110" noinitialpause background-color="#fff3cd">
    <p>Note the color change of the solution.</p>
  </webwriter-video-interaction>
</webwriter-interactive-video>
```

- **Media:** a media file can only be added in the editor ("Import media file"). Audio (Spotify, audio files) shows its cover or waveform in a 16:9 picture, and popups sit on it as on a video.
- **Popups:** the editor's 5 s window suits questions too: a popup that has paused the media stays open for as long as it is paused. A popup with `noinitialpause` disappears at `endtime`, so give a note time to be read, about 5 to 10 s for a sentence. A window shorter than 2 s may pass unseen, and a popup that starts after the end of the media never appears.
- **Placement:** the editor's default, a centered box of half the player, is `posx="25" posy="25" width="400" height="225"`; a bar across the bottom of a 16:9 player is `posx="5" posy="70" width="720" height="110"`.
- **Size for the content:** with default text, the close button and padding take about 50 px of `height`, a one-line paragraph or one-item list about 50 px, each further line or list item 20 px, with 10 px between blocks. A one-line note needs about 110, a title line plus a three-item list about 210 (e.g. `posy="50" height="210"`).

## Playing
Space or K plays and pauses, F toggles fullscreen, M mutes, the up and down arrows change the volume, left and right skip 5 s, J and L 10 s, and C opens the chapters. The markers above the progress bar are buttons; in edit mode an interaction marker can be dragged, or moved with the left and right arrows (1 s, 5 s with Shift). The controls collapse in a narrow container. On paper the title, the chapters and the popups with their time spans are printed instead of the media.

## Conversions
A `video` or `audio` element with a source becomes the media of a new widget, and a widget whose media is a file or direct link becomes a `video` or `audio` element (popups and chapters are dropped). WebVTT (`.vtt`) holds the chapters as cues and the popups as cues `interaction-<id>` with their text; formatting, images and position are dropped. Importing WebVTT replaces the chapters if it has any, retimes the popups with the same id and adds the other cues as new popups.

## Limitations
- Popups do not check answers and show all their content at once, so keep a question's answer out of its popup: put it in a `details` element or a later popup, or, for a question with feedback, put a quiz widget from another package inside the popup.
- Linked media needs a network connection.
- Older documents may have `color` or `initialpause` on popups; the widget ignores them (use `background-color` and `noinitialpause`).
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/interactive-video/dist/widgets/webwriter-interactive-video.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/interactive-video/dist/widgets/webwriter-interactive-video.js"></script>
<webwriter-interactive-video></webwriter-interactive-video>
```

With a bundler, run `npm install @webwriter/interactive-video` and import `@webwriter/interactive-video/widgets/webwriter-interactive-video.js`.

## `WebwriterInteractiveVideo` (`<webwriter-interactive-video>`)

A video or audio player with chapters and timed popups that pause the media.
Use it to pause a recording for a question or an explanation, or to split a long recording into chapters.
Set the media with `video-url`. Each popup is a `webwriter-video-interaction` child holding flow content (text, images, other widgets).
The chapters go in the data block, a `<script type="application/json" slot="data">` child.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `hideInteractions` (`hide-interactions`) | `boolean` | Hides the popups: the media plays through without showing or pausing for any interaction. Their markers stay on the progress bar. Off by default. | `false` |
| `hideChapters` (`hide-chapters`) | `boolean` | Hides the chapters: no chapter markers, chapter button or list, and no chapters in print or in the `chapter` signal. The chapters stay in the data block. Off by default. | `false` |
| `disablePlaybackRateChange` (`disable-playback-rate-change`) | `boolean` | Hides the playback speed menu, so that viewers cannot change the speed. Off by default. Spotify and TikTok media never have a speed menu, so they always play at normal speed. | `false` |
| `videoURL` (`video-url`) | `string` | The media link: a YouTube, Vimeo or TikTok video, a Spotify track or episode (not an album, playlist or show), or a direct URL of a video or audio file whose server allows cross-origin requests and sends a `video/*` or `audio/*` type. Use the address or share link as the provider gives it, such as `https://www.youtube.com/watch?v=…`, `https://youtu.be/…` or `https://open.spotify.com/episode/…`; parameters such as a start time are ignored, and TikTok short links (`vm.tiktok.com`) do not work. | `""` |
| `videoType` (`video-type`) | `"youtube" \| "vimeo" \| "spotify" \| "tiktok" \| "htmlvideo" \| "htmlaudio" \| "placeholder"` | Set by the widget from the source once it loads; authors leave it out. `youtube`, `vimeo`, `tiktok`, `spotify`: embeds; `htmlvideo`, `htmlaudio`: a file or direct link; `placeholder`: no media yet. | `"placeholder"` |

**Data block:** The chapters, details of the media, an imported media file and an audio waveform.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/interactive-video@4/schemas/video.schema.json",
  "title": "Interactive video data",
  "description": "The data block of <webwriter-interactive-video>: the chapters, details of the media, an imported media file and an audio waveform. Every key is optional, a key of the wrong type is ignored, and unknown keys are kept. The widget writes the four keys back on every change. The media link is the video-url attribute and the popups are child elements, so neither is in here; written markup usually needs only chapterConfig.",
  "type": "object",
  "properties": {
    "chapterConfig": {
      "description": "The chapters, sorted by startTime: the current chapter is the last one that has started. Start the first at 0; the editor keeps the first chapter at 0 and does not delete it. When this is empty or missing, the widget adds one chapter at 0 once the media loads.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/chapter"
      },
      "examples": [
        [
          {
            "title": "Introduction",
            "startTime": 0
          },
          {
            "title": "The experiment",
            "startTime": 95
          }
        ]
      ]
    },
    "videoDetails": {
      "description": "Details of the media, which the widget fills in: the file name of an imported file, the provider's title and author for an embed, and the duration once it is known.",
      "type": "object",
      "properties": {
        "title": {
          "description": "Title of the media, printed above the chapters and used to name a WebVTT export. An embed replaces it with the provider's title when it loads.",
          "type": "string"
        },
        "author": {
          "description": "Author or channel, as the provider reports it. Not shown.",
          "type": "string"
        },
        "duration": {
          "description": "Length of the media in whole seconds, 0 while unknown. Used only while the player does not report a duration itself.",
          "type": "number",
          "minimum": 0
        }
      }
    },
    "videoBase64": {
      "description": "A media file imported in the editor (\"Import media file\"), as a data URL of a video or audio type, or an empty string for none. It takes precedence over video-url. Leave it empty in written markup and use video-url: the whole file is stored in, and saved with, this block.",
      "type": "string",
      "pattern": "^(data:(video|audio)/|$)",
      "examples": [
        "",
        "data:video/webm;base64,…"
      ]
    },
    "waveformData": {
      "description": "The waveform of an audio file or direct audio link, which the widget computes on the first load and stores so that it can draw it at once later: one array (one channel) of up to 24000 peak amplitudes with two decimals. null or missing: it is computed again. Never write it by hand.",
      "type": [
        "array",
        "null"
      ],
      "items": {
        "type": "array",
        "items": {
          "type": "number",
          "minimum": -1,
          "maximum": 1
        }
      }
    }
  },
  "$defs": {
    "chapter": {
      "description": "A chapter: a marker on the progress bar and an entry in the chapter list.",
      "type": "object",
      "required": [
        "title",
        "startTime"
      ],
      "properties": {
        "title": {
          "description": "Plain-text title, shown in the control bar while the chapter plays, in the chapter list and in print, and published as the chapter signal.",
          "type": "string",
          "examples": [
            "Introduction"
          ]
        },
        "startTime": {
          "description": "Start in seconds from the beginning of the media, decimals allowed (95 is 1:35), not mm:ss.",
          "type": "number",
          "minimum": 0,
          "examples": [
            0,
            95
          ]
        }
      }
    }
  }
}
```

</details>

**Data block `script[type="application/json"][slot="data"][data-video-chapters]`:** Snippets only: chapters that the widget moves into its data block once, then removes the block.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/interactive-video@4/schemas/chapter-seed.schema.json",
  "title": "Interactive video chapter seed",
  "description": "A second block for snippets whose data block holds a media file: it keeps the chapters apart, so that snippet translation can key their titles. When the widget connects, it replaces the chapters of its data block with these and removes this block. A block without a chapterConfig array is ignored and stays; other keys are dropped with the block. Written markup puts the chapters in the data block instead.",
  "type": "object",
  "required": [
    "chapterConfig"
  ],
  "properties": {
    "chapterConfig": {
      "description": "The chapters, as chapterConfig in the data block: sorted by startTime, the first at 0.",
      "type": "array",
      "items": {
        "description": "A chapter.",
        "type": "object",
        "required": [
          "title",
          "startTime"
        ],
        "properties": {
          "title": {
            "description": "Plain-text title of the chapter.",
            "type": "string"
          },
          "startTime": {
            "description": "Start in seconds from the beginning of the media, decimals allowed, not mm:ss.",
            "type": "number",
            "minimum": 0
          }
        }
      }
    }
  }
}
```

</details>

**Signals:**
- `time` (number): The playback position in seconds, updated while the media plays and after a seek; 0 before the media loads.
- `chapter` (string): The title of the chapter at the playback position; an empty string before the first chapter starts, without chapters, or with `hide-chapters`.

**Properties:**
- `videoBase64`: A media file imported in the editor, stored in the data block under `videoBase64`; it takes precedence over `video-url`.
- `videoDetails`: The media's title, author and duration, stored in the data block under `videoDetails`.
- `waveformData`: The waveform of an audio file, which the widget computes and stores in the data block under `waveformData`.
- `chapterConfig`: The chapters, stored in the data block under `chapterConfig`.
- `videoInteractions`: The popups: the `webwriter-video-interaction` children.
- `lastTimeUpdate`: The current time as last reported by the player; its change renders the widget again, which shows the interactions that are due.
- `videoPlayer`: The video player element
- `videoAreaSize`: The size of the area that the player fills.
- `videoBaseSize`: The size of the player that interactions are positioned against.

**Slots:**
- default: The popups: `webwriter-video-interaction` elements, in any order. The editor allows no other children besides the data block.

**CSS parts:**
- `video`: The area that holds the media and the interactions.
- `controls`: The progress bar and the control bar.

**CSS properties:**
- `--ww-theme-accent-1`: Accent color of the sliders, markers and focus outlines.
- `--ww-font-family`: Font of the player and its popups.
- `--ww-text-color`: Text color of the printed version.

**Methods:**
- `importMedia(files)`: Stores the first video or audio file as the media (in `videoBase64`) and clears `video-url`. The drawer action "Import media file".
- `removeMedia()`: Removes the media and keeps the interactions and chapters. The drawer action "Remove media".
- `playPause()`: Player keys, see `static actions`.
- `playVideo()`: Starts playback.
- `pauseVideo()`: Pauses playback.
- `updateContext()`: Writes the widget's state to its data block and renders it again.
- `updateBaublePositions()`: Places the interaction markers on the progress bar again, after a change of times or of the media's duration.
- `clearVideo(removeInteractions)`: Clears the media and resets the player; the interactions and chapters go with it unless asked to stay.

**Other methods:** `toggleFullscreenByKey()`, `toggleMuteByKey()`, `volumeUp()`, `volumeDown()`, `skipForward()`, `skipBackward()`, `skipForwardLong()`, `skipBackwardLong()`, `toggleChapters()`

**Editing config:** `label: Interactive Video` · `draggable: false` · `definingAsContext: true` · `content: (webwriter-video-interaction)*` · `importFormats: .vtt, text/vtt` · `exportFormats: text/vtt`

## `WebwriterVideoInteraction` (`<webwriter-video-interaction>`)

A timed popup, only used as a child of `webwriter-interactive-video`.
It appears over the player from `starttime` to `endtime`, at `posx`/`posy` with `width`/`height`, and holds flow content such as paragraphs, lists, images or another widget.
An empty popup gets an empty paragraph.
In edit mode the grip at the top moves it with a pointer or the arrow keys (1 %, or 5 % with Shift).
Closing a popup dismisses it for its current time window; its timeline marker opens it again.
On paper it is printed as a block with its time span.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `id` | `string` | Required: a whole number as text (`0`, `1`, `2`, …), unique within the player. Give popups ids in time order: the editor labels markers id + 1, and WebVTT cues use `interaction-<id>`. | - |
| `starttime` | `number` | Required: when the popup appears, in seconds from the start of the media (decimals allowed; 90 is 1:30), not mm:ss. | - |
| `endtime` | `number` | Required: when the popup disappears, in seconds, at least 2 s after `starttime`: the player reads the time only a few times a second (Spotify less often), so a shorter window can pass unseen, without popup or pause. The editor gives new popups 5 s. A paused popup stays until playback resumes past this time. | - |
| `noinitialpause` | `boolean` | Keeps the media playing when the popup appears. Without it the popup pauses the media each time playback enters its time window. Use it for captions or notes. | `false` |
| `posx` | `number` | Required: the popup's left edge in percent (0-100) of the player width. With landscape media keep `posx` + `width`/8 at most 100. New popups get 25. | - |
| `posy` | `number` | Required: the popup's top edge in percent (0-100) of the player height. With 16:9 media keep `posy` + `height`/4.5 at most 100. New popups get 25. | - |
| `width` | `number` | Required: the popup's width in px on a player 800 px wide (800 px high for portrait media); it scales with the real player. At least 10. New popups get half the player, 400 with landscape media. | - |
| `height` | `number` | Required: the popup's height in px on the same scale, where a 16:9 player is 450 high. At least 10. New popups get 225. | - |
| `backgroundColor` (`background-color`) | `string \| undefined` | CSS color of the popup box, such as `#fff3cd` or `lightyellow`. White by default. | `undefined` |

**Slots:**
- default: The popup's content: flow content such as paragraphs, lists, images or another widget. It scrolls when it is taller than the popup.

**Events:**
- `positionChanged`: The popup was moved in edit mode; `detail.id` is its `id`.
- `interactionClicked`: The visible popup was clicked; `detail.id` is its `id`. The player selects it.
- `interactionClosed`: The close button was pressed. The player hides the popup until playback leaves its time window.

**CSS parts:**
- `interaction`: The popup box.

**Methods:**
- `deleteInteraction()`: Removes the popup from its player. The drawer action "Delete interaction".

**Editing config:** `label: Video Interaction` · `draggable: false` · `definingForContent: true` · `isolating: true` · `content: (flow)*` · `uninsertable: true`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Mondlandung: <code>&lt;webwriter-interactive-video&gt;</code></summary>

```html
<webwriter-interactive-video id="ww-931a4861-1c39-46e1-abb4-8ae23d30843a" video-type="htmlvideo"><script type="application/json" slot="data">{"videoBase64":"data:video/webm;base64,…","videoDetails":{"title":"","author":"","duration":61},"chapterConfig":[{"title":"Start","startTime":0},{"title":"Stepping down the ladder","startTime":35}]}</script>
<script type="application/json" slot="data" data-video-chapters="">{"chapterConfig":[{"title":"Start","startTime":0},{"title":"Stepping down the ladder","startTime":35}]}</script>
<webwriter-video-interaction id="0" posy="15" posx="21.875" width="450" height="350" starttime="21.955675" endtime="26.955675">
<p><b>Es spricht: <i>Neil Armstrong</i></b></p>
<picture style="width: 200px;"><img src="data:image/jpeg;base64,…"></picture>
</webwriter-video-interaction>
<webwriter-video-interaction id="1" posy="10" posx="20" width="350" height="250" starttime="47" endtime="52">
<p><em><q><span style="font-family: &quot;Courier New&quot;">That's one small step for [a] man, one giant leap for mankind.</span></q></em></p>
</webwriter-video-interaction>
</webwriter-interactive-video>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Mondlandung (`@webwriter/interactive-video/snippets/Mondlandung.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
