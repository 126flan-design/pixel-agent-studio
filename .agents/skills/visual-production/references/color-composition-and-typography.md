# Reference Module: Color Grading, Visual Composition, Typography & Style Matching (`visual-production`)

Tài liệu chuyên sâu cho **Agent 05 (`visual-director`)** bao phủ 4 sub-skill về thẩm mỹ thị giác: **`color-grading`**, **`visual-composition`**, **`typography-design`**, và **`visual-style-matching`**.

---

## Sub-skill: `color-grading`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế và khóa hệ thống màu sắc nhất quán giữa mọi phân cảnh (`color-palette.json`), tính toán bộ lọc cân bằng màu (`remotionCssFilter`) để các clip quay khác nguồn sáng hòa quyện tự nhiên, bảo đảm độ tương phản chữ dễ đọc trên màn hình điện thoại.
- **Kích hoạt**: Ở Phase 3/4 khi bắt đầu thiết kế hình ảnh dự án, khi có `style.json` từ video mẫu, hoặc khi `footage-analysis.json` phát hiện các clip bị lệch sáng/lệch nhiệt độ màu.

### 2. Input / Output & Schema
- **Inputs**: `studio/brands/<brand-id>.json`, `VIDEO_STYLE_GUIDE.md`, `remotion/templates/videoConfig.ts`, `footage-analysis.json`, và `analysis/style.json` (nếu có).
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/color-palette.json`.
- **Schema chuẩn `color-palette.json`**:
  ```json
  {
    "brand_id": "creator-default",
    "palette_source": "studio/brands/creator-default.json",
    "tokens": {
      "primary": "#8664ED",
      "secondary": "#329D87",
      "accent": "#E78844",
      "background": "#E6D9F7",
      "surface": "#FFFDF9",
      "text_primary": "#1E1B18",
      "text_on_dark": "#FFFDF9"
    },
    "grading": {
      "target_brightness_mean": 145,
      "target_saturation_mean": 0.42,
      "remotionCssFilter": "brightness(1.03) contrast(1.06) saturate(1.00)",
      "per_clip_overrides": []
    },
    "contrast_verified": {
      "title_on_surface_ratio": 13.8,
      "caption_pill_ratio": 11.4,
      "wcag_aa_pass": true
    }
  }
  ```

### 3. Quy trình từng bước
1. **Khóa bảng màu nền theo hồ sơ thương hiệu (Brand Palette Lock)**:
   - **Kênh mặc định Creator (`creator-default`)**: Peppermint Rose `#8664ED`, Mistletoe Magic `#329D87`, Winter Spice `#E78844`, Oat Flurry `#E6D9F7`, Ink `#1E1B18`, Warm White `#FFFDF9`.
   - **Chiến dịch Sample Campaign (`sample-brand`)**: Primary Brand Pink `#7754EA`, Sample Brand Deep Pink `#4F36B5`, Hot Pink `#EB4CA2`, Soft Pink `#FCE4F1`, Blush White `#FFF6FA`, Pure White `#FFFFFF`, Gold `#F5B82E` / `#FFE27A` / `#C9850B`, Text Dark `#2A1522`, Text Muted `#6B455B`.
2. **Đo màu thực tế bằng Pillow**: Với video thô hoặc video mẫu, dùng Pillow `Image.quantize(colors=8, method=MEDIANCUT)` và thống kê kênh HSV/RGB để xác định `brightness_mean`, `saturation_mean` và độ ấm (warmth = `R - B`).
3. **Tính `remotionCssFilter` tinh tế**:
   - Giữ biên độ chỉnh màu tự nhiên: `brightness(0.92..1.12)`, `contrast(0.95..1.14)`, `saturate(0.88..1.15)`.
   - Nếu có clip lệch sáng (ví dụ `clip_02` hơi tối trong `footage-analysis.json`), thêm mục `per_clip_overrides` riêng thay vì đẩy sáng toàn bộ video.
4. **Kiểm tra độ tương phản chữ (WCAG AA >= 4.5:1)**: Tính tỷ lệ tương phản giữa màu chữ tiêu đề/phụ đề và nền phía sau. Nếu nền video động thay đổi sáng tối liên tục, bắt buộc dùng nền pill bán trong suốt (`rgba(30,27,24,0.72)` hoặc `rgba(42,21,34,0.82)`) hoặc đổ bóng mềm có kiểm soát.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Mọi mã màu HEX đều khớp chính xác hồ sơ thương hiệu dự án, không trộn chéo 2 bảng màu.
- [ ] Độ tương phản chữ trên nền/pill đạt `>= 4.5:1` (khuyến nghị `>= 7:1` cho phụ đề di động).
- [ ] Bộ lọc CSS không làm bệt màu da người (`saturate <= 1.15`, tránh màu neon gắt quá độ).

### 5. Xử lý lỗi & Rào chắn an toàn
- **Tránh áp màu thương hiệu chiến dịch vào kênh mặc định**: Khi làm vlog cá nhân Creator, tuyệt đối không lấy `#7754EA` của Sample Brand làm màu chủ đạo.
- **Không áp LUT/filter làm vỡ banding `yuv420p`**: Tránh gradient tối sát đen không có độ nhiễu nhẹ vì nén H.264 8-bit dễ gây dải màu loang.

### 6. Ví dụ thực tế TikTok Việt Nam
- Với dự án `sample-brand-studio-12s`, `color-grading` khóa nền sáng ấm `#FFF6FA → #FCE4F1`, tiêu đề chính `#2A1522` và nhấn từ khóa bằng `#7754EA` / `#4F36B5`, thẻ huy hiệu vàng `#F5B82E` kết hợp chữ tối `#2A1522` (tỷ lệ tương phản `9.2:1`), giúp video giữ trọn cảm giác tích cực, ấm áp của Sample Brand mà vẫn sắc nét trên màn hình điện thoại ngoài trời.

---

## Sub-skill: `visual-composition`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Quy hoạch bố cục khung hình dọc **9:16 (`1080×1920`)** có thứ bậc thị giác rõ ràng, bảo vệ tuyệt đối **vùng an toàn TikTok** (`top >= 150px`, `bottom >= 380px`, `left >= 60px`, `right >= 160px`), tránh đè chữ lên khuôn mặt hoặc để giao diện TikTok che mất nội dung quan trọng.
- **Kích hoạt**: Ở Phase 3/4 khi lập `visual-style-guide.md`, khi duyệt bố cục từ `storyboard.json`, hoặc khi sửa lỗi tràn lề/che mặt do `quality-controller` báo.

### 2. Input / Output & Schema
- **Inputs**: `remotion/templates/videoConfig.ts` (`TIKTOK_SAFE_ZONE`), `storyboard.json`, `style.json` (mục `compositionAndLayout`), và keyframe footage.
- **Output sở hữu độc quyền**: Mục bố cục khung hình & bản đồ tọa độ vùng an toàn trong `projects/<project-id>/analysis/visual-style-guide.md`.
- **Tọa độ khóa cứng (`1080×1920`)**:
  - `safeTop = 150px` (tránh thanh Tìm kiếm / Đang follow / Đề xuất của TikTok).
  - `safeBottom = 380px` → mép dưới nội dung quan trọng `y <= 1540px` (tránh tên kênh, mô tả, đĩa nhạc, thanh tiến độ).
  - `safeLeft = 60px` (lề trái thoáng mắt).
  - `safeRight = 160px` → mép phải nội dung `x <= 920px` (tránh cụm nút Avatar, Tim, Bình luận, Lưu, Chia sẻ).
  - Bề rộng vùng nội dung chuẩn: `contentWidth = 860px` (`x: 60..920`); bề rộng căn giữa an toàn: `centerSafeWidth = 960px` (chỉ dùng cho khối không vướng cụm nút phải ở nửa dưới).

### 3. Quy trình từng bước
1. **Chia 3 tầng bố cục dọc (Vertical Hierarchy Zones)**:
   - **Tầng trên (`y: 160–460px`)**: Tiêu đề Hook / nhãn ngữ cảnh / badge thương hiệu gọn gàng.
   - **Tầng giữa (`y: 460–1220px`)**: Chủ thể chính (khuôn mặt nhân vật, nhân vật minh họa `PixelMascot`, thẻ 3D `DepthCard3D`, hành động chính).
   - **Tầng phụ đề (`y: 1260–1510px`, tức `bottom >= 410px`)**: Phụ đề đồng bộ từng từ (`WordSyncedCaptions`, tối đa 2 dòng) — luôn giữ khoảng thở tối thiểu `28–30px` phía trên vạch `bottom = 380px`.
2. **Kiểm tra lưới năng lượng 3×3 (3×3 Detail Grid)**:
   - Nếu có footage thật hoặc video mẫu, phân tích phân bố mật độ chi tiết trên lưới 3×3 bằng Pillow (đồng bộ với `scripts/analyze-reference.py`) để đặt chữ vào vùng ít nhiễu nhất.
   - Tuyệt đối không đặt chữ đè ngang mắt/miệng nhân vật.
3. **Quy định độ thông thoáng (Anti-Clutter Rule)**:
   - Mỗi khung hình tại một thời điểm tối đa **3 lớp thông tin**: 1 chủ thể chính + 1 tiêu đề/nhấn + 1 dòng phụ đề (nếu có lời thoại). Không nhồi bảng biểu chi chít kiểu slide PowerPoint.
4. **Quy định kiểm tra trực quan**: Ghi rõ tọa độ pixel `x/y/width/height` gợi ý trong `visual-style-guide.md` để `video-editor` áp dụng chính xác và `quality-controller` đối chiếu khung lưới safe-zone trên PNG trích xuất.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 100% văn bản, logo, nút CTA và điểm nhấn chủ thể nằm trong vùng `x ∈ [60, 920]`, `y ∈ [150, 1540]`.
- [ ] Phụ đề đặt tại `bottom >= 408px` (`TIKTOK_SAFE_ZONE.bottom + 28`), không chồng lên chủ thể chính.
- [ ] Không có cảnh nào bị cụm nút bên phải TikTok (`x > 920px`, `y > 900px`) che mất chữ hay con số.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Footage quay quá sát mép dưới**: Ghi rõ cho `video-editor` phóng nhẹ (`scale: 1.06–1.10`) và đẩy khung hình lên (`objectPosition: "50% 35%"`) để khuôn mặt về vùng trung tâm an toàn.
- **Màn hình nhiều chữ**: Chủ động yêu cầu `creative-writer` rút gọn `on-screen-text.json` xuống `<= 6–8` từ mỗi cụm thay vì thu nhỏ chữ dưới `34px` khó đọc.

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong cảnh 1 Hook của video Sample Campaign 12s: nhãn chiến dịch nằm tại `y = 180px`, tiêu đề 2 dòng lớn nằm tại `y = 250–430px`, nhân vật Sample Mascot + hiệu ứng đồng xu nằm tại trung tâm `y = 560–1180px`, và dải CTA/phụ đề nằm tại `y = 1320–1480px` — hoàn toàn sạch khỏi vùng UI TikTok cả 4 phía.

---

## Sub-skill: `typography-design`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế hệ thống chữ tiếng Việt sắc nét, giàu cá tính và **tuyệt đối không cắt dấu (zero clipped Vietnamese diacritics)** trong `typography.json`, dựa trên `Be Vietnam Pro` + `Montserrat` từ `@remotion/google-fonts` và chuẩn `VIETNAMESE_TYPOGRAPHY` trong `remotion/templates/videoConfig.ts`.
- **Kích hoạt**: Ở Phase 3/4 cho mọi dự án video TikTok, hoặc khi `quality-controller` phát hiện lỗi mất dấu, tràn dòng, hay dùng sai font.

### 2. Input / Output & Schema
- **Inputs**: `remotion/templates/videoConfig.ts` (`FONTS`, `VIETNAMESE_TYPOGRAPHY`), `VIDEO_STYLE_GUIDE.md`, `on-screen-text.json`, `color-palette.json`.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/typography.json`.
- **Schema chuẩn `typography.json`**:
  ```json
  {
    "font_stack": {
      "display": {
        "family": "Be Vietnam Pro",
        "source": "@remotion/google-fonts/BeVietnamPro",
        "weights": ["600", "700", "800", "900"],
        "subsets": ["vietnamese", "latin"],
        "fallback": "DejaVu Sans, Liberation Sans, sans-serif"
      },
      "body_caption": {
        "family": "Montserrat",
        "source": "@remotion/google-fonts/Montserrat",
        "weights": ["500", "600", "700", "800"],
        "subsets": ["vietnamese", "latin"],
        "fallback": "DejaVu Sans, Liberation Sans, sans-serif"
      }
    },
    "scale": {
      "hook_title": { "fontSize": 76, "fontWeight": 800, "lineHeight": 1.4, "letterSpacing": "-0.01em", "paddingVertical": 12, "overflow": "visible", "textTransform": "none" },
      "section_heading": { "fontSize": 60, "fontWeight": 800, "lineHeight": 1.38, "paddingVertical": 10, "overflow": "visible", "textTransform": "none" },
      "body_callout": { "fontSize": 42, "fontWeight": 600, "lineHeight": 1.38, "paddingVertical": 10, "overflow": "visible", "textTransform": "none" },
      "caption": { "fontSize": 46, "fontWeight": 700, "lineHeight": 1.35, "maxLines": 2, "maxCharsPerLine": 26, "paddingVertical": 10, "overflow": "visible" }
    },
    "vietnamese_diacritic_rules": {
      "forbid_overflow_hidden_on_text": true,
      "prefer_sentence_case_over_all_caps": true,
      "stress_test_glyphs": ["Ắ", "Ẳ", "Ẵ", "Ặ", "Ế", "Ể", "Ễ", "Ệ", "Ố", "Ổ", "Ỗ", "Ộ", "Ứ", "Ử", "Ữ", "Ự"]
    }
  }
  ```

### 3. Quy trình từng bước
1. **Khóa cặp font tiếng Việt hợp lệ trên Linux**:
   - Tiêu đề/điểm nhấn: **`Be Vietnam Pro`** (`weights: 600, 700, 800, 900`, `subsets: ["vietnamese", "latin"]`).
   - Nhãn phụ/số liệu/phụ đề phụ: **`Montserrat`** (`weights: 500, 600, 700, 800`, `subsets: ["vietnamese", "latin"]`).
   - **Cấm tuyệt đối** font chỉ có trên macOS hoặc font thiếu glyph tiếng Việt (như font display Latin không có dấu mũ kép khiến trình duyệt tự thay từng chữ bằng font hệ thống lệch nét).
2. **Bảo vệ dấu chồng tiếng Việt (Stacked Diacritics Protection)**:
   - Tiêu đề bắt buộc `lineHeight >= 1.40`; phụ đề bắt buộc `lineHeight >= 1.35`.
   - Mọi khung bọc text (kể cả khung làm hiệu ứng trượt lên/kinetic reveal) phải có `overflow: "visible"` và `paddingTop >= 10px`, `paddingBottom >= 10px` (hoặc đặt mask ngoài có đệm rộng hơn `>= 14px` so với đỉnh chữ `Ắ`/`Ệ`).
   - Ưu tiên chữ thường có viết hoa đầu câu (Sentence case / Title case) thay vì `ALL CAPS`, vì chữ in hoa tiếng Việt có dấu đôi rất cao và dễ va chạm dòng trên.
3. **Thiết lập tỷ lệ dễ đọc trên màn hình điện thoại (Mobile Readability)**:
   - Tiêu đề Hook: `68–84px`; Tiêu đề cảnh: `54–66px`; Phụ đề: `42–52px`; Nhãn nhỏ nhất: `>= 28px` (cấm chữ `< 24px` không đọc nổi trên điện thoại).
4. **Quy tắc ngắt dòng phụ đề & từ nhấn**:
   - Phụ đề tối đa **2 dòng cân đối** (`maxCharsPerLine = 26`).
   - Mỗi câu tiêu đề chỉ nhấn tối đa 1–2 từ khóa trọng tâm bằng màu thương hiệu (`#7754EA` hoặc `#E78844`), không tô cầu vồng rối mắt.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `typography.json` sử dụng đúng `Be Vietnam Pro` + `Montserrat` có `subsets: ["vietnamese", "latin"]`.
- [ ] `lineHeight >= 1.40` (tiêu đề) và `>= 1.35` (phụ đề), `overflow: "visible"`, `paddingVertical >= 10`.
- [ ] Đã kiểm thử bộ chữ có dấu đôi phức tạp (`Ắ`, `Ệ`, `Ổ`, `Ử`, `Ặ`) không bị cắt chóp hay lệch font.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Môi trường render offline (không tải được Google Fonts CDN)**: Khai báo rõ `fallback: "DejaVu Sans, Liberation Sans, sans-serif"` (font tiếng Việt cài sẵn trên Ubuntu 24.04) và yêu cầu `quality-controller` kiểm tra thực tế trên ảnh PNG trích xuất để báo cáo trung thực nếu bị fallback.

### 6. Ví dụ thực tế TikTok Việt Nam
- Câu tiêu đề *"Hành động nhỏ, tiếp sức lớn mỗi ngày!"* chứa nhiều dấu nặng và mũ kép (`đ`, `ộ`, `ỏ`, `ế`, `ứ`, `ớ`, `ỗ`, `à`): đặt `Be Vietnam Pro 800`, `fontSize: 70`, `lineHeight: 1.42`, `paddingTop: 12`, `overflow: "visible"`, từ khóa *"tiếp sức lớn"* nhấn màu `#7754EA` — hiển thị tròn đầy mọi dấu, không bị cụt đầu chữ `ế`/`ớ`.

---

## Sub-skill: `visual-style-matching`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuyển hóa các thông số trích xuất từ video mẫu (`analysis/style.json` / `styles/<slug>/style.json`) thành bản hướng dẫn hình ảnh hành động được ngay (`visual-style-guide.md`) cho footage và đồ họa mới — **học ngôn ngữ hình ảnh mà tuyệt đối không sao chép tài nguyên hay bản quyền của video mẫu**.
- **Kích hoạt**: Khi dự án có video tham chiếu trong `input/references/` hoặc người dùng yêu cầu áp dụng một style preset đã lưu trong `styles/<slug>/`.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/analysis/style.json` (hoặc `styles/<slug>/style.json`), `analysis/reference-analysis.json`, `studio/brands/<brand-id>.json`, `color-palette.json`, `typography.json`.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/visual-style-guide.md`.

### 3. Quy trình từng bước
1. **Đọc cấu trúc `style.json` (schema v1.0.0 từ `scripts/analyze-reference.py`)**:
   - Đọc rõ 4 cụm hình ảnh: `colorGrading` (`brightnessMean`, `saturationMean`, `warmth`, `dominantPaletteHex`, `remotionCssFilter`), `compositionAndLayout` (`grid3x3Energy`, `faceSafeRegion`), `typographyAndCaptions` (`estimatedCaptionZone`, `hasVisibleSubtitles`), và `remotionPreset` (`preferredTransition`, `transitionDurationFrames`, `cameraMotionStyle`).
2. **Tách biệt "Ngôn ngữ thị giác được phép học" vs "Tài nguyên cấm sao chép"**:
   - **Được phép áp dụng**: Tỷ lệ độ sáng/tương phản tương đương, mật độ chuyển động, bố cục phân tầng chữ, nhịp xuất hiện đồ họa, phong cách khoảng trắng.
   - **Cấm sao chép**: Footage, ảnh chụp, nhân vật, logo, giao diện thương hiệu khác, hoặc màu đặc trưng của đối thủ không phù hợp với thương hiệu dự án.
3. **Hòa giải giữa Style mẫu và Nhận diện thương hiệu (Brand Override Rule)**:
   - Nếu video mẫu dùng tông xanh lạnh nhưng dự án là chiến dịch **Sample Campaign**, giữ lại **nhịp độ, bố cục và tỷ lệ tương phản** của video mẫu nhưng thay bảng màu sang `studio/brands/sample-brand.json` (`#7754EA/#FFFFFF/#F5B82E`). Ghi rõ quyết định hòa giải trong `visual-style-guide.md`.
4. **Kiểm tra dung sai đối chiếu (`scripts/compare-preview.mjs`)**:
   - Ghi sẵn 3 ngưỡng dung sai hình ảnh để `video-editor` và `quality-controller` kiểm chứng sau khi render: `Brightness Mean ±32`, `Saturation Mean ±18%`, `Motion Mean Diff ±35%`.
5. **Xuất `visual-style-guide.md`** có cấu trúc đầy đủ: Tóm tắt ngôn ngữ thị giác, Bản đồ màu & filter, Lưới bố cục 9:16 & vùng an toàn, Quy chuẩn Typography, Quy chuẩn đồ họa/logo, và Bảng đối chiếu thông số video mẫu.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `visual-style-guide.md` phân biệt rạch ròi thông số đo được từ `style.json` và phần điều chỉnh theo hồ sơ thương hiệu.
- [ ] Không copy bất kỳ tệp media, logo hay văn bản bản quyền nào từ video mẫu.
- [ ] Bao gồm rõ 3 dung sai hình ảnh (`±32` độ sáng, `±18%` bão hòa, `±35%` chuyển động) và vùng an toàn `150/380/60/160`.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Dự án không có video mẫu**: Vẫn xây dựng `visual-style-guide.md` hoàn chỉnh dựa trên `VIDEO_STYLE_GUIDE.md` + `studio/brands/<brand-id>.json` + `studio/memory/approved-styles.json`, ghi rõ `"Reference Style: None (Brand Baseline)"`.
- **Cấm ghi đè preset gốc `styles/sample-style/`**: Mọi style mới chỉ lưu vào `projects/<id>/analysis/` hoặc preset mới riêng biệt.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi áp dụng phong cách từ preset `styles/sample-style/style.json` (`brightnessMean ~188`, nhịp chuyển cảnh `12–16f`, bố cục thẻ nổi trung tâm) sang một video mới dài 12 giây (4 cảnh) của chiến dịch Sample Campaign, `visual-style-matching` giữ nguyên cảm giác sáng sủa, sạch sẽ, ánh sáng studio mềm và chuyển động spring dứt khoát, đồng thời thiết kế bố cục 4 cảnh mới hoàn toàn khác về kịch bản và nhịp nhấn để tạo sản phẩm gốc mới.
