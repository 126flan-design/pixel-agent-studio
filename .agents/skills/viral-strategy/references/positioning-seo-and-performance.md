# Reference Module: Content Positioning, TikTok SEO & Performance Analysis (`viral-strategy`)

Tài liệu chuyên sâu cho **Agent 03 (`viral-strategist`)** bao phủ 3 sub-skill định vị, phân phối và học hỏi từ dữ liệu thật: **`content-positioning`**, **`tiktok-seo`**, và **`performance-analysis`**.

---

## Sub-skill: `content-positioning`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xác lập góc định vị sắc nét cho dự án trong `viral-strategy.md`, bảo đảm video vừa giữ được sức hút tự nhiên của kênh cá nhân **Creator** vừa tuân thủ rạch ròi các ràng buộc riêng của từng thương hiệu tài trợ/chiến dịch (như **Sample Brand Sample Mascot**) mà **không để quy tắc thương hiệu này lây nhiễm sang thương hiệu khác**.
- **Kích hoạt**: Ở Phase 1–2 khi tổng hợp `viral-strategy.md` (cùng ≥ 5 hướng nội dung).

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `studio/brands/creator-default.{json,md}`, `studio/brands/sample-brand.{json,md}` (hoặc brand profile tương ứng), `audience-insight.md`, `trend-report.md`.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/viral-strategy.md`.
- **Ma trận tách biệt định vị (Brand-vs-Channel Isolation Matrix)**:

| Trục định vị | Kênh cá nhân Creator (`creator-default`) | Chiến dịch Sample Campaign (`sample-brand`) |
|---|---|---|
| **Vai trò người kể** | Bạn đồng hành sinh viên, gần gũi, dí dỏm, chân thật | Người lan tỏa thói quen nhỏ tích cực, ấm áp, đáng tin |
| **Tông màu hình ảnh** | `#8664ED`, `#329D87`, `#E78844`, `#E6D9F7` | `#7754EA`, `#4F36B5`, `#FCE4F1`/`#FFF6FA`, `#FFFFFF`, `#F5B82E` |
| **Ranh giới nội dung** | Đời sống sinh viên, kể chuyện cá nhân (có chuyện thật), học tập/kỹ năng | Tích cực, thực tế, không liệt kê tính năng khô, **không nhắc đối thủ khi brief cấm**, **không nêu chủ đề ngoài brief khi không liên quan**, **không bịa ưu đãi/số tiền quyên góp** |
| **Nguyên tắc cách ly** | Quy tắc mặc định của kênh | Chỉ áp dụng trong phạm vi dự án gắn `brand_id: "sample-brand"` |

### 3. Quy trình từng bước
1. **Xác định "Điểm giao tự nhiên" (Audience–Creator–Brand Sweet Spot)**: Tìm giao điểm giữa điều khán giả sinh viên quan tâm, thế mạnh kể chuyện tự nhiên của Creator và thông điệp cốt lõi trong brief.
2. **Viết tuyên bố định vị 1 câu** (Positioning Statement): *"Dành cho [khán giả], video này mang lại [cảm xúc/giá trị cụ thể] qua [góc kể khác biệt], tránh hoàn toàn [cách làm quảng cáo rập khuôn]."*
3. **Đề xuất ≥ 5 hướng nội dung khác biệt thực sự** trong `viral-strategy.md`, mỗi hướng có đủ: `Tên hướng`, `Góc tiếp cận`, `Cảm xúc chủ đạo`, `Mức độ khớp thương hiệu`, `Độ khả thi tài nguyên` và `Khuyến nghị ưu tiên`.
4. **Kiểm tra rào chắn thương hiệu**: Rà từng hướng để loại bỏ mọi yếu tố cấm (đối thủ, nội dung lạc đề, ưu đãi chưa xác minh, thành tích tự bịa).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: `viral-strategy.md` có tuyên bố định vị rõ, bảng cách ly thương hiệu đúng `brand_id`, đủ **≥ 5 hướng nội dung khác biệt** (khi chưa chốt concept), và chọn ra 1–2 hướng khuyến nghị hàng đầu kèm lý do thuyết phục.

### 5. Edge Cases & Guardrails
- **Thương hiệu mới chưa có profile trong `studio/brands/`**: Yêu cầu `executive-producer` tạo hồ sơ mới từ `studio/brands/brand-template.json` dựa trên brief thật — tuyệt đối không mượn quy tắc của Sample Brand đắp sang thương hiệu mới.

### 6. Ví dụ thực tế Việt Nam
- Định vị chiến dịch **Sample Campaign 12s**: *"Dành cho sinh viên và người trẻ Việt Nam bận rộn, video khắc họa niềm vui tích cực của thói quen nuôi Sample Mascot chỉ vài giây mỗi ngày bằng ngôn ngữ motion graphics tím-trắng `#7754EA` tinh gọn, hoàn toàn tránh kiểu đọc tính năng khô cứng hay phô trương con số không xác minh."*

---

## Sub-skill: `tiktok-seo`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tối ưu khả năng khám phá tự nhiên (organic search & FYP categorization) trên TikTok Việt Nam thông qua **4 bề mặt từ khóa đồng nhất** và bàn giao gói đăng tải hoàn chỉnh trong `publishing-suggestions.md` (nhưng **không bao giờ tự đăng bài**).
- **Kích hoạt**: Ở Phase 2 (gợi ý từ khóa cho kịch bản) và hoàn thiện ở Phase 8 (`projects/<id>/final/publishing-suggestions.md`).

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `viral-strategy.md`, `script-final.md`, `on-screen-text.json`, `storyboard.json`.
- **Output sở hữu độc quyền**: `projects/<project-id>/final/publishing-suggestions.md`.
- **4 bề mặt TikTok SEO tiếng Việt cần đồng bộ**:
  1. **Lời thoại (`voiceover-script.txt`)**: Chứa tự nhiên 1–2 cụm từ khóa chính (để hệ thống nhận diện giọng nói tự động của TikTok lập chỉ mục).
  2. **Chữ trên màn hình (`on-screen-text.json`)**: Từ khóa chính xuất hiện rõ trong 3 giây đầu (không nhồi nhét).
  3. **Caption TikTok (`80–180 ký tự`)**: 1 câu tự nhiên tiếp nối cảm xúc video + 1 câu hỏi nhỏ mở bình luận, không spam ký tự hay lời kêu gọi câu kéo lộ liễu.
  4. **Hashtag phân tầng (`3–5 hashtag` gọn sạch)**:
     - 1–2 hashtag chủ đề/chiến dịch (chỉ dùng tag chiến dịch đúng chính tả brief, ví dụ `#SampleCampaign` `#SampleBrand`).
     - 1–2 hashtag ngách đối tượng (`#SinhVienVietNam`, `#ThoiQuenMoiNgay`).
     - 0–1 hashtag định dạng (`#TikTokStory` hoặc bỏ qua nếu không cần — tránh spam `#fyp #viral #xuhuong` vô nghĩa).
- **Template chuẩn `publishing-suggestions.md`**:
  ```markdown
  # Gợi Ý Đăng Tải & TikTok SEO — <project_id>
  > **Lưu ý**: Studio chỉ đề xuất nội dung; **KHÔNG tự động đăng lên TikTok**.
  ## 1. Từ khóa SEO mục tiêu (4 bề mặt)
  ## 2. Đề xuất Tiêu đề bìa / Thumbnail
  - Frame đề xuất: `<timestamp>` (lý do chọn: biểu cảm/hình ảnh rõ, không nhòe, chữ nằm trong safe zone)
  - Chữ bìa ngắn (≤ 6 từ): `...`
  ## 3. Đề xuất Caption TikTok (3 phương án: Gần gũi / Ngắn gọn / Khơi bình luận)
  ## 4. Bộ Hashtag đề xuất (3–5 tag phân tầng)
  ## 5. Gợi ý A/B kiểm chứng thực tế sau đăng (từ `hook-candidates.json`)
  ```

### 3. Quy trình từng bước
1. Trích xuất 1 từ khóa chính + 2–3 từ khóa phụ đúng chính tả tiếng Việt từ `production-brief.md` và `script-final.md`.
2. Kiểm tra đồng bộ giữa từ khóa trong kịch bản, `on-screen-text.json` và caption.
3. Soạn 3 phương án caption (80–180 ký tự) tự nhiên như sinh viên viết, không sáo rỗng, không bịa ưu đãi.
4. Đề xuất 3–5 hashtag phân tầng sạch sẽ và 1 mốc frame thumbnail sắc nét (ưu tiên khoảnh khắc rõ chủ thể trong 3 giây đầu hoặc khoảnh khắc payoff).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Caption 80–180 ký tự tự nhiên đúng dấu tiếng Việt; 3–5 hashtag hợp lệ đúng chính tả thương hiệu; có mốc timestamp thumbnail rõ ràng; không cam kết lên xu hướng; có ghi chú rõ không tự đăng bài.

### 5. Edge Cases & Guardrails
- **Không bịa lượng view hashtag**: Chỉ chọn hashtag theo mức độ liên quan ngữ nghĩa và brief — không ghi *"hashtag đang đạt 120M view"* nếu không có dữ liệu trực tiếp được xác minh.

### 6. Ví dụ thực tế Việt Nam
- **Gói SEO mẫu cho Sample Campaign 12s**:
  - *Caption gợi ý*: `"Mỗi ngày chỉ cần vài giây nhỏ để nuôi một thói quen tích cực cùng Sample Campaign. Hôm nay mấy bạn đã ghé thăm chú heo của mình chưa?"` (137 ký tự)
  - *Hashtags (4)*: `#SampleCampaign #SampleBrand #ThoiQuenMoiNgay #SinhVienVietNam`
  - *Thumbnail*: Frame tại `00:01.800` (đồng xu vàng tỏa sáng trên nền hồng phấn + tiêu đề *"Chỉ vài giây mỗi ngày"*).

---

## Sub-skill: `performance-analysis`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Phân tích khách quan dữ liệu hiệu suất video **sau khi người dùng tự đăng và cung cấp số liệu thật từ TikTok Analytics**, rút ra nguyên nhân gốc (hook, giữ chân giữa video hay CTA) và ghi bài học thực tế vào `studio/memory/performance-history.json` cho các video tiếp theo.
- **Kích hoạt**: **CHỈ** kích hoạt ở Phase 9 (`/studio-learn`) khi người dùng cung cấp số liệu hiệu suất thật. Nếu chưa có số liệu thật, ghi trạng thái trung thực `NO_ANALYTICS_DATA_PROVIDED` và dừng gọn.

### 2. Input / Output & Schema
- **Inputs**: Số liệu thật do người dùng cung cấp (ví dụ: `views`, `avg_watch_time_sec`, `video_duration_sec`, `watched_full_video_pct`, `retention_2s_pct`, `retention_6s_pct`, `likes`, `comments`, `shares`, `saves`, cộng phản hồi bình luận thật nếu có) + `hook-candidates.json` + `retention-plan.json`.
- **Outputs**:
  - Cập nhật mục `Phân tích hiệu suất sau đăng` trong `projects/<id>/analysis/viral-strategy.md` (hoặc báo cáo học tập Phase 9).
  - Ghi nhận dữ liệu thật vào `studio/memory/performance-history.json` thông qua `memory-manager.mjs` (khi được người dùng xác nhận).
- **Khai báo bắt buộc khi CHƯA có dữ liệu sau đăng**:
  ```json
  {
    "status": "NO_ANALYTICS_DATA_PROVIDED",
    "reason": "Video chưa đăng hoặc người dùng chưa cung cấp số liệu TikTok Analytics thực tế.",
    "policy": "TUYỆT ĐỐI không giả lập dữ liệu Analytics và không ghi dữ liệu ước đoán vào studio/memory/performance-history.json.",
    "metrics_needed_when_available": [
      "views", "avg_watch_time_sec", "watched_full_video_pct",
      "retention_2s_pct", "retention_6s_pct", "likes", "comments", "shares", "saves"
    ]
  }
  ```

### 3. Quy trình từng bước
1. **Cổng kiểm chứng nguồn dữ liệu thật**: Kiểm tra số liệu có do người dùng trực tiếp cung cấp hay không. Nếu không có → xuất ngay khối `NO_ANALYTICS_DATA_PROVIDED` và **dừng** (không ước đoán, không mô phỏng).
2. **Chẩn đoán 3 vùng phễu trên dữ liệu thật**:
   - *Vùng Hook (0–3s)*: Đối chiếu tỷ lệ giữ chân 2s/3s với `hook-candidates.json` để xác định biến thể A hay B thắng (nếu có chạy A/B).
   - *Vùng Giữa video (3s → kết)*: Đối chiếu `avg_watch_time_sec / video_duration_sec` và các điểm rơi biểu đồ giữ chân (nếu người dùng chia sẻ) với `retention-plan.json` để tìm đoạn thực tế gây bỏ qua.
   - *Vùng Tương tác (Save / Share / Comment)*: Đánh giá CTA và mức độ đồng cảm của nội dung.
3. **Đề xuất tối ưu có bằng chứng cho video kế tiếp**: Đưa ra tối đa 3 thay đổi hành động được (ví dụ: rút ngắn cảnh 1 từ 3.5s xuống 2.2s, giữ kiểu câu mở đầu của Variant A).
4. **Cập nhật bộ nhớ an toàn**: Chỉ gọi `memory-manager.mjs record-feedback` khi số liệu là thật (tuyệt đối không truyền dữ liệu giả lập).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 0 số liệu tự bịa/giả lập; mọi kết luận chẩn đoán gắn trực tiếp với con số thật người dùng đưa vào; không cam kết kết quả chắc chắn cho video sau; khi thiếu dữ liệu thì ghi rõ `NO_ANALYTICS_DATA_PROVIDED`.

### 5. Edge Cases & Guardrails
- **Mẫu dữ liệu quá nhỏ (ví dụ mới đăng 1 giờ, < 200 views)**: Ghi rõ cảnh báo cỡ mẫu nhỏ, chưa đủ tin cậy thống kê để đổi toàn bộ phong cách kênh — chỉ ghi nhận sơ bộ, chờ sau 24–72 giờ.

### 6. Ví dụ thực tế Việt Nam
- Khi Creator chưa đăng bản demo `sample-brand-studio-12s`: `performance-analysis` ghi nhận rõ `status: "NO_ANALYTICS_DATA_PROVIDED"`, giữ sạch `studio/memory/performance-history.json` (0 dòng dữ liệu giả). Nếu sau này Creator đăng thật và cung cấp số liệu (ví dụ giữ chân 2s đạt tốt nhưng tụt mạnh ở giây thứ 7), agent mới đối chiếu đúng giây thứ 7 trong `retention-plan.json` để rút kinh nghiệm cho video tiếp theo.
