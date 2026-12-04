# Export and public delivery

## Encode and deliver
Reuse the project's renderer (an installed [raea](rendering.md#optional-native-renderer-raea) counts
only for Remotion-style 2D compositions; an installed
[hyperframes](rendering.md#optional-browser-renderer-hyperframes) counts for HTML, GSAP and
plain Three.js scenes, with telemetry off). For new code, own storyboard/model, layout, assets, renderer and
encoder separately at the smallest useful scope. Stream frames and bound buffers; use argument
arrays for subprocesses. Detect render/encoder failures and incomplete frames. Preserve the prior
output until a staged export passes validation; avoid overwriting source or evidence files.
For R3F scenes, follow the [manual-frame export contract](react-three-fiber.md#one-clock-for-interaction-and-film);
React reconciliation, asset readiness and compositing must finish before capture.
Render at explicit frame times. A 60fps container with duplicated 30fps poses does not establish
smoother source motion; deliberate cel holds are valid when chosen and documented.
Use a compatible codec/container and color pipeline for the destination. Keep high-quality master
and delivery derivatives distinct. Copy encoded audio when appropriate to avoid unnecessary loss.
For social delivery, export H.264 High in MP4, 4:2:0 8-bit, video (limited) range, with explicit
Rec.709 primaries, transfer and matrix tags; never force full range on a delivery file, since many
players ignore the flag and crush or wash the tones. End the video filter chain with
`setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`, then confirm all four
fields (`color_primaries`, `color_transfer`, `color_space`, `color_range`) with ffprobe: on FFmpeg
9.0.2 the `-color_primaries`/`-color_trc` output flags behind a filter graph failed silently and left
primaries and transfer `unknown`. Platforms re-encode every upload: match the
source resolution and frame rate, don't upscale only to claim "4K", and judge the result in the
platform's own playback at phone size, not the local file.

Decode the complete export, then verify dimensions, duration, FPS, frame count, audio, captions,
orientation, safe areas and representative transitions. Inspect rich textures after compression.
Retain reproduction commands, dependency versions, asset licenses and editable scene/timeline data.

## Phone review and flashing
Phone review means the frame scaled to 390 px wide (one phone width in points). Text cap height
there is at least about 10 px (about 28 px at 1080 wide); check labels, thin outlines and handles
at that size after compression. Keep text and live overlays out of the platform's bottom and side
UI (caption, buttons, account row); check the destination's safe area, not only the frame edge.
Flashing is measured, not judged: between consecutive frames, take the share of pixels whose
luminance changes by more than 10%. More than 25% counts as a flash; allow no more than 3 flashes
in any one second ([WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)).
Report the highest share found.

## Inline playback and public delivery
Check the actual destination renderer: a Markdown image linking to an MP4 is a poster link.
On GitHub, upload an authorized MP4 through the Markdown attachment control, use its returned
stable attachment URL, and preview the resulting player before committing. Verify current file
limits and codecs; use a smaller delivery derivative when needed, preserving the full download.
Do not store expiring signed CDN URLs in source. Verify the public page without relying on the
publisher's session: player controls, media readiness, duration and actual time advancement.
Keep captions, source downloads and a fallback link. Record upload versus commit versus live
verification separately; stop/recover when another user controls the browser. Social launch drafts
remain unsent until authorized. A public repository is not a marketplace approval.
