# Reference Module: FFmpeg Processing, Render Optimization & Reference Style Application (`video-editing`)

Tài liệu chuyên sâu cho **Agent 07 (`video-editor`)** bao phủ 3 sub-skill về xử lý media, tối ưu render CPU-only và áp dụng phong cách video mẫu: **`ffmpeg-processing`**, **`render-optimization`**, và **`reference-style-application`**.

---

## Sub-skill: `ffmpeg-processing`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thực hiện các thao tác tiền xử lý, kiểm định thông số (`ffprobe`), cắt gọn tạm và ghép/kiểm chứng media hoàn toàn offline bằng **Remotion bundled FFmpeg/FFprobe `n7.1`** kết hợp **PyAV `19.0.2`** — tuân thủ chính xác danh sách bộ lọc thực có trên máy và không bao giờ sửa file gốc.
- **Kích hoạt**: Khi cần kiểm tra thông số clip/MP4 đầu ra, chuyển mã phụ trợ cho clip đầu vào dị biệt (VFR/codec lạ), hoặc đóng gói lại âm thanh sạch vào bản dựng.

### 2. Input / Output & Schema
- **Inputs**: Media đầu vào (chỉ đọc) hoặc MP4 đã render trong `projects/<id>/{previews,final}/`.
- **Outputs**: Thông số JSON `ffprobe` (nhúng vào `render-report.json`) và các tệp trung gian tạm trong thư mục làm việc dự án (không bao giờ ghi vào `input/` hay `out/`).

### 3. Quy trình từng bước
1. **Dùng đúng đường dẫn nhị phân đã kiểm chứng (System `ffmpeg` không nằm trên `$PATH`)**:
   - Luôn gọi qua `npx remotion ffmpeg ...` / `npx remotion ffprobe ...` (hoặc trực tiếp `./node_modules/@remotion/compositor-linux-x64-gnu/{ffmpeg,ffprobe}`).
2. **Tuân thủ danh sách 42 bộ lọc được biên dịch trong Remotion FFmpeg `n7.1`**:
   - *Video (19)*: `scale`, `crop`, `trim`, `rotate`, `transpose`, `hflip`, `vflip`, `format`, `colorspace`, `tonemap`, `zscale`, `fieldorder`, `tinterlace`, `split`, `palettegen`, `paletteuse`, `copy`, `null`, `nullsrc`.
   - *Audio (18)*: `loudnorm`, `silencedetect`, `volume`, `amix`, `amerge`, `adelay`, `apad`, `atrim`, `atempo`, `aformat`, `aresample`, `asetpts`, `asetrate`, `pan`, `acopy`, `anull`, `anullsrc`, `sine`.
   - *Chung (5)*: `concat`, `buffer`, `buffersink`, `abuffer`, `abuffersink`.
   - **Cảnh báo**: Nếu cần các bộ lọc phân tích/lọc nâng cao (`blackdetect`, `freezedetect`, `ebur128`, `volumedetect`, `afftdn`, `highpass`, `sidechaincompress`, `alimiter`), Remotion FFmpeg CLI sẽ báo `No such filter` — phải chạy qua **PyAV `19.0.2`** (`python3`).
3. **Kiểm định MP4 hậu render bằng `ffprobe` (Bắt buộc)**:
   ```bash
   npx remotion ffprobe -v quiet -print_format json -show_format -show_streams projects/<id>/final/final.mp4
   ```
   Xác minh đủ 7 thông số: `width === 1080`, `height === 1920`, `r_frame_rate === "30/1"`, `codec_name === "h264"`, `pix_fmt === "yuv420p"`, `audio.codec_name === "aac"` (nếu có audio), và `duration` khớp kế hoạch.
4. **Chuẩn hóa clip điện thoại VFR sang CFR `30 FPS` (khi cần)**:
   - Chỉ ghi ra bản tạm trong `projects/<id>/timeline/normalized/` (tuyệt đối không ghi đè `input/raw-videos/`), dùng `scale`/`crop` đúng tỷ lệ 9:16 và `format=yuv420p`.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Mọi lệnh FFmpeg chỉ dùng các bộ lọc nằm trong whitelist 42 bộ lọc của Remotion `n7.1` (hoặc gọi PyAV cho phần còn lại).
- [ ] 100% MP4 xuất ra được kiểm định bằng `npx remotion ffprobe` và lưu số liệu vào `render-report.json`.
- [ ] 0 file gốc trong `input/` bị thay đổi.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Lỗi `No such filter` khi gọi `npx remotion ffmpeg`**: Kiểm tra lại bảng 42 bộ lọc ở bước 2; chuyển ngay tác vụ lọc/đo sang PyAV `19.0.2` thay vì cài `apt install ffmpeg` (cấm nâng quyền hệ thống).

### 6. Ví dụ thực tế TikTok Việt Nam
- Sau khi render `projects/sample-brand-studio-12s/final/final.mp4`, `ffmpeg-processing` chạy `npx remotion ffprobe -v quiet -print_format json -show_format -show_streams` xác nhận `1080×1920`, `30/1 fps`, `h264`, `yuv420p`, `duration: 12.000s`, `format_name: "mov,mp4,m4a,3gp,3g2,mj2"`, ghi nguyên kết quả này vào `final/render-report.json`.

---

## Sub-skill: `render-optimization`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Quản lý quá trình render Remotion an toàn, nhanh và tiết kiệm tài nguyên trên máy **CPU-only 4 nhân Xeon / 15 GiB RAM**, thực thi nghiêm ngặt khóa đơn luồng render (`maxHeavyRenders: 1`), quy trình **preview nhẹ (`--scale=0.5`) trước Full HD**, và **chống ghi đè các file baseline bảo vệ**.
- **Kích hoạt**: Mọi lần render `rough-cut.mp4`, `preview-v1.mp4`, bản sửa lỗi và `final.mp4`, hoặc khi gọi `/studio-render`.

### 2. Input / Output & Schema
- **Inputs**: `remotion.config.ts`, `studio/config/studio.config.json`, `studio/config/protected-baselines.json`, composition đã vượt `npm run lint`.
- **Outputs**: Video MP4 trong `projects/<id>/{previews,final}/` và `projects/<project-id>/final/render-report.json`.
- **Schema chuẩn `render-report.json`**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "composition_id": "StudioShowcaseDemo",
    "mode": "final",
    "output_path": "projects/sample-brand-studio-12s/final/final.mp4",
    "scale": 1,
    "render_duration_sec": 24.6,
    "ffprobe": {
      "width": 1080,
      "height": 1920,
      "fps": 30,
      "video_codec": "h264",
      "pixel_format": "yuv420p",
      "audio_codec": null,
      "duration_sec": 12.0,
      "file_size_bytes": 1842910
    },
    "protected_baselines_intact": true,
    "status": "PASS"
  }
  ```

### 3. Quy trình từng bước
1. **Cảnh báo bảo vệ tuyệt đối trước `remotion.config.ts:14` (`Config.setOverwriteOutput(true)`)**:
   - Vì `remotion.config.ts` bật ghi đè tự động, bất kỳ lệnh `npx remotion render` nào truyền nhầm `out/previews/demo.mp4` sẽ **phá hủy ngay lập tức** baseline SHA256 `a334150f...`!
   - **BẮT BUỘC** luôn render thông qua `studio/tools/render-manager.mjs`:
     ```bash
     node studio/tools/render-manager.mjs --project <project-id> --composition <CompId> --out projects/<project-id>/previews/preview-v1.mp4 --mode preview --json
     ```
     Công cụ này tự động: (a) từ chối mọi đích nằm trong `protectedPaths`, (b) chiếm khóa đơn tiến trình render (`maxHeavyRenders: 1`), (c) lưu checkpoint trước khi render, (d) chọn `--scale=0.5` cho `preview` (`540×960`, nhanh gấp ~3–4 lần) và `scale=1` (`1080×1920`) cho `final`, (e) chạy `ffprobe` và ghi `render-report.json`.
2. **Chiến lược render 2 tầng (Preview First → Full HD Final Only When Eligible)**:
   - **Tầng 1 — Preview (`--mode preview`)**: Dùng cho `rough-cut.mp4`, `preview-v1.mp4`, `preview-v2.mp4` ở `scale=0.5` để `film-director` và `quality-controller` duyệt bố cục, nhịp, chữ và sửa lỗi nhanh chóng.
   - **Tầng 2 — Final (`--mode final`)**: Chỉ chạy Full HD `1080×1920` `CRF 18` H.264 `yuv420p` khi bản preview đã được `quality-controller` đánh giá đủ điều kiện nghiệm thu (hoặc theo yêu cầu chấp thuận từ người dùng).
3. **Tối ưu CPU 4 nhân / không GPU**:
   - Remotion dùng Rspack (`setRspack(true)`) và `chrome-headless-shell` `158.0.8127.2` đã cache sẵn offline.
   - Hạn chế `--concurrency` ở mức `2–4` (tránh tràn 15 GiB RAM); tránh `filter: blur()` bán kính lớn trên phần tử full-screen; dùng `setVideoImageFormat("jpeg")` (đã bật sẵn trong `remotion.config.ts`).
   - Khi sửa 1 cảnh nhỏ trong vòng revision, có thể kiểm nhanh bằng `--frames=<start>-<end>` trước khi xuất toàn bộ preview mới.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `npm run lint` đã vượt qua trước khi gọi `render-manager.mjs`.
- [ ] Chỉ chạy tối đa 1 tiến trình render tại một thời điểm (`maxHeavyRenders: 1`).
- [ ] Đích xuất nằm trong `projects/<id>/{previews,final}/`; 0 lần chạm `out/previews/demo.mp4` hay `out/`.
- [ ] `render-report.json` chứa đầy đủ số đo `ffprobe` thật sự của tệp MP4 vừa tạo.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Từ chối đường dẫn bảo vệ (Exit code `2`)**: Nếu `render-manager.mjs` chặn do đường dẫn trùng `protectedPaths`, đổi đích về `projects/<id>/previews/` hoặc `projects/<id>/final/` — tuyệt đối không bỏ qua trình quản lý render để chạy lệnh thô đè lên `out/`.
- **Lỗi render timeout / hết RAM**: Giảm `--concurrency=2`, đơn giản hóa lớp blur/shadow nặng, và lưu checkpoint trước khi chạy lại.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi xuất bản demo `StudioShowcaseDemo` 12s (360f): vòng 1 chạy `--mode preview` (`--scale=0.5`) mất ~8–12 giây để QC kiểm tra frame; sau khi sửa dứt điểm lỗi nhỏ ở vòng 1 và được QC xác nhận đạt chuẩn, mới chạy `--mode final` (`1080×1920`, H.264 `yuv420p`, `30fps`) ra `projects/sample-brand-studio-12s/final/final.mp4`, ghi nhận `render-report.json` và xác nhận `out/previews/demo.mp4` nguyên vẹn 100%.

---

## Sub-skill: `reference-style-application`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Áp dụng ngôn ngữ nhịp dựng, chuyển cảnh, màu sắc và chuyển động từ `analysis/style.json` (hoặc preset trong `styles/<slug>/style.json`) vào composition Remotion (`StyleDrivenVideo.tsx` hoặc composition tùy biến mới), sau đó đối chiếu định lượng với video mẫu bằng `scripts/compare-preview.mjs` để tinh chỉnh chính xác.
- **Kích hoạt**: Ở Phase 4–6 khi dự án sử dụng pipeline Open-Edits 9 bước (có video tham chiếu trong `input/references/` hoặc dùng preset phong cách có sẵn).

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/analysis/style.json` (hoặc `styles/<slug>/style.json`), `remotion/templates/StyleDrivenVideo.tsx`, `remotion/templates/styleSchema.ts`, `remotion/templates/brandPresets.ts`, `analysis/color-palette.json`, `analysis/typography.json`.
- **Outputs**: File props JSON cho `StyleDrivenVideo` (hoặc thông số ánh xạ trong composition mới), báo cáo đối chiếu trong `projects/<id>/previews/compare/{comparison-report.json,comparison-report.md,comparison_hook.jpg}`.

### 3. Quy trình từng bước
1. **Ánh xạ chính xác các thông số từ `style.json` (`remotionPreset`)**:
   - `preferredTransition` (`"fade" | "slide"`) và `transitionDurationFrames` (`10–16f`).
   - `remotionCssFilter` (ví dụ `brightness(1.04) contrast(1.07) saturate(0.99)` — điều chỉnh hài hòa với `color-palette.json` của thương hiệu).
   - `cameraMotionStyle` (`"drift" | "zoom-in" | "zoom-out" | "static"`) và nhịp độ sự kiện thị giác (`eventsPerMinute` / `shotLengthMedianSec`).
   - `captionZone` và mật độ chữ an toàn trong `TIKTOK_SAFE_ZONE`.
2. **Xử lý tách biệt thương hiệu trong `StyleDrivenVideo.tsx` (Caveat đã xác minh)**:
   - Bản gốc `remotion/templates/StyleDrivenVideo.tsx` (dòng 62 & 97) có đặt mặc định nền hồng phấn và ánh sáng hồng cho Sample Brand. Khi áp dụng style mẫu cho **kênh Creator** (`creator-default`) hoặc thương hiệu khác, bắt buộc kích hoạt ghi đè bảng màu qua `remotion/templates/brandPresets.ts` để giữ trọn bản sắc thương hiệu dự án (chỉ học nhịp/cấu trúc/tương phản của video mẫu, không copy màu nhận diện của thương hiệu khác!).
3. **Đối chiếu preview với video mẫu bằng `scripts/compare-preview.mjs`**:
   - **CẢNH BÁO QUAN TRỌNG (`scripts/compare-preview.mjs:59`)**: Nếu không truyền `--out`, script sẽ mặc định ghi vào `out/previews/<slug>-preview-qa`, có nguy cơ ghi đè thư mục đối chiếu baseline!
   - **BẮT BUỘC luôn truyền `--out` trong thư mục dự án**:
     ```bash
     node scripts/compare-preview.mjs --style projects/<id>/analysis/style.json --preview projects/<id>/previews/preview-v1.mp4 --out projects/<id>/previews/compare
     ```
4. **Đọc 7+1 dung sai đối chiếu & tinh chỉnh có mục tiêu**:
   - Kiểm tra 7 ngưỡng kỹ thuật/hình ảnh: `1080×1920`, `30 FPS ±0.5`, `Shot Length Median ±25%`, `Visual Events/min ±30%`, `Brightness Mean ±32`, `Saturation Mean ±18%`, `Motion Mean Diff ±35%` (+ `Audio RMS ±5.0 dB` nếu có âm thanh).
   - Mở xem trực quan ảnh ghép `comparison_hook.jpg` bằng `view_file` để so sánh độ sáng, mật độ chữ và cân bằng bố cục ở 3 giây đầu.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Mọi lệnh `compare-preview.mjs` đều truyền tường minh `--out projects/<id>/...`, không bao giờ ghi đè `out/previews/`.
- [ ] Bảng màu thương hiệu dự án được bảo toàn, không sao chép footage/logo/âm thanh bản quyền từ video mẫu.
- [ ] `comparison-report.json` và `comparison_hook.jpg` đã được kiểm tra trước khi chuyển sang bước QC cuối.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Lệch `Brightness Mean` hoặc `Saturation Mean` do cố tình đổi bảng màu thương hiệu**: Ghi rõ giải trình trong `edit-decision-list.json` và `render-report.json` rằng độ lệch màu là chủ đích tuân thủ `studio/brands/<brand-id>.json`, không phải lỗi dựng.

### 6. Ví dụ thực tế TikTok Việt Nam
- Áp dụng preset `styles/sample-style/style.json` vào một video 12s mới của chiến dịch Sample Campaign: `reference-style-application` lấy nhịp `transitionDurationFrames: 14`, cấu trúc cảnh ngắn `2.8–3.2s/cảnh`, ánh sáng studio sáng sạch, chạy `compare-preview.mjs --out projects/sample-brand-studio-12s/previews/compare` và tinh chỉnh `brightness` từ `+0%` lên `+4%` để đạt trọn 7/7 ngưỡng dung sai mà vẫn mang kịch bản, bố cục 4 cảnh và thông điệp hoàn toàn mới.
