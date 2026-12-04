# Montage, kinetic type and layered compositing

Read for rapid mixed-media edits, shape matches, portals, presenter-integrated type or editorial
collage. Use the existing [timed specification](reference-to-spec.md) and [sound workflow](sound-design.md).
This is production guidance, not a claim that bundled diagram primitives implement these effects.

## Choose the owner by the output

An authored montage or animated collage belongs in the video workflow, with separately produced
clips treated as assets. A cinematic appearance alone does not require a whole Blender scene.
Editing supplied presenter footage, speech captions and social packaging can use the separately
available Social Media Curator; hand off bespoke motion shots with asset IDs, source/output ranges,
alpha conventions, typography and audio anchors. Actual rigged subjects, changing perspective or
DCC-rendered films can use the separately available 3D Animator. Do not add 3D for a crop or flat
collage translation. Missing companions do not authorize installation.

## Resolve the edit before polishing assets

Inspect dense edits more frequently than their shortest meaningful insert and inspect important
transitions before/during/after. Large frame differences may be flashes, inversions or movement.
Keep inspected reference cuts distinct from semantic beat groups and proposed output cuts; use
decoded timestamps. Do not infer a beat grid without hearing audio. Preserve a calmer treatment
when required by the brief or audience rather than universalizing a rapid reference's pacing.

Prove scale changes, composition anchors and the payoff in a placeholder edit. Record each asset's
entry/action/exit state. Align shape matches by screen-space center, radius, silhouette and movement
direction. Similar colors alone do not make a convincing match.

## Specify motion and layers

Extend the shot with asset/layer IDs, masks, z-order, alpha/premultiplication convention, transforms,
subject motion, camera motion, effect envelopes and overlap. Layers use the same master timeline.
Check actual renderer support before committing; a new instruction does not supply a new engine.

| Mechanism | Production decision | Review target |
| --- | --- | --- |
| Iris/object portal | Track the opening, reveal the next scene inside its matte, then push until it fills the frame | Edges and continuity across the handoff |
| Forward travel | Separate near/far particles and occluders; use changing perspective or a suitable motion clip | Depth survives motion; a wallpaper zoom is not equivalent |
| Growth/reaching gesture | Use actual source motion, temporal mattes, animation or a rig when the pose changes | First/action/end poses; global zoom cannot supply articulation |
| Light climax | Separate core, rays, spill and exposure; attach light to its visible cause | Subject readable before climax; correct growth and decay |
| Type behind a moving person | Original footage, temporal matte, rear type, foreground subject and intentional front-type exceptions | Hair/finger edges, placement and readable phrase holds |
| Paper collage | Cutouts, texture, edges, shadows and independent pieces governed by one anchor frame | Consistent edge/shadow scale, motivated motion and exact copy |

Distinguish speech subtitles from authored display type. Preserve exact copy and anchors in a
controlled overlay; reveal by meaning, select emphasis deliberately and allow a readable hold.
A font or tracking option does not establish a helper's temporal segmentation capability.

## Collage ↔ lyric-UI cadence

Alternate full-bleed collage and a fake lyric-share UI on a fixed ~1.3 s cadence. Keep each panel's
matte, type and shadow scale consistent across the swap. Hard-cut timing follows `video-editor`
(signature-moves #58). *Evidence:* observed in one example. **Shown.**

## OS-UI lyric vocabulary

Map each lyric metaphor to one recognizable OS screen (location / time / camera / messages); cut
≥80% on-beat. Beyond collage↔lyric-UI: the screens are the vocabulary, not collage swaps. Beat-lock
ownership: `video-editor` rhythm. Hold messaging/play screens ~2× type boards:
`video-editor` structure. *Evidence:* one measured example, 90% on-beat (p=0.0005). **Shown.**

## Environmental letterforms

End a type reel by dropping the same letterforms onto real street objects or signs so type leaves
the canvas. Prefer this montage subsection until more examples repeat it (no new plugin). *Evidence:*
observed in one example. **Shown.**

## Persistent title; stack rig + final

Carry one persistent title over a thrash montage, or composite controller/rig over the final look
for the whole clip with zero cuts (simultaneous stack — not hard-cutting stage passes; see
`3d-animator` social-reveal). *Evidence:* observed in two examples. **Shown.**

## Backdrop projection

Composite referenced media (images, logos, a live screen) into the backdrop of a dark, lit set, so
it reads as projected behind the subjects. Matte the subjects and keep them in front; match the
backdrop's light falloff (brightest where the set light hits, fading to the edges), its grade and
its softness, so the media sits in the set instead of on top of it. Packaging and on-screen text for
the social cut stay with the Social Media Curator ("Backdrop projection" row in its edit styles).
Use only media the user may show. *Evidence:* observed in one series; no reach data. **Shown.**

## Mixed-media collage editor

Torn mattes, stamp type and intra-shot collage animation: detectors that only score full-frame cuts
miss the motion inside a held collage plate. Author independent cutout motion on one anchor frame
([paper collage](#specify-motion-and-layers) row); verify at normal speed, not only on cut lists.
Nearest ownership stays here; timeline cutting stays with `video-editor`. *Evidence:* in one
measured example the full-frame detector found 3 hard cuts where a dense-event rule found 32. **Shown.**

## Living album cover

Bring a finished cover to life without changing its design:
- **Cut and rig.** Separate the cover into layers (figures, props, sky, type) and fill what each
  cut-out leaves behind. Give each moving piece a pin or puppet rig at its joints.
- **Idle loops lasting whole bars.** Each layer gets one small motion (sway, blink, drift, flicker)
  that loops in a whole number of bars: `loop seconds = 4 × 60 / BPM × bars` in 4/4. At 118 BPM,
  4 bars = 8.14 s and 8 bars = 16.27 s. Offset the layers' phases so they don't all move together.
- **Stage it on a sleeve.** Film a real or printed sleeve in a room: push in, the cover comes alive
  on the hook, then pull back out.
- **End on the still.** The last frame matches the still cover exactly, so the clip loops or hands
  off to the static artwork without a pop.
- **Companion post.** Plan a "how it was animated" breakdown of the same cover: cut-out, rig, loops.

Verify: every layer is back at its start pose on the loop frame; the end frame differs from the still
cover only by the sleeve staging; the hook entry lands on a downbeat. *Evidence:* observed
in one example (about 40 cut-out figures, pin rigs, idle loops, then the cover on a vinyl sleeve).
For the companion post: of four covers posted both plain and as a breakdown, three favoured the
breakdown and one went the other way; one source's pairs, a lead to test, not a rule. **Shown.**

## Prove the difficult passage

Make a short motion study of the hardest transition before producing every asset. Compare actual
source/output times, silhouette, scale, pose, occlusion, glow area and entry/exit states; then
review normal-speed motion and encoded sound. A matching still or valid encode does not prove
articulation, moving mattes or synchronization. Keep technical, creative and listening checks
separate. Private reference media, creator identities, exact durations and recipes stay in projects.

## Real human motion and frame-accurate handoff

Choose the source medium for the requested result. Photorealistic hand motion needs suitable
filmed/generated footage or a reviewed anatomical rig with skin, joints, nails and lighting.
A photograph with a global transform, a puppet warp or a capsule outline is a different treatment.
Inspect fingers, thumb placement, joint bends and contact at first/action/end poses and between
them; reject changing finger counts, fused contours and slipping light attachment. Keep any flare
separate until the anatomy reads, or review it both with and without the flare.

A moving presenter requires actual changing poses and a matte that changes with them. An original
synthetic presenter is valid when appropriate to the brief; preserve its identity and keep exact
words in controlled typography. Do not infer speech or lip sync from a silent performance. For a
controlled green-screen source, key every decoded frame and inspect hair, fingers, green spill,
face color and type occlusion over both light and dark backgrounds. Keying is not arbitrary-background
person segmentation. Green spill may survive on fully opaque hair pixels, so an alpha-edge-only
despill can leave a colored rim; review and correct contaminated foreground color as well. Keep
source cadence distinct from export cadence: ordinary resampling can repeat/drop frames and is
not optical-flow interpolation. Footage with green clothing, mixed backgrounds or unstable lighting needs
another reviewed matte method. The separately available Social Media Curator's
`references/presenter-and-collage.md` documents its local frame-preparation helper when installed.

Bind source ranges, frame rate and alpha convention to the master timeline. For a browser/canvas
renderer, await the chosen frame's decode at each explicit seek before drawing, including random
and backward seeks; a playback clock or an asynchronously replaced image can encode stale frames.
Update silhouette mattes from that same frame. Fail on missing/incomplete source frames instead of
falling back to a still cutout. Bound the frame cache rather than preloading an entire high-resolution
sequence. Preserve the requested film duration and soundtrack; a short inserted shot does not require
stretching or looping the whole film. Record any intentional still holds as editorial choices.

Verify temporal asset preparation, source quality, actual compositing, encoded playback and user
acceptance separately. A synthetic green-screen shape test can prove mechanics but cannot validate
human anatomy, hair edges, identity or performance. Prepared prompts and a cost quote do not prove
that a motion source exists; obtain any required spending/upload approval before that step.


## Commercial and speech-led motion handoff

For bespoke motion shots in a product spot or speech-led montage, retain the existing timed spec.
Add the shot's job (problem, reveal, demonstrated benefit or payoff), exact display copy, source
ranges, panel/crop anchors, matte owner and sound onset. Keep product claims bound to evidence;
a visual treatment does not prove a feature. Separate authored display type from speech subtitles.
Match cuts need corresponding screen-space shape/size/direction. Blur needs an anchor, peak and
sharp recovery; a flash or whoosh is not a substitute for a motivated cut. Review the difficult
transition before committing the whole sequence, with a lower-stimulation variant when appropriate.

The separately available Social Media Curator owns footage selection, commercial treatment,
speech-led editing and packaging; its commercial-and-montage and delivery references provide
those handoffs when installed. Return asset IDs, source/output times, cadence, alpha convention,
exact copy and audio anchors for the final edit. Do not claim a new bundled recipe or NLE/model
integration merely because a reference describes it. Use the existing supported rendering path.
Verify the final encoded file against an explicit delivery contract and inspect picture/sound;
a fixed bitrate or Full-range switch is not a universal quality upgrade. Keep private creator
identities, media and exact reference recipes with the project.
