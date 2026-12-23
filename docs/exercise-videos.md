# Exercise videos

Short silent clips that show each movement on the exercise screen. Until a clip is ready, the app shows a "Video coming soon" placeholder in its place.

## Filming

- Film the PT, or someone the PT is watching, doing the movement exactly as the steps in the app describe it.
- Phone on a tripod, held sideways (16:9). Don't move or zoom the camera.
- Whole body in the frame, plain background, fitted clothes, good light.
- Get written consent for filming, AI editing and use in the app.
- 1 or 2 slow repetitions, 5 to 10 seconds, starting and ending in the same position so the loop is smooth. Keep the original.

## Clips needed

| File                    | Movement                    | Used in                                      | View  |
| ----------------------- | --------------------------- | -------------------------------------------- | ----- |
| `chair-stand-v1`        | Chair stand (**pilot**)     | Chair stands; Building back and hip strength | Side  |
| `arm-leg-reach-v1`      | Arm and leg reach (**pilot**) | Building back and hip strength             | Side  |
| `chin-nod-v1`           | Chin nod (**pilot**)        | Chin nods                                    | Side, close |
| `standing-back-bend-v1` | Standing back bend          | Standing back bends                          | Side  |
| `knees-to-chest-v1`     | Knees to chest              | Knees to chest                               | Side  |
| `pelvic-tilt-v1`        | Flatten back into the floor | Gentle back movement                         | Side  |
| `knee-rolls-v1`         | Knees side to side          | Gentle back movement                         | Front |
| `bridge-v1`             | Bridge                      | Building back and hip strength; Hip and glute strength | Side |
| `hip-hinge-v1`          | Hip hinge                   | Bending and lifting with confidence          | Side  |
| `neck-turn-v1`          | Head turn                   | Gentle neck turns                            | Front, close |
| `neck-tilt-v1`          | Ear toward shoulder         | Gentle neck turns                            | Front, close |
| `shoulder-squeeze-v1`   | Shoulder blade squeeze      | Shoulder blade squeezes                      | Back  |
| `band-row-v1`           | Band row                    | Building neck and shoulder strength          | Side  |
| `wall-push-up-v1`       | Wall push-up                | Building neck and shoulder strength          | Side  |
| `neck-press-v1`         | Press into your hand        | Building neck and shoulder strength          | Side, close |
| `heel-slide-v1`         | Heel slide                  | Heel slides                                  | Side  |
| `thigh-squeeze-v1`      | Thigh squeeze               | Thigh squeezes and leg raises                | Side, close |
| `leg-raise-v1`          | Straight leg raise          | Thigh squeezes and leg raises                | Side  |
| `side-leg-raise-v1`     | Side leg raise              | Hip and glute strength                       | Front |
| `step-up-v1`            | Low step-up                 | Low step-ups                                 | Side  |

The views are suggestions; the PT decides. Walking and cardio need no clip.

## Approval

The PT compares each finished clip with the original and with the written steps:

- [ ] Same movement, range and speed as the original
- [ ] Knees, hips, back and neck bend where they should, and only as far as they should
- [ ] Arms, legs, hands and feet keep their size and number, and nothing passes through the body
- [ ] The correct arm and leg move, and any switch of sides is shown
- [ ] Feet, hands and furniture don't slide
- [ ] The loop has no jump that looks like a sudden movement
- [ ] It matches the steps in the app

If one item fails, reject the clip and make a new one, or use the original. Record the approver's name and the date outside the repo.

## Adding an approved clip

1. Export H.264 MP4, 1280×720, no sound, "fast start" on, ideally under 2 MB.
2. Save it as `apps/server/public/exercises/<file>.mp4`. **Files there are public** to anyone with the link, so add approved clips only.
3. Add its `file` to the movement in the module's `videos` in `packages/assessment/src/content`:

   ```text
   videos: [{ title: "Chair stand", file: "chair-stand-v1" }],
   ```

4. Run `pnpm check` and `pnpm test`, then watch it on a phone.

A new take gets a new version (`chair-stand-v2`), because phones keep clips they've already downloaded.

If the clips outgrow the repo, move them to file storage: the app also accepts full URLs, so only the URL built in `packages/api/src/routers/assessment.ts` changes.
