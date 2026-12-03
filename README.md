# Rudri Little Universe

Independent, mobile-first gift experience. Its artwork is copied from `C:\Users\Parth\Downloads\Rudri-Little-Universe\images` into this project’s own `assets` folder. The original image files and their directory structure are preserved. The `rudri-birthday-site-v3` project was not used or changed.

## Included artwork

- `assets/bedroom/bedroom_background.png.webp`
- All 29 approved files under `assets/character/`, including the five composed equip sprites, clothing layers, expressions and reference sheet.
- `assets/gift/gift.png`
- `assets/photobooth/rudri-photobooth.png`

Each of the 32 copied files was checked against its source with SHA-256; all matched.

## Experience

Tap the heart in the bedroom, let the postcard rise, open and close it, then drag the cherry-blossom hoodie onto Rudri or use **Tap to wear**. A successful drop removes the hoodie item and replaces the original full-body sprite with full-body sprites already wearing the hoodie. After the available reaction frames, the room fades to black and the approved photo strip appears.

The image directory contains these full-body equip frames:

- `equip_1_idle.png`
- `equip_2_hoodie_approaches.png` — intentionally not used as the worn state because it is translucent and shows the original outfit through the hoodie.
- `equip_3_wearing.png`
- `equip_4_settled.png`
- `equip_5_happy.png`

The reaction sequence now uses the three supplied full-body poses in order: look down, inspect sleeves, pull sleeves over hands, then transition to the settled smile and existing happy self-hug frames. Each pose replaces the same image element with a short opacity fade; sprites never stack. The three new poses omit the glasses visible in the existing equip sprites, so her glasses are not consistent during those beats.

## Still needed

The supplied four folders do not include the approved postcard wording/signature or the selected song. The postcard opens and clearly reports when its approved copy is missing; add it as `assets/gift/postcard.json`. The player will pick up `assets/selected-song.mp3` when that track is supplied.

## Run locally

From this folder, run `python -m http.server 8000`, then open `http://localhost:8000`. A local server is needed for the postcard JSON fetch. Test on a portrait mobile viewport for the intended layout.
