# Reference Module: Retention Optimization & Pattern Interrupts (`viral-strategy`)

Tài liệu chuyên sâu cho **Agent 03 (`viral-strategist`)** bao phủ 2 sub-skill giữ nhịp xuyên suốt video: **`retention-optimization`** và **`pattern-interrupt`**.

---

## Sub-skill: `retention-optimization`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Dự báo và triệt tiêu các điểm người xem dễ lướt bỏ (drop-off cliffs) xuyên suốt toàn bộ thời lượng video thông qua bản đồ rủi ro theo từng đoạn (`retention-plan.json`), thiết kế CTA không gây tụt người xem sớm và kiểm định nhịp giữ chân thực tế trên bản dựng thô (`rough-cut.mp4`).
- **Kích hoạt**: Ở **Phase 1–2** (lập `retention-plan.json` trước khi chốt kịch bản & storyboard) và **Phase 5** (đánh giá `rough-cut.mp4` cùng `film-director` và `quality-controller`).

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `hook-candidates.json`, `script-v1.md`/`script-final.md`, `style.json` (`rhythm.eventGapMedianSec`), và `previews/rough-cut.mp4` ở Phase 5.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/retention-plan.json`.
- **Schema chuẩn `retention-plan.json`**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "target_duration_sec": 12.0,
    "curiosity_loop": {
      "open_loop_sec": 0.5,
      "question_planted": "Vài giây mỗi ngày tích góp thành điều gì?",
      "payoff_sec": 8.5,
      "payoff_honesty_check": "PASS — payoff khớp đúng thông điệp tích cực của brief"
    },
    "segments": [
      {
        "segment_id": "SEG-01",
        "start_sec": 0.0,
        "end_sec": 3.0,
        "role": "Hook 3 giây đầu",
        "skip_risk": "HIGH",
        "boredom_or_dropoff_triggers": [
          "Mở đầu quá chậm >0.8s mới có chữ hoặc chuyển động",
          "Câu chữ nghe giống quảng cáo khô cứng"
        ],
        "mitigation_actions": [
          "Đồng xu vàng rơi + thẻ 3D bật nảy ngay frame 6–18",
          "Headline ngắn 5 từ đặt rõ trong vùng an toàn trên"
        ],
        "pattern_interrupts": [
          { "timestamp_sec": 1.6, "type": "visual", "mechanism": "Hào quang sáng + chữ nhấn thứ hai bật nhịp" }
        ]
      }
    ],
    "cta_design": {
      "timestamp_sec": 9.4,
      "style": "Soft organic CTA hòa vào payoff",
      "copy": "Bắt đầu thói quen nhỏ hôm nay cùng Sample Campaign nhé",
      "anti_dropoff_rule": "Không ngắt nhịp đột ngột bằng khẩu hiệu 'Tải ngay kẻo lỡ'; giữ visual ấm áp nối liền cảnh 3."
    },
    "rough_cut_review_notes": []
  }
  ```

### 3. Quy trình từng bước
1. **Chia trục thời gian thành các đoạn nối tiếp phủ kín 100% video**:
   - Video `10–15s`: chia thành `4` đoạn (`0–3s`, `3–6s`, `6–9.5s`, `9.5–12/15s`).
   - Video `30–60s`: chia đoạn `3–6s` theo từng beat nội dung (`Hook`, `Setup`, `Escalation 1`, `Turn/Reveal`, `Payoff`, `CTA`).
2. **Chẩn đoán 5 tác nhân gây nhàm chán phổ biến nhất trên TikTok Việt Nam**:
   - *Dead Air / Static Frame > 1.5s*: Khung hình đứng yên không đổi góc máy, không đổi chữ, không hiệu ứng vi mô.
   - *Monologue Feature-Listing*: Đọc liệt kê 3–4 tính năng liên tiếp kiểu bài giới thiệu sản phẩm.
   - *Delayed Payoff*: Nói vòng vo quá lâu ở giây `3–8s` chưa đi vào trọng tâm.
   - *Visual-Verbal Disconnect*: Lời nói một đằng nhưng hình ảnh không minh họa hay đẩy cảm xúc theo.
   - *Telegraphed CTA Cliff*: Nói câu *"Vậy tóm lại..."* hoặc *"Cuối cùng mọi người nhớ bấm..."* quá sớm khiến khán giả biết sắp hết video và lướt luôn.
3. **Gán `skip_risk` (`LOW` | `MEDIUM` | `HIGH`) và biện pháp giảm thiểu cụ thể** cho từng đoạn, chuyển trực tiếp sang `creative-writer` và `film-director`.
4. **Thiết kế CTA giữ chân (Seamless CTA)**: Lồng CTA ngay trong hơi thở cuối của Payoff (dài `2.0–3.0s`), tự nhiên như một lời gợi ý thân thiện hoặc câu hỏi mở khơi bình luận.
5. **Thẩm định bản dựng thô (Phase 5)**: Đối chiếu `rough-cut.mp4` với `retention-plan.json`, chỉ đích danh các đoạn có cảm giác chùng nhịp (kèm timestamp bắt đầu–kết thúc) gửi `executive-producer`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Các đoạn nối tiếp nhau không bỏ sót giây nào (`0.0s → target_duration_sec`); mọi đoạn có `skip_risk`, `boredom_or_dropoff_triggers[]`, `mitigation_actions[]` và `pattern_interrupts[]`; khoảng cách tối đa giữa 2 biến đổi thị giác/âm thanh `<= 3.5–4.0s`; CTA không gây hẫng và không hứa ưu đãi giả.

### 5. Edge Cases & Guardrails
- **Video giải thích sâu hoặc kể chuyện cảm xúc**: Không cắt giật điên cuồng làm vỡ cảm xúc — dùng *soft pattern interrupts* (đổi nhịp giọng, zoom chậm 4%, đổi ánh sáng ấm, chèn từ khóa nhấn nhẹ nhàng) thay vì hiệu ứng chớp giật.

### 6. Ví dụ thực tế Việt Nam
- Trong dự án **Sample Campaign 12s**, điểm nguy cơ tụt người xem lớn nhất rơi vào `00:03.000–00:06.200` (sau khi xem xong đồng xu mở đầu, người xem dễ lướt nếu cảnh 2 chỉ lặp lại chữ cũ). `retention-plan.json` đặt ngay 2 biện pháp: (1) đổi hướng chuyển cảnh `slide` sang thẻ tiến trình nuôi heo tăng mượt tại `00:03.200`, và (2) chèn điểm nhấn thị giác tăng mốc tích lũy tại `00:04.600` để mắt luôn bị dẫn về phía trước.

---

## Sub-skill: `pattern-interrupt`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Cung cấp danh mục thủ pháp "ngắt nhịp chú ý có chủ đích" (pattern interrupt) phân tầng theo 3 kênh (**Thị giác — Âm thanh — Biên tập/Kể chuyện**) giúp làm mới sự tập trung của người xem mỗi `2.0–4.0 giây` mà không rơi vào lạm dụng hiệu ứng rẻ tiền.
- **Kích hoạt**: Khi hoàn thiện `retention-plan.json`, khi hỗ trợ `creative-writer` & `film-director` cứu các đoạn `skip_risk: "HIGH"|"MEDIUM"`, và khi sửa bản dựng bị đánh giá đều đều ở Phase 5/7.

### 2. Input / Output & Schema
- **Inputs**: `retention-plan.json`, `style.json` (`rhythm.eventTimestampsSec`, `eventGapMedianSec`), `VIDEO_STYLE_GUIDE.md` (chống lạm dụng hiệu ứng).
- **Output**: Danh sách `pattern_interrupts[]` gắn timestamp chính xác trong `projects/<id>/analysis/retention-plan.json`.
- **Kho 3 nhóm Pattern Interrupt tinh tế (chuẩn `VIDEO_STYLE_GUIDE.md`)**:
  1. **Thị giác (Visual Interrupts)**:
     - Đổi cỡ cảnh (`MCU → CU` hoặc `MCU → ECU` cận tay/đạo cụ).
     - Chèn B-roll minh họa đúng từ khóa trong `1.2–2.2s`.
     - Xuất hiện thẻ đồ họa chiều sâu 3D (`DepthCard3D`) hoặc chỉ số tiến trình tăng mượt (`SPRING_PRESETS`).
     - Kinetic keyword pop: nhấn đúng 1–2 từ khóa đắt giá bằng màu nhấn thương hiệu (`#7754EA` / `#F5B82E` hoặc `#E78844`).
  2. **Âm thanh (Audio Interrupts — khi dự án có audio/SFX hợp lệ)**:
     - Micro-SFX đúng frame hành động (pop nhẹ, coin drop, soft whoosh — không dùng còi hơi/tiếng vỡ ồn ào).
     - Nhịp ngắt nhạc nền ngắn `0.2–0.35s` trước câu chốt hài hước hoặc điểm nhấn.
     - Đổi cao độ/tốc độ giọng đọc tự nhiên ở câu chuyển ý.
  3. **Biên tập & Kể chuyện (Editorial / Narrative Interrupts)**:
     - Cú rẽ nhẹ kỳ vọng (mini-twist đời thường: tưởng tốn nhiều tiền nhưng hóa ra chỉ vài giây).
     - Gọi lại hình ảnh mở đầu (callback) ở giây cuối tạo cảm giác khép vòng tròn trịa.
     - Chuyển từ câu hỏi sang hành động trực quan ngay lập tức.

### 3. Quy trình từng bước
1. **Đối chiếu nhịp từ `style.json`**: Nếu video mẫu có `eventGapMedianSec = 2.4s`, phân bổ pattern interrupt bám sát dải `2.0–3.2s` để giữ năng lượng tương đồng.
2. **Luân phiên kênh kích thích (Channel Alternation)**: Tránh lặp cùng 1 thủ pháp 3 lần liên tiếp; ví dụ `1.6s` dùng visual highlight → `3.2s` dùng đổi cảnh + SFX coin drop → `5.8s` dùng chuyển trạng thái tiến trình → `8.5s` dùng callback mở đầu.
3. **Kiểm tra độ "sạch" (Anti-Clutter Gate)**: Mỗi khung hình tại thời điểm interrupt chỉ có **1 biến đổi chính**; tuyệt đối không cho chữ bay từ 4 góc cùng lúc hay đổi 5 kiểu transition khác nhau (vi phạm `VIDEO_STYLE_GUIDE.md:90`).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Mọi đoạn có `skip_risk >= MEDIUM` đều có ít nhất 1 pattern interrupt cụ thể có lý do rõ ràng; khoảng cách giữa các interrupt không vượt quá `4.0s`; 100% thủ pháp tương thích với tài nguyên thực tế của dự án (không đặt SFX/B-roll giả nếu dự án không có nguồn).

### 5. Edge Cases & Guardrails
- **Dự án không có âm thanh (`hasAudio: false`)**: Chuyển toàn bộ nhịp interrupt sang kênh **Thị giác + Biên tập**, ưu tiên biến đổi bố cục, thẻ 3D, ánh sáng và kinetic typography rõ nét.

### 6. Ví dụ thực tế Việt Nam
- Trong video sinh viên 30s của Creator: `00:02.000` (cận cảnh hóa đơn + cắt nhanh sang góc `MCU`), `00:05.500` (ngắt nhạc `0.25s` ở câu tự trào *"Tới ngày 25 là bắt đầu ăn mì gói sống qua ngày"*), `00:09.000` (B-roll tay viết sổ tay), `00:14.000` (thẻ chữ 3 mốc ngân sách tông `#329D87` bật nhẹ bên phải vùng an toàn), `00:22.000` (quay lại góc `CU` chia sẻ thật lòng).
