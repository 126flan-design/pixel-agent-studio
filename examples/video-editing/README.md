# Example: Style-Driven Remotion Editing

Pass `style-driven-props.json` into `StyleDrivenVideo` to render a vertical `9:16` MP4 with smooth transitions and bilingual 2-line captions:

```bash
npx remotion render StyleDrivenVideo out/style-example.mp4 --props=examples/video-editing/style-driven-props.json --codec=h264 --pixel-format=yuv420p
```
