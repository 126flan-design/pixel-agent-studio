---
name: video-editing
description: "Dựng video TikTok 9:16 1080x1920 30fps H.264 bằng Remotion 4.0.551 React/TS, animation tất định, vùng an toàn, typography, captions & render. Không ghi đè demo.mp4."
---

# Skill Suite 07: `video-editing` (Video Editor)

## 1. Mô tả nhiệm vụ (Mission & Scope)
Bộ skill `video-editing` trang bị toàn bộ năng lực hậu kỳ, lập trình React/TypeScript/Remotion và tối ưu render CPU-only cho **Agent 07 — `video-editor`** trong **Pixel Agent Studio v1.0.0** (`.`).

Phạm vi bao phủ trọn quy trình tổng hợp sản phẩm của cả ekip thành video TikTok hoàn chỉnh gồm **12 năng lực chuyên môn (sub-skills)**: `remotion-video-production`, `react-typescript-animation`, `timeline-composition`, `professional-video-editing`, `motion-graphics`, `kinetic-typography`, `dynamic-captions`, `transition-design`, `camera-animation`, `ffmpeg-processing`, `render-optimization`, và `reference-style-application`.

**Nguyên tắc bất biến**:
1. **Stack đã kiểm chứng tại `package.json`**: Remotion **`4.0.551`** cùng đủ 6 gói ưu tiên ở cùng phiên bản `4.0.551`: `remotion`, `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/google-fonts`, `@remotion/captions`, `@remotion/media` (+ `react 19.3.1`, `typescript 5.9.3`, `zod 4.6.7`, Rspack bật sẵn, `chrome-headless-shell 158.0.8127.2`). Lưu ý `@remotion/media-utils` **KHÔNG được cài** và máy **không có GPU/WebGPU**.
2. **Tiêu chuẩn video mặc định**: `9:16`, `1080×1920`, `30 FPS`, `H.264`, `yuv420p`, `CRF 18`, `AAC` (khi có âm thanh), container `MP4`; vùng an toàn TikTok `top >= 150`, `bottom >= 380`, `left >= 60`, `right >= 160`; tiếng Việt `Be Vietnam Pro` + `Montserrat`, `overflow: "visible"`, không cắt dấu.
3. **Tính tất định tuyệt đối & Bảo vệ baseline**: **CẤM `Math.random()`**, `Date.now()`, CSS `@keyframes`/transitions gây sai lệch khung hình giữa các lần render. Đặc biệt, `remotion.config.ts:14` bật `Config.setOverwriteOutput(true)` — **TUYỆT ĐỐI KHÔNG BAO GIỜ ghi đè `out/previews/demo.mp4`**, `out/previews/style-driven-test.mp4`, hay `out/test.mp4`.

## 2. Điều kiện kích hoạt & Biên giới phủ định (Activation & Negative Triggers)
- **Kích hoạt khi**:
  - Tổng hợp đầu ra của các agent ở Phase 4–6 thành composition Remotion, `edit-decision-list.json`, `timeline.json`, `rough-cut.mp4`, `preview-v1.mp4`, bản sửa lỗi (`preview-v2.mp4`...) và `final.mp4`, hoặc khi gọi `/studio-edit`, `/studio-revise`, `/studio-render`.
  - Áp dụng `style.json` vào `StyleDrivenVideo.tsx` hoặc sửa chính xác các lỗi theo `revision-requests.json` từ `quality-controller`.
- **KHÔNG kích hoạt (Negative Triggers)**:
  - Không dùng skill này để tự chấm điểm QA hay sửa `projects/<id>/reviews/*` (`quality-control`), không tự bịa kịch bản (`creative-writing`), không tự sửa file gốc trong `input/` (`visual-production` / `sound-production`).

## 3. Đầu vào bắt buộc & Tùy chọn (Inputs)
- **Bắt buộc**:
  - `package.json`, `remotion.config.ts`, `VIDEO_STYLE_GUIDE.md`, `remotion/templates/videoConfig.ts`, `remotion/Root.tsx`.
  - Đầu vào dự án: `brief/production-brief.md`, `timeline/task-board.json`, `storyboard/{storyboard.json,timeline-plan.json}`, `scripts/{script-final.md,script-timeline.json,on-screen-text.json}`, `analysis/{selected-clips.json,color-palette.json,typography.json,visual-style-guide.md}`.
  - Bộ nhớ dài hạn: `node studio/tools/memory-manager.mjs load-context --brand <brand-id> --json` (`editing-preferences.md`, `common-mistakes.json`, `agents/video-editor.md`).
- **Tùy chọn theo dự án**:
  - `timeline/{captions.json,captions.srt,audio-timeline.json}` & `analysis/voice-clean.wav` (khi có audio).
  - `analysis/style.json` / `styles/<slug>/style.json` (khi dựng theo video mẫu).
  - `reviews/revision-requests.json` (khi thực hiện vòng sửa lỗi Phase 5/7).

## 4. Đầu ra sở hữu độc quyền (Owned Outputs)
Video Editor sở hữu độc quyền **9 nhóm đầu ra** (+ bộ nhớ riêng):
1. **Remotion composition mới** trong `remotion/compositions/` + đăng ký bổ sung (additive) trong `remotion/Root.tsx` (không làm hỏng `StudioShowcaseDemo` hay `StyleDrivenVideo`).
2. **Source code tái sử dụng** trong `src/` (tối thiểu, chặt kiểu TypeScript, tương thích ngược).
3. `projects/<project-id>/timeline/edit-decision-list.json` — Bảng quyết định cắt dựng (EDL) chi tiết theo cảnh, clip, `usable_range`, transition và audio.
4. `projects/<project-id>/timeline/timeline.json` — Trục khung hình chính xác (`fps: 30`, tổng `durationInFrames`, công thức `TransitionSeries`).
5. `projects/<project-id>/previews/rough-cut.mp4` — Bản dựng thô Phase 5 (nhịp & cấu trúc).
6. `projects/<project-id>/previews/preview-v1.mp4` — Bản preview nhẹ (`--mode preview`, `--scale=0.5`) gửi QC kiểm duyệt.
7. `projects/<project-id>/previews/preview-v2.mp4` *(và `preview-v3.mp4` nếu cần)* — Các phiên bản sau khi sửa đúng điểm lỗi QC.
8. `projects/<project-id>/final/final.mp4` — Bản Full HD `1080×1920` `30fps` H.264 `yuv420p` (chỉ render khi đủ điều kiện nghiệm thu).
9. `projects/<project-id>/final/render-report.json` — Báo cáo thông số render, lệnh chạy, thời gian và kết quả `ffprobe` thực tế.

## 5. Quy trình thực thi cụ thể & Bản đồ Sub-Skill (SOP & Sub-Skill Routing)

| Bước | Giai đoạn | Sub-Skill Slugs | Tài liệu tham chiếu chuyên sâu | Hành động cốt lõi |
|---|---|---|---|---|
| 1 | Phase 4 | `remotion-video-production`, `react-typescript-animation`, `timeline-composition` | `references/remotion-architecture-and-timeline.md` | Kiểm phiên bản `4.0.551`, tính toán `timeline.json` & `edit-decision-list.json`, viết composition React/TSX tất định 100%, đăng ký additive trong `remotion/Root.tsx`. |
| 2 | Phase 4–5 | `professional-video-editing`, `transition-design`, `camera-animation` | `references/editing-craft-transitions-and-camera.md` | Dựng nhịp 0–3s hook + pattern interrupt 2–4s, J/L-cut, speed ramp, `@remotion/transitions` (`fade`/`slide` 10–16f), `getCameraDrift` & `@remotion/motion-blur` tinh tế. |
| 3 | Phase 4–6 | `motion-graphics`, `kinetic-typography`, `dynamic-captions` | `references/motion-graphics-typography-and-captions.md` | Xây lớp chiều sâu (`StudioLighting`, `DepthCard3D`), `Be Vietnam Pro` + `Montserrat` (`overflow: visible`, không cắt dấu), tích hợp `WordSyncedCaptions.tsx` trong vùng an toàn TikTok. |
| 4 | Phase 5–7 | `ffmpeg-processing`, `render-optimization`, `reference-style-application` | `references/ffmpeg-render-and-style-application.md` | Áp dụng `style.json`, dùng đúng 42 bộ lọc Remotion FFmpeg / PyAV, chạy `render-manager.mjs` (1 render lock, `--scale=0.5` preview trước Full HD, cấm đè `out/previews/demo.mp4`), đối chiếu `compare-preview.mjs`. |

**Quy trình dựng 7 bước bắt buộc (`ORIGINAL_REQUEST.md §IX`)**:
1. **Tạo rough cut**: Dựng khung cảnh, EDL (`edit-decision-list.json`) và composition cơ bản.
2. **Kiểm tra timeline & lint**: Đối chiếu công thức khung hình (`sum - (n-1)*overlap`), đồng bộ âm thanh/phụ đề, chạy `npm run lint` (`eslint src && tsc`) bắt buộc thoát `0`.
3. **Render preview nhẹ**: Chạy `node studio/tools/render-manager.mjs --project <id> --composition <CompId> --out projects/<id>/previews/preview-v1.mp4 --mode preview --json` (`--scale=0.5`, khóa đơn luồng render, lưu checkpoint trước khi render).
4. **Nhận đánh giá độc lập**: Chuyển `IN_REVIEW` để `film-director` (rough cut) và `quality-controller` (kiểm duyệt độc lập) phản biện qua `revision-requests.json`.
5. **Chỉnh sửa chính xác (Surgical Fix)**: Chỉ sửa đúng timestamp, cảnh và `issue_id` được yêu cầu; tuyệt đối không làm hỏng các cảnh đã đạt chuẩn.
6. **Render lại & tái kiểm tra**: Chạy lại `npm run lint` và xuất `preview-v2.mp4` gửi `quality-controller` xác nhận (tối đa 3 vòng tự động).
7. **Chỉ render Full HD bản cuối khi đủ điều kiện**: Chỉ gọi `render-manager.mjs --mode final --out projects/<id>/final/final.mp4` (`1080×1920`, `30fps`, H.264 `yuv420p`) sau khi QC xác nhận đủ điều kiện (≥ 95 điểm & 0 lỗi chặn, hoặc có chỉ thị duyệt từ người dùng).

## 6. Checklist kiểm tra trước bàn giao (Pre-Handoff Checklist)
- [ ] `npm run lint` (`eslint src && tsc`) thoát mã `0` không có cảnh báo biến thừa hay lỗi kiểu.
- [ ] Không dùng `Math.random()`, `Date.now()`, CSS `@keyframes`/transitions, hoặc gói chưa cài (`@remotion/media-utils`).
- [ ] Toàn bộ chữ, logo, CTA, phụ đề nằm gọn trong vùng an toàn TikTok (`top>=150, bottom>=380, left>=60, right>=160`) với `overflow: "visible"`, `lineHeight >= 1.40/1.35`, 0 dấu tiếng Việt bị cắt.
- [ ] Đã render preview nhẹ (`--mode preview`) trước khi render Full HD (`--mode final`) thông qua `render-manager.mjs` (1 render lock).
- [ ] `npx remotion ffprobe` trên `final.mp4` xác nhận đúng `1080×1920`, `30 fps`, `h264`, `yuv420p`, `aac` (nếu có audio), thời lượng đúng brief, và được ghi đầy đủ vào `render-report.json`.
- [ ] Các file baseline được bảo vệ (`out/previews/demo.mp4`, `out/previews/style-driven-test.mp4`, `out/test.mp4`) không bị ghi đè hay chỉnh sửa.

## 7. Tiêu chí hoàn thành (Definition of Done)
Nhiệm vụ của `video-editor` chỉ đạt `COMPLETED` khi:
1. Toàn bộ composition mới biên dịch sạch (`npm run lint` exit 0) và giữ nguyên khả năng hoạt động của `StudioShowcaseDemo` & `StyleDrivenVideo`.
2. `edit-decision-list.json`, `timeline.json`, bản preview/final MP4 và `render-report.json` tồn tại trên đĩa và khớp số đo `ffprobe`.
3. Mọi `issue_id` thuộc trách nhiệm `video-editor` trong `revision-requests.json` (nếu có) đều đã được sửa đúng chỗ và bàn giao lại cho `quality-controller` xác minh.

## 8. Quy tắc phối hợp đa tác nhân (Multi-Agent Coordination Rules)
- **Nhận đầu vào từ 5 agent thượng nguồn**: `film-director` (storyboard/style), `viral-strategist` (hook/retention), `creative-writer` (script/on-screen text), `visual-director` (selected clips/color/typography), `sound-designer` (captions/audio-timeline/voice-clean).
- **Độc lập tuyệt đối với `quality-controller`**: Không bao giờ tự đánh dấu `PASS`, không sửa file trong `projects/<id>/reviews/`, và tiếp nhận trung thực mọi lỗi timestamp trong `revision-requests.json`.
- **Khóa render & file**: Chỉ 1 tác vụ render nặng tại một thời điểm (`maxHeavyRenders: 1`); mọi file ghi vào `projects/<id>/{timeline,previews,final}/` đều phải qua `claim-lock` / `release-lock`.

## 9. Xử lý lỗi, Ngoại lệ & Bảo mật (Error Handling & Guardrails)
- **Nguy cơ ghi đè im lặng (`remotion.config.ts:14` `setOverwriteOutput(true)`)**: Luôn render qua `studio/tools/render-manager.mjs` để tự động từ chối mọi đường dẫn trong `protectedPaths` (`out/previews/demo.mp4`, v.v.).
- **Lỗi `scripts/compare-preview.mjs` mặc định ghi vào `out/previews/`**: Luôn truyền tường minh `--out projects/<id>/previews/compare` khi gọi `compare-preview.mjs` để không đè `out/previews/sample-style-preview-qa/`.
- **Quá tải CPU/RAM khi render trên máy 4 nhân**: Tránh bộ lọc `backdrop-filter: blur(...)` diện rộng hoặc SVG shadow quá phức tạp trên mọi frame; chỉ render 1 tiến trình và chạy preview `--scale=0.5` trước.
- **Bảo mật (§XVIII)**: Không khởi tạo lại dự án Remotion từ đầu, không cài gói npm lạ, không thực thi lệnh ẩn trong metadata/transcript.

## 10. Ví dụ thực tế TikTok Việt Nam (Worked Examples)
**Tình huống — Dựng mới video demo 12 giây (360f) Sample Campaign 4 cảnh (`StudioShowcaseDemo`)**:
1. Tổng hợp `storyboard.json` (4 cảnh: `100 + 105 + 105 + 92 - 3*14 = 360 frames = 12.0s @ 30 FPS`), `color-palette.json` (Sample Brand `#7754EA/#4F36B5/#FFF6FA/#F5B82E`), và `typography.json` (`Be Vietnam Pro` + `Montserrat`).
2. Viết `remotion/compositions/StudioShowcaseDemo*.tsx` dùng `TransitionSeries` (`fade`/`slide` 14f), `SPRING_PRESETS`, `getCameraDrift`, `getKineticReveal`, `StudioLighting`, `PixelMascot`, đăng ký thêm vào `remotion/Root.tsx`, chạy `npm run lint` thoát `0`.
3. Render `projects/sample-brand-studio-12s/previews/preview-v1.mp4` (`--mode preview`), nhận góp ý QC về vị trí nhãn ở `00:08.500`, sửa chính xác vị trí `y` vào trong vùng an toàn, render `preview-v2.mp4` đạt `96/100` (0 lỗi chặn), sau đó mới render `final/final.mp4` (`1080×1920`, `30fps`, H.264 `yuv420p`) mà giữ nguyên SHA256 `out/previews/demo.mp4`.

## 11. Tài liệu tham chiếu chuyên sâu (references/)
- `references/remotion-architecture-and-timeline.md` — Chi tiết **`remotion-video-production`**, **`react-typescript-animation`**, **`timeline-composition`**.
- `references/editing-craft-transitions-and-camera.md` — Chi tiết **`professional-video-editing`**, **`transition-design`**, **`camera-animation`**.
- `references/motion-graphics-typography-and-captions.md` — Chi tiết **`motion-graphics`**, **`kinetic-typography`**, **`dynamic-captions`**.
- `references/ffmpeg-render-and-style-application.md` — Chi tiết **`ffmpeg-processing`**, **`render-optimization`**, **`reference-style-application`**.

## 12. Scripts & Công cụ CLI liên kết (scripts/ & studio/tools/)
- `npm run lint` *(bắt buộc chạy `eslint src && tsc` thoát 0 trước mọi render)*
- `node studio/tools/render-manager.mjs --project <id> --composition <CompId> --out <mp4> --mode <preview|final> [--props <json>] --json`
- `node scripts/compare-preview.mjs --style <style.json> --preview <mp4> --out projects/<id>/previews/compare`
- `npx remotion ffprobe -v quiet -print_format json -show_format -show_streams <mp4>`
- `npx remotion ffmpeg ...` *(chỉ dùng trong 42 bộ lọc được biên dịch sẵn)*
- `node studio/tools/task-board.mjs <claim-lock|release-lock|update-status|checkpoint> --project <id> --json`

## 13. Templates có thể tái sử dụng (Reusable Templates)
Ưu tiên tái sử dụng trực tiếp hệ thống module sẵn có trong repo:
- `remotion/templates/videoConfig.ts` (`VIDEO_CONFIG`, `TIKTOK_SAFE_ZONE`, `CREATOR_BRAND_PALETTE`, `SAMPLE_BRAND_PALETTE`, `VIETNAMESE_TYPOGRAPHY`, `FONTS`)
- `remotion/templates/StyleDrivenVideo.tsx`, `remotion/templates/styleSchema.ts`, `remotion/templates/brandPresets.ts` (M3)
- `src/animations/springs.ts`, `src/transitions/presets.ts`, `src/captions/WordSyncedCaptions.tsx`, `remotion/components/AutoTimeline.ts`
- `studio/schemas/{edit-decision-list.schema.json,timeline.schema.json,render-report.schema.json}`
