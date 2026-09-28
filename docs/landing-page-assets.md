# Landing-page product media

Save the final assets in `public/product-demo/` with these exact names:

- `01-source-list.webp` — the real paper vocabulary list before it is uploaded.
- `02-create-screen.webp` — Sproutlix with that list entered and the game settings visible.
- `03-gameplay.webp` — the finished game being played, ideally on a phone or tablet.
- `sproutlix-demo.mp4` — optional 8–15 second silent screen recording: upload/list → generated game → one correct answer.
- `sproutlix-demo-poster.webp` — poster frame for the video.

## Capture guidelines

- Use one consistent example list across every image so the sequence tells one true story.
- Use invented child details only. Crop or blur names, email addresses, browser bookmarks, notifications, and device identifiers.
- Capture screenshots at 1440 × 900 or larger. Keep the important UI away from the outer 10% so responsive crops remain useful.
- Export stills as WebP at roughly 80–85% quality. Aim for less than 300 KB per image where practical.
- Record the video at 1080p, 30 fps, MP4/H.264, with no audio. Keep it short and avoid cursor wandering or pauses.
- Show real generated content and a successful interaction; do not add UI in an image editor.

Once these files are present, replace the illustrated preview cards in `src/app/page.tsx` with the three-step photo-to-game sequence. Keep the live sample-game section: screenshots explain the transformation, while the sample proves the product works.
