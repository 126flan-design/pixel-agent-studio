# Reference Module: Independent Content Review, Creative Critique, Brand Compliance & Retention Risk Audit (`quality-control`)

Tài liệu chuyên sâu cho **Agent 08 (`quality-controller`)** bao phủ 4 sub-skill kiểm định nội dung, thương hiệu và giữ chân khán giả: **`independent-content-review`**, **`creative-critique`**, **`brand-compliance`**, và **`retention-risk-analysis`**.

---

## Sub-skill: `independent-content-review`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Kiểm tra độc lập mức độ trung thành với brief gốc, tính chính xác sự thật (fact-checking), tính minh bạch nguồn thông tin và chống mọi biểu hiện đồng thuận dễ dãi (rubber-stamping) hay bịa đặt dữ liệu trong kịch bản và thành phẩm video.
- **Kích hoạt**: Ở Phase 2 (soát kịch bản & thông tin trước khi sản xuất), Phase 5 (soát bản dựng thô) và Phase 7 (kiểm duyệt độc lập trước bàn giao).

### 2. Input / Output & Schema
- **Inputs**: `brief/production-brief.md`, `scripts/{script-final.md,on-screen-text.json,voiceover-script.txt}`, `storyboard/storyboard.json`, `analysis/asset-manifest.json`, và `studio/brands/<brand-id>.{json,md}`.
- **Outputs**: Mục đối chiếu brief/sự thật trong `projects/<project-id>/reviews/qa-report.md`, điểm tiêu chí `storytelling_content` (15) & `brand_brief_compliance` (10) trong `quality-score.json`, và lỗi liên quan trong `revision-requests.json`.

### 3. Quy trình từng bước
1. **Lập bảng đối chiếu Brief-to-Product (Claim Audit)**:
   - Bóc tách từng yêu cầu bắt buộc từ `production-brief.md` (mục tiêu truyền thông, đối tượng người xem, thời lượng, thông điệp cốt lõi, CTA, danh sách cấm).
   - So sánh trực tiếp với từng câu thoại, chữ hiển thị trên màn hình và cảnh hình trong thành phẩm.
2. **Săn tìm thông tin chưa kiểm chứng & dữ liệu tự bịa**:
   - Đánh dấu ngay lỗi **`WRONG_PROMO_OR_FACT`** (`BLOCKING`) nếu phát hiện: (a) con số khuyến mãi, hoàn tiền, thể lệ ưu đãi không có trong brief; (b) số tiền quyên góp/thống kê cộng đồng bịa đặt; (c) thành tích hoặc trải nghiệm cá nhân do agent tự sáng tác thay cho Creator; (d) cam kết "chắc chắn viral" hay số liệu TikTok Analytics giả.
3. **Kiểm tra rò rỉ dữ liệu cá nhân (`PII_LEAK`) & quyền tài nguyên (`UNAUTHORIZED_ASSET`)**:
   - Soát văn bản và hình ảnh xem có lộ số điện thoại, số tài khoản ngân hàng, CCCD, địa chỉ nhà hay email riêng không được phép công khai.
   - Đối chiếu `asset-manifest.json` bảo đảm 0 tài nguyên `unknown_restricted` được sử dụng.
4. **Phân tách rạch ròi Kiểm tra kỹ thuật (`technical`) vs Đánh giá chủ quan (`subjective`)**:
   - Ghi nhãn rõ `method` cho từng tiêu chí trong `quality-score.json` kèm `rationale` chỉ thẳng bằng chứng (số dòng kịch bản, timestamp, số đo) — không bao giờ viết nhận xét mơ hồ kiểu *"nhìn chung khá ổn"*.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 100% yêu cầu bắt buộc trong `production-brief.md` đều có bằng chứng đối chiếu Đạt/Chưa đạt.
- [ ] 0 thông tin ưu đãi/thống kê/thành tích cá nhân chưa được xác minh.
- [ ] 0 dấu hiệu đồng thuận tự động: mọi điểm số đều kèm bằng chứng kiểm chứng độc lập.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Xung đột với `executive-producer` hoặc `creative-writer` về lỗi sự thật**: Giữ vững quyền phủ quyết độc lập; nếu thông tin không có nguồn xác minh trong brief hoặc từ người dùng, bắt buộc yêu cầu chỉnh sửa hoặc xác nhận lại từ người dùng (`WAITING_FOR_USER`).

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi duyệt kịch bản Sample Campaign mà `creative-writer` lỡ viết *"Mỗi ngày nuôi Sample Mascot sẽ được tặng ngay voucher 100.000đ"* trong khi brief không hề có ưu đãi đó: `independent-content-review` lập tức gắn cờ `WRONG_PROMO_OR_FACT` (`BLOCKING`, `responsible_agent: "creative-writer"`), yêu cầu gỡ bỏ ưu đãi không có thật và giữ thông điệp tích cực đúng brief.

---

## Sub-skill: `creative-critique`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Phản biện độc lập chất lượng sáng tạo của video — đánh giá mạch kể chuyện, cao trào cảm xúc, độ tự nhiên của lời thoại tiếng Việt (tránh văn quảng cáo sáo rỗng) và sức thuyết phục của CTA — bằng góp ý mang tính xây dựng, cụ thể đến từng cảnh/timestamp.
- **Kích hoạt**: Ở Phase 2 (phản biện kịch bản), Phase 5 (phản biện `rough-cut.mp4`) và Phase 7 (chấm tiêu chí `storytelling_content` 15 điểm & `cta` 5 điểm).

### 2. Input / Output & Schema
- **Inputs**: `scripts/script-final.md`, `storyboard/storyboard.json`, ảnh khung hình trích xuất từ `technical-video-qa.py`, và `studio/memory/creative-preferences.md`.
- **Outputs**: Mục phản biện sáng tạo trong `qa-report.md`, điểm `storytelling_content` (15) & `cta` (5) trong `quality-score.json`, và các `MAJOR`/`MINOR` issues hành động được trong `revision-requests.json`.

### 3. Quy trình từng bước
1. **Đánh giá cấu trúc kể chuyện (`storytelling_content` — 15 điểm)**:
   - Kiểm tra xem video có mở bài rõ ràng, phát triển logic, cao trào/điểm chạm cảm xúc và kết thúc tròn trịa hay không (tránh liệt kê rời rạc kiểu slide thuyết trình).
   - Đánh giá giọng điệu tiếng Việt: có trẻ trung, tự nhiên, gần gũi sinh viên Việt Nam hay bị sặc mùi quảng cáo công nghiệp (*"tuyệt vời ông mặt trời"*, *"đừng bỏ lỡ cơ hội vàng duy nhất"*).
2. **Đánh giá mức độ hài hòa Hình ảnh – Lời thoại – Cảm xúc**:
   - Hình ảnh trên màn hình có thật sự minh họa và khuếch đại câu thoại hay chỉ lặp lại y hệt chữ khô khan?
3. **Đánh giá lời kêu gọi hành động (`cta` — 5 điểm)**:
   - CTA ở cuối video có rõ ràng, tự nhiên, gắn liền với cảm xúc vừa xây dựng và chỉ kêu gọi **1 hành động trọng tâm** (tránh nhồi 4 yêu cầu cùng lúc: like + share + comment + tải app + click link).
4. **Nguyên tắc Phản biện Hành động được (Actionable Critique)**:
   - Không bao giờ chỉ chê *"cảnh 2 hơi chán"*. Mọi góp ý phải chỉ rõ timestamp (`00:03.200–00:06.100`), lý do cụ thể, `responsible_agent`, `fix_instructions` cụ thể và `verification_condition` đo được.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Chấm điểm trung thực `storytelling_content` (`/15`) và `cta` (`/5`) với lý do cụ thể (`method: "subjective"`).
- [ ] Phát hiện và yêu cầu sửa mọi câu chữ sáo rỗng, gượng gạo hoặc thiếu mạch nối cảm xúc.
- [ ] Không bao giờ nâng điểm sáng tạo cho đủ `>= 95` nếu nội dung còn rời rạc hoặc mờ nhạt.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Tránh áp đặt khẩu vị cá nhân trái ngược brief**: Luôn cân chỉnh phản biện sáng tạo theo đúng tệp khán giả mục tiêu (sinh viên Việt Nam / chiến dịch cộng đồng) và `creative-preferences.md` của người dùng.

### 6. Ví dụ thực tế TikTok Việt Nam
- Ở bản dựng thô của video Sample Campaign 12s, cảnh 4 kết thúc bằng câu cụt lủn *"Tải app Sample Brand ngay"* thiếu ấm áp: `creative-critique` chấm `cta: 3/5`, tạo `QA-004` (`MINOR`, `00:09.200–00:12.000`, `responsible_agent: "creative-writer"`) đề xuất đổi sang *"Mở Sample Brand nuôi Sample Mascot mỗi ngày — một chạm nhỏ, ấm lòng lớn!"* để nối liền mạch cảm xúc nhân văn của 3 cảnh trước.

---

## Sub-skill: `brand-compliance`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Kiểm toán toàn diện sự tuân thủ nhận diện, thông điệp, quy tắc cấm và tài nguyên thương hiệu dựa trên hồ sơ cô lập trong `studio/brands/<brand-id>.{json,md}`, xuất báo cáo độc lập `brand-compliance-report.md` và kích hoạt phủ quyết `WRONG_BRAND_INFO` / `MISSING_MANDATORY_ASSET` / `UNAUTHORIZED_ASSET` khi vi phạm.
- **Kích hoạt**: Bắt buộc ở mọi dự án (Phase 2 & Phase 7), đặc biệt nghiêm ngặt với chiến dịch thương hiệu như **Sample Campaign**.

### 2. Input / Output & Schema
- **Inputs**: `studio/brands/<brand-id>.{json,md}` (`creator-default` hoặc `sample-brand`), `brief/production-brief.md`, `analysis/{asset-manifest.json,color-palette.json,typography.json}`, `scripts/script-final.md`, và ảnh frame trích xuất thực tế.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/reviews/brand-compliance-report.md`
  - Điểm tiêu chí `brand_brief_compliance` (`/10`, `method: "technical"`) trong `quality-score.json`.

### 3. Quy trình từng bước
1. **Kiểm tra cô lập thương hiệu (Zero Cross-Brand Leakage)**:
   - Xác minh đúng hồ sơ:
     - **Kênh Creator (`creator-default`)**: `#8664ED`, `#329D87`, `#E78844`, `#E6D9F7`, `Be Vietnam Pro` + `Montserrat`; không rò màu thương hiệu mẫu `#7754EA`.
     - **Chiến dịch Sample Campaign (`sample-brand`)**: `#7754EA`, `#4F36B5`, `#FCE4F1`, `#FFFFFF`, `#F5B82E`; không rò màu kênh cá nhân làm sai nhận diện chiến dịch.
2. **Kiểm toán đủ 10 quy tắc chiến dịch thương hiệu / Sample Mascot (khi `brand_id === "sample-brand"`)**:
   1. Không nhắc tên đối thủ cạnh tranh nếu brief không yêu cầu.
   2. Không lồng ghép thông tin chủ đề ngoài brief / lập trình / kỹ thuật khi không liên quan đến chiến dịch.
   3. Không tự bịa nội dung ưu đãi, voucher, hay tỷ lệ quy đổi/số tiền quyên góp.
   4. Không chỉnh sửa, kéo méo hay đổi màu logo chính thức của thương hiệu.
   5. Không vẽ giao diện ứng dụng giả (fake app UI) khi mô tả thao tác thật.
   6. Giữ tông màu thương hiệu–trắng sạch sáng, cảm xúc tích cực, gần gũi sinh viên.
   7. Đúng chính tả thương hiệu: **`Sample Brand`** (hai chữ `M` hoa), **`Sample Mascot`** (viết chuẩn dấu).
   8. Không dùng tài nguyên chưa có quyền sử dụng (`UNAUTHORIZED_ASSET`).
   9. Không lộ thông tin cá nhân/số tài khoản/ví thật (`PII_LEAK`).
   10. Đủ mọi tài nguyên bắt buộc theo brief (`MISSING_MANDATORY_ASSET`).
3. **Đối chiếu trực quan trên ảnh PNG đã trích xuất**: Mở PNG bằng `view_file` để kiểm tra màu nền, màu chữ nhấn, logo, và nội dung text hiển thị thật sự khớp 100% báo cáo.
4. **Xuất `brand-compliance-report.md`** dạng bảng kiểm từng quy tắc (`PASS` / `FAIL` / `NOT APPLICABLE`) kèm bằng chứng.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `brand-compliance-report.md` kiểm đủ từng mục quy tắc trong `studio/brands/<brand-id>.json`.
- [ ] Bất kỳ sai lệch tên thương hiệu (`sample-brand`/`sample-brand` sai chuẩn trong tiêu đề), sai bảng màu chủ đạo, hay nhắc đối thủ/nội dung lạc đề đều kích hoạt `WRONG_BRAND_INFO` (`BLOCKING`).
- [ ] Kiểm tra 100% `usage_rights` trong `asset-manifest.json` không có `unknown_restricted` lọt vào thành phẩm.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Hồ sơ thương hiệu mới chưa có trong `studio/brands/`**: Đối chiếu dựa trên `production-brief.md` + `studio/brands/brand-template.json`, ghi rõ các mục nào đã xác minh và mục nào cần người dùng xác nhận bổ sung.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi kiểm duyệt dự án Sample Campaign: `brand-compliance-report.md` xác nhận 10/10 quy tắc đạt chuẩn — màu `#7754EA/#4F36B5/#FFF6FA/#F5B82E` nhất quán trên toàn bộ 4 cảnh qua ảnh `qa-contact-sheet.jpg`, chữ `Sample Brand` và `Sample Mascot` đúng chuẩn 100%, 0 nhắc đối thủ, 0 không nêu chủ đề ngoài brief, 0 ưu đãi bịa đặt, 0 giao diện app giả → chấm `brand_brief_compliance: 10/10`.

---

## Sub-skill: `retention-risk-analysis`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Phát hiện sớm mọi điểm gây mất chú ý và rớt người xem (drop-off risks) trên trục thời gian video — đặc biệt là **3 giây đầu tiên**, các đoạn đứng hình/nói đều kéo dài `> 3.5s`, khoảng lặng chết và nhịp chuyển cảnh lê thê — để chấm điểm `hook_first_3s` (15), `retention_potential` (15), và `pacing_transitions` (10).
- **Kích hoạt**: Ở Phase 5 (`rough-cut.mp4`) và Phase 7 (`preview-v*.mp4` / `final.mp4`).

### 2. Input / Output & Schema
- **Inputs**: `analysis/retention-plan.json`, `timeline/timeline.json`, `reviews/technical-verification.json` (số liệu `freezedetect`, `blackdetect`, `shots`), và ảnh `qa-contact-sheet.jpg` + chuỗi frame 0–3s.
- **Outputs**: Mục phân tích rủi ro giữ chân trong `qa-report.md`, điểm `hook_first_3s` (`/15`), `retention_potential` (`/15`), `pacing_transitions` (`/10`) trong `quality-score.json`, và các lỗi timestamp cụ thể trong `revision-requests.json`.

### 3. Quy trình từng bước
1. **Kiểm định khắt khe 3 giây đầu (`00:00.000–00:03.000` — `hook_first_3s` / 15 điểm)**:
   - Kiểm tra frame tại `0.0s`, `0.5s`, `1.0s`, `2.0s`, `3.0s` bằng `view_file`.
   - Trừ điểm nặng nếu: frame đầu tối đen/trống; mất `> 0.5s` mới xuất hiện chữ hoặc chủ thể; câu Hook quá dài khó đọc trong 2.5 giây; hoặc không tạo được sự tò mò/cảm xúc ngay lập tức.
2. **Đo mật độ biến cố thị giác & vùng chết (`retention_potential` — 15 điểm)**:
   - Kiểm tra xem có phân đoạn nào đứng yên không đổi cảnh/không có chuyển động nổi bật kéo dài `> 3.5–4.0s` hay không (kết hợp báo cáo `freezedetect` từ `technical-video-qa.py`).
   - Kiểm tra sự cân đối giữa thời lượng đọc chữ và thời lượng hiển thị cảnh (quá chậm gây chán, quá nhanh gây ức chế vì đọc không kịp).
3. **Đánh giá nhịp dựng & chuyển cảnh (`pacing_transitions` — 10 điểm)**:
   - Kiểm tra độ mượt chuyển cảnh qua frame trước–giữa–sau cut: có bị khựng, đè chữ 2 cảnh lên nhau, hay dùng quá nhiều kiểu hiệu ứng hỗn tạp không?
4. **Lập bảng Rủi ro theo giây (Second-by-Second Drop-Off Map)**:
   - Đánh dấu các mốc rủi ro `HIGH` / `MEDIUM` kèm nguyên nhân cụ thể (ví dụ `00:05.500–00:08.500: bố cục tĩnh kéo dài 3.0s không có điểm nhấn mới`) để `video-editor` thêm pattern interrupt chính xác.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Đã kiểm tra trực quan chuỗi frame 0–3s (tối thiểu 4 mốc trong 3 giây đầu) bằng `view_file`.
- [ ] Không có khung hình đứng yên hoàn toàn `>= 1.5s` (`freezedetect`) hoặc khoảng đen ngoài ý muốn `>= 0.1s` (`blackdetect`).
- [ ] Không có tuyên bố bịa đặt về tỷ lệ giữ chân TikTok Analytics thật (chỉ đánh giá tiềm năng giữ chân theo cấu trúc kỹ thuật–sáng tạo).

### 5. Xử lý lỗi & Rào chắn an toàn
- **Phân biệt nhịp lắng cảm xúc có chủ đích với nhịp chết**: Nếu kịch bản cố tình chừa `0.8–1.2s` lắng đọng tại cao trào cảm xúc kèm zoom chậm `getCameraDrift`, không gắn lỗi nhầm là đứng hình; chỉ phạt khi khung hình đứng cứng vô nghĩa hoặc thiếu tín hiệu thị giác.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi kiểm tra `preview-v1.mp4` 12 giây, `retention-risk-analysis` thấy cảnh 1 (`00:00.000–00:00.800`) chỉ hiện nền màu thương hiệu trơn đợi 24 frames mới bật tiêu đề và nhân vật → lập tức tạo lỗi `QA-003` (`MAJOR`, `00:00.000–00:00.800`, `responsible_agent: "video-editor"`) yêu cầu đưa nhân vật `PixelMascot` và dòng hook vào ngay từ frame `0–6` để cứu tỷ lệ giữ chân 3 giây đầu.
