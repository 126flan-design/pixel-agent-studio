# Reference Module: Remotion Architecture, React/TS Animation & Timeline Composition (`video-editing`)

Tài liệu chuyên sâu cho **Agent 07 (`video-editor`)** bao phủ 3 sub-skill nền tảng kỹ thuật Remotion: **`remotion-video-production`**, **`react-typescript-animation`**, và **`timeline-composition`**.

---

## Sub-skill: `remotion-video-production`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xây dựng composition Remotion sạch, tái sử dụng, tương thích hoàn toàn với phiên bản **`4.0.551`** và cấu trúc repo `.`, giữ nguyên 100% các composition hiện có (`StudioShowcaseDemo`, `StyleDrivenVideo`, `Starter/*`).
- **Kích hoạt**: Ở Phase 4 khi khởi tạo mã nguồn video cho một dự án mới hoặc mở rộng `StyleDrivenVideo.tsx` bằng thành phần có thể tái sử dụng.

### 2. Input / Output & Schema
- **Inputs**: `package.json`, `remotion.config.ts`, `remotion/Root.tsx`, `remotion/templates/videoConfig.ts`, `remotion/templates/styleSchema.ts`, và các artifact thiết kế dự án (`storyboard.json`, `color-palette.json`, `typography.json`).
- **Outputs**: File composition TSX mới trong `remotion/compositions/` (hoặc component trong `remotion/components/`), đăng ký bổ sung `<Composition>` trong `remotion/Root.tsx`.

### 3. Quy trình từng bước
1. **Kiểm tra phiên bản gói trước khi viết code (`package.json`)**:
   - Đã cài chính xác ở **`4.0.551`**: `remotion`, `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/google-fonts`, `@remotion/captions`, `@remotion/media`, `@remotion/zod-types`, `@remotion/shapes`, `@remotion/paths`, `@remotion/noise`.
   - **Cấm import gói chưa cài**: `@remotion/media-utils` **KHÔNG tồn tại** trong `node_modules` (đọc metadata media bằng `npx remotion ffprobe` hoặc dùng `<Video>` / `<Audio>` từ `@remotion/media`).
2. **Thiết kế Props mạnh kiểu với `zod` (`zod 4.6.7`)**:
   - Mọi composition mới nên khai báo `schema` bằng Zod (tương tự `remotion/templates/styleSchema.ts`) để hỗ trợ truyền `--props <json-file>` khi render nhiều biến thể A/B hook mà không cần sửa code.
3. **Tính `durationInFrames` động bằng `calculateMetadata`**:
   - Với composition theo danh sách cảnh hoặc theo voiceover, dùng `calculateMetadata` trong `remotion/Root.tsx` (tương tự `StyleDrivenVideo` tại `remotion/Root.tsx:98-115`) để tự khớp tổng thời lượng thực tế thay vì hardcode sai lệch.
4. **Nguyên tắc đăng ký bổ sung (Additive Registration Only)**:
   - Khi thêm composition mới vào `remotion/Root.tsx`, chỉ **thêm mới** thẻ `<Composition>` (ví dụ `StudioShowcaseDemo`), giữ nguyên ID, props mặc định và đường dẫn của `StudioShowcaseDemo` (300f), `StyleDrivenVideo`, và `<Folder name="Starter">`.
5. **Cổng biên dịch & lint bắt buộc**:
   - Chạy `npm run lint` (`eslint src && tsc`) sau mỗi lần chỉnh sửa TSX. Không bao giờ chạy render khi `tsc` hoặc `eslint` còn lỗi.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `npm run lint` thoát mã `0` (0 lỗi TypeScript `strict: true` & `noUnusedLocals: true`, 0 lỗi `@remotion/eslint-config-flat`).
- [ ] Mọi `<Composition>` mới có `width={1080}`, `height={1920}`, `fps={30}` chuẩn `VIDEO_CONFIG`.
- [ ] Không sửa vỡ bất kỳ composition nền tảng nào trong `remotion/Root.tsx`.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Lỗi tài nguyên ngoài `public/` khi dùng `staticFile()`**: `staticFile("...")` chỉ đọc trong `public/`. Với video thuần motion graphics, ưu tiên SVG/TSX tự chứa; nếu cần media từ dự án, kiểm tra tồn tại trước khi render (`findMissingSceneAssets` trong `remotion/components/AutoTimeline.ts`).
- **Cấm khởi tạo lại project Remotion (`npx create-video`)**: Luôn phát triển trực tiếp trên cấu trúc hiện hữu của `.`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi triển khai `StudioShowcaseDemo` (12 giây, 4 cảnh), `remotion-video-production` tạo thư mục/tệp `remotion/compositions/StudioShowcaseDemo.tsx` tái sử dụng trực tiếp `VIDEO_CONFIG`, `TIKTOK_SAFE_ZONE`, `SAMPLE_BRAND_PALETTE`, `FONTS`, `StudioLighting`, `PixelMascot`, đăng ký thêm 1 `<Composition id="StudioShowcaseDemo" width={1080} height={1920} fps={30} durationInFrames={360} ... />` trong `remotion/Root.tsx`, giữ nguyên `StudioShowcaseDemo` 300f không đổi một byte.

---

## Sub-skill: `react-typescript-animation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Viết toàn bộ chuyển động React/TypeScript theo **mô hình thuần hàm tất định theo khung hình (100% deterministic frame-driven animation)** — đảm bảo render 10 lần trên nhiều worker CPU đều ra từng pixel giống hệt nhau, mượt mà và có mục đích.
- **Kích hoạt**: Bất cứ khi nào viết chuyển động vật thể, chữ, ánh sáng, chuyển cảnh hoặc hiệu ứng hạt trong `src/`.

### 2. Input / Output & Schema
- **Inputs**: `src/animations/springs.ts` (`SPRING_PRESETS`, `getCameraDrift`, `getKineticReveal`, `getSpeedRampProgress`), `useCurrentFrame()`, `useVideoConfig()`, `spring()`, `interpolate()`, `Easing`, `random(seed)` từ `remotion`.
- **Outputs**: Component React/TSX tất định tuân thủ chặt TypeScript `5.9.3` & React `19.3.1`.

### 3. Quy trình từng bước
1. **Quy tắc bất di bất dịch — Mọi chuyển động phải là hàm của `frame`**:
   - Dùng `const frame = useCurrentFrame();` và `const { fps, durationInFrames } = useVideoConfig();`.
   - Mọi phép nội suy `interpolate(frame, [a, b], [v1, v2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing })` phải khóa biên `clamp` để tránh giá trị vọt lố ngoài khung hình.
2. **Sử dụng bộ chuẩn `SPRING_PRESETS` của repo (`src/animations/springs.ts`)**:
   - `cinematic`: `{ damping: 20, stiffness: 120, mass: 0.9 }` — chuyển động mượt có trọng lượng cho thẻ lớn, nhân vật.
   - `snappy`: `{ damping: 14, stiffness: 220, mass: 0.7 }` — bật nhãn, nút, tiêu đề Hook dứt khoát.
   - `gentle`: `{ damping: 24, stiffness: 90, mass: 1.0 }` — nền thở, ánh sáng mềm, chuyển cảm xúc.
   - `tactile`: `{ damping: 16, stiffness: 180, mass: 0.8 }` — đồng xu rơi, phản hồi chạm.
3. **Danh sách API CẤM TUYỆT ĐỐI trong Remotion**:
   - **CẤM `Math.random()`** (nếu cần phân bố hạt/sao, bắt buộc dùng `random("seed-" + index)` tất định từ `remotion`).
   - **CẤM `Date.now()` / `performance.now()`**.
   - **CẤM CSS `@keyframes`, `animation:`, `transition:`** (trình duyệt headless chụp từng frame không đồng bộ với đồng hồ CSS, gây giật/mất hiệu ứng khi render song song!).
   - **CẤM `setTimeout` / `setInterval` / `requestAnimationFrame`**.
4. **Tránh React state thay đổi theo thời gian render**: Tính trực tiếp `style={{ transform, opacity }}` từ `frame` trong thân render thuần túy (pure render), tách các tính toán nặng không đổi theo frame vào `useMemo` hoặc hằng số ngoài component.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 0 lần xuất hiện `Math.random()`, `Date.now()`, CSS `transition:` hoặc `@keyframes` trong toàn bộ file TSX mới.
- [ ] Mọi `interpolate()` đều khai báo `extrapolateLeft: "clamp"` và `extrapolateRight: "clamp"`.
- [ ] Render cùng một frame ở 2 lần chạy khác nhau cho ra hình ảnh giống hệt nhau 100%.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Hiệu ứng lò xo bị rung mãi chưa dừng khi cắt cảnh**: Tăng `damping` lên `18–24` hoặc dùng `durationInFrames` cố định trong `spring({ frame, fps, durationInFrames: 18 })` để vật thể ổn định hoàn toàn trước khi chuyển cảnh.
- **Lỗi ESLint `@remotion/deterministic-randomness`**: Thay ngay `Math.random()` bằng `random("ten-hieu-ung-" + i)`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Hiệu ứng 6 đồng xu vàng rơi vào Sample Campaign: thay vì dùng `Math.random()` sinh tọa độ X và độ trễ, dùng `const xOffset = (random("coin-x-" + i) - 0.5) * 260;` và `const progress = spring({ frame: frame - i * 5, fps, config: SPRING_PRESETS.tactile });` — đảm bảo mọi lần render preview hay final đều có quỹ đạo đồng xu đẹp và đồng nhất tuyệt đối.

---

## Sub-skill: `timeline-composition`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xây dựng chính xác trục thời gian khung hình (`timeline.json`) và bảng quyết định cắt dựng (`edit-decision-list.json`) ở chuẩn `30 FPS`, đồng bộ chặt chẽ giữa cảnh hình, chuyển cảnh `TransitionSeries`, lời thoại và phụ đề.
- **Kích hoạt**: Ở bước 1–2 của quy trình dựng 7 bước (Phase 4–5), trước khi render `rough-cut.mp4` và mỗi khi thay đổi độ dài cảnh hoặc cắt lại theo voiceover.

### 2. Input / Output & Schema
- **Inputs**: `storyboard/storyboard.json`, `storyboard/timeline-plan.json`, `scripts/script-timeline.json`, `analysis/selected-clips.json`, `timeline/audio-timeline.json`, `timeline/captions.json`, `remotion/components/AutoTimeline.ts`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/timeline/edit-decision-list.json`
  - `projects/<project-id>/timeline/timeline.json`
- **Schema chuẩn `timeline.json`**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "fps": 30,
    "width": 1080,
    "height": 1920,
    "transition_overlap_formula": "sum(scene_frames) - sum(transition_overlaps)",
    "total_frames": 360,
    "total_duration_sec": 12.0,
    "scenes": [
      { "scene_id": "S1_HOOK", "start_frame": 0, "duration_frames": 100, "transition_out": { "type": "slide", "duration_frames": 14 } },
      { "scene_id": "S2_STORY", "start_frame": 86, "duration_frames": 105, "transition_out": { "type": "fade", "duration_frames": 14 } },
      { "scene_id": "S3_ACTION", "start_frame": 177, "duration_frames": 105, "transition_out": { "type": "slide", "duration_frames": 14 } },
      { "scene_id": "S4_CTA", "start_frame": 268, "duration_frames": 92, "transition_out": null }
    ]
  }
  ```

### 3. Quy trình từng bước
1. **Áp dụng đúng công thức `TransitionSeries` (tránh lệch tổng thời lượng!)**:
   - Trong `@remotion/transitions`, mỗi `<TransitionSeries.Transition durationInFrames={T} />` **làm chồng lấn** `T` frames giữa hai cảnh liền kề.
   - Tổng khung hình chính xác là: `totalFrames = sum(sceneDurations) - sum(transitionDurations)` (ví dụ `StudioShowcaseDemo` trong `remotion/Root.tsx:78-84`: `110 + 120 + 100 - 14 - 16 = 300 frames = 10.0s`).
   - Luôn xác minh `totalFrames` trong `timeline.json` khớp 100% với `durationInFrames` trong `remotion/Root.tsx`.
2. **Đồng bộ theo giọng đọc bằng `remotion/components/AutoTimeline.ts` (khi có voiceover)**:
   - Dùng `calculateVoiceoverDurationInFrames(durationSec, 30, tailSec = 0.4)` và `buildVoiceSyncedTimeline(scenes, cues, fps)` để kéo dài/rút gọn từng cảnh khớp chính xác nhịp kết thúc câu thoại + `0.3–0.5s` thở cuối video.
3. **Lập `edit-decision-list.json` (EDL) minh bạch**:
   - Ghi rõ cho mỗi cắt dựng: `clip_id`, `asset_id` (từ `selected-clips.json` hoặc `"MOTION_GRAPHIC"`), `source_in_sec`, `source_out_sec`, `timeline_start_frame`, `timeline_end_frame`, `audio_track_refs`, và `caption_cue_ids`.
4. **Kiểm tra khoảng hở đen & chồng lấn lỗi (Gap/Overflow Audit)**:
   - Xác nhận không có khung hình trống giữa hai cảnh (từ frame `0` đến `totalFrames - 1` luôn có lớp nền/hình ảnh hợp lệ), và không có clip video nguồn bị thiếu độ dài so với `duration_frames` của cảnh (gây đứng hình/freeze ở cuối cảnh).

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `total_frames === sum(scene_frames) - sum(transition_overlaps)` khớp tuyệt đối với `remotion/Root.tsx`.
- [ ] Thời lượng video nằm chính xác trong khoảng mục tiêu của brief (ví dụ `10–15s` → `300–450 frames`).
- [ ] Không có clip nguồn nào ngắn hơn độ dài cảnh yêu cầu (0 rủi ro đứng hình cuối cảnh).

### 5. Xử lý lỗi & Rào chắn an toàn
- **Cảnh ngắn hơn 2× độ dài chuyển cảnh (`duration_frames < 2 * transitionFrames`)**: Remotion `TransitionSeries` sẽ lỗi hoặc giật hình khi 2 chuyển cảnh gối lên nhau. Bảo đảm mỗi cảnh tối thiểu `>= 45 frames` (`1.5s`) khi dùng chuyển cảnh `12–16 frames`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Với demo 12 giây `StudioShowcaseDemo` gồm 4 cảnh (`100f`, `105f`, `105f`, `92f`) và 3 chuyển cảnh (`14f` mỗi chuyển cảnh): `100 + 105 + 105 + 92 - (14 * 3) = 402 - 42 = 360 frames = 12.00s` chuẩn xác từng khung hình.
