# Reference Module: Viral Hooks & Curiosity Gap Engine (`viral-strategy`)

Tài liệu chuyên sâu cho **Agent 03 (`viral-strategist`)** bao phủ 2 sub-skill quyết định tỷ lệ giữ chân 3 giây đầu: **`viral-hook-generation`** và **`curiosity-gap`**.

---

## Sub-skill: `viral-hook-generation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế hệ thống ứng viên mở đầu 0–3 giây đồng bộ 3 kênh (**Lời thoại + Chuyển động hình ảnh + Chữ hiển thị trên màn hình**) và thực thi đầy đủ định mức bắt buộc của §V: **≥ 5 hướng nội dung** (khi chưa chốt concept), **10 hook đa dạng**, **lọc Top 3 kèm ưu/nhược điểm cụ thể**, và **đề xuất phương án A/B testing hook**.
- **Kích hoạt**: Ở Phase 1–2 của mọi dự án TikTok (`/studio-viral`, `/studio-idea`, `/studio-auto`) hoặc khi `quality-controller` chấm mục `hook_first_3s` thấp cần làm lại 3 giây đầu.

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `audience-insight.md`, `trend-report.md`, `studio/brands/<brand-id>.json`, `VIDEO_STYLE_GUIDE.md`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/analysis/hook-candidates.json`
  - Phần `>= 5 Hướng nội dung` trong `projects/<project-id>/analysis/viral-strategy.md`.
- **Schema chuẩn `hook-candidates.json`**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "brand_id": "sample-brand",
    "total_candidates": 10,
    "hooks": [
      {
        "hook_id": "H01",
        "archetype": "Specific Micro-Moment",
        "verbal_hook": "Chỉ vài giây mỗi ngày, bạn đã làm điều này chưa?",
        "visual_hook": "Đồng xu vàng rơi xoay chậm vào thẻ 3D hồng phấn có hào quang mềm.",
        "on_screen_text": "Chỉ vài giây mỗi ngày",
        "target_emotion": "Tò mò tích cực, gần gũi",
        "brand_safe": true,
        "pros": ["Gọn dưới 8 từ, đọc xong ngay trong 1.5s đầu", "Khớp trực tiếp hình ảnh đồng xu rơi"],
        "cons": ["Độ bất ngờ trung bình nếu hình ảnh không đủ nổi bật ở 0.5s đầu"]
      }
    ],
    "top_3_selected": [
      {
        "rank": 1,
        "hook_id": "H01",
        "why_selected": "Cân bằng tốt nhất giữa độ gọn 12s, cảm xúc tích cực và an toàn thương hiệu Sample Brand.",
        "pros": ["..."],
        "cons": ["..."]
      }
    ],
    "ab_test_plan": {
      "test_id": "AB-HOOK-01",
      "isolated_variable": "Câu mở đầu (verbal + headline text); giữ nguyên hình ảnh đồng xu rơi 0–3s",
      "variant_a": { "hook_id": "H01", "hypothesis": "Nhấn sự đơn giản 'chỉ vài giây' giảm rào cản tâm lý." },
      "variant_b": { "hook_id": "H04", "hypothesis": "Nhấn kết quả trực quan 'nhìn Sample Mascot lớn dần' tăng độ tò mò thị giác." },
      "evaluation_metric": "Tỷ lệ giữ chân tại mốc 2s và 6s khi người dùng đăng thử nghiệm thực tế (không giả lập)."
    }
  }
  ```

### 3. Quy trình từng bước
1. **Kiểm tra định mức ≥ 5 hướng nội dung**: Nếu brief chưa khóa 1 concept duy nhất, xây dựng ít nhất **5 hướng nội dung tách biệt** về tiền đề, cảm xúc chủ đạo, độ khó sản xuất và mức độ phù hợp thương hiệu trong `viral-strategy.md`.
2. **Sinh đủ 10 hook theo 10 nhóm tâm lý khác nhau (10 Hook Archetypes)** để tránh lặp ý:
   1. *Relatable Confession* (Thú nhận đời thường sinh viên)
   2. *Contrarian Myth-Bust* (Phá vỡ định kiến nhẹ nhàng — không gây hấn)
   3. *Specific Micro-Moment* (Khoảnh khắc nhỏ cụ thể 3–5 giây)
   4. *Direct Visual Payoff* (Cho thấy ngay hình ảnh thú vị ở giây 0.5)
   5. *Question Loop* (Câu hỏi gần gũi kích hoạt phản xạ tự trả lời)
   6. *Numbered Constraint* (Con số cụ thể có thật từ brief — ví dụ *"3 giây"*, *"4 bước nhỏ"*, cấm bịa số liệu)
   7. *Before / After Tension* (Tương phản trước–sau thực tế)
   8. *Mini Challenge / Habit* (Rủ rê thử thói quen nhỏ)
   9. *Emotional Empathy* (Chạm cảm xúc ấm áp/tử tế)
   10. *Friendly Callout* (Gọi đúng bối cảnh khán giả: *"Mấy bạn sinh viên hay quên tiết kiệm ơi..."*)
3. **Đồng bộ 3 kênh trong 0–3 giây cho từng hook**:
   - *Verbal*: ≤ 12 âm tiết tiếng Việt nếu video 10–15s (đọc gọn trong 2–2.8s).
   - *Visual*: Hành động hoặc biến đổi đồ họa xảy ra ngay ở `0.0–0.8s` (không mở đầu màn hình trống).
   - *On-screen text*: ≤ 8 từ, tối đa 2 dòng, an toàn dấu tiếng Việt, dễ đọc trong safe zone.
4. **Sàng lọc Top 3 + phân tích ưu/nhược điểm thật**: Không viết ưu điểm kiểu xã giao; chỉ rõ rủi ro thật của từng hook (ví dụ cần quay biểu cảm tốt hay dễ bị quá nhanh với video 12s).
5. **Thiết kế cặp A/B Hook (`ab_test_plan`)**: Bắt buộc cô lập **duy nhất 1 biến thay đổi** (hoặc đổi lời mở đầu giữ nguyên hình, hoặc đổi hình mở đầu giữ nguyên lời) để khi người dùng đăng thật có thể rút kinh nghiệm rõ ràng.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: `hooks.length >= 10` (khi brief cho phép); `top_3_selected.length === 3`, mỗi hook trong Top 3 có tối thiểu 2 `pros` và 1 `cons` thực chất; `ab_test_plan` cô lập 1 biến rõ ràng; 100% hook `brand_safe: true`, không chứa ưu đãi bịa, không cam kết viral.

### 5. Edge Cases & Guardrails
- **Brief đã khóa sẵn 1 câu mở đầu bắt buộc từ thương hiệu**: Vẫn đề xuất biến thể về *visual hook* và *on-screen text* (10 biến thể trình bày 0–3s) để tối ưu độ giữ chân mà không phá vỡ câu khóa của khách hàng.
- **Cấm clickbait sai sự thật**: Loại bỏ ngay mọi hook kiểu *"Nhận ngay 500k miễn phí..."* hoặc *"Bí mật không ai nói..."* nếu nội dung video không có điều đó.

### 6. Ví dụ thực tế Việt Nam
- **Top 3 Hook cho Sample Campaign 12s**:
  - `#1 (H01 — Micro-Moment)`: *"Chỉ vài giây mỗi ngày — nuôi Sample Campaign lớn dần."* (Ưu: cực gọn cho 12s, tích cực, khớp trực tiếp cảnh xu rơi; Nhược: cần chuyển động xu + ánh sáng ở 0.5s đầu thật bắt mắt).
  - `#2 (H04 — Direct Visual Payoff)`: *"Nhìn những điều nhỏ bé tích góp từng ngày nè."* (Ưu: ấm áp, thân thiện giọng Creator; Nhược: hơi mềm nếu người xem đang lướt rất nhanh).
  - `#3 (H05 — Question Loop)`: *"5 giây mỗi ngày có tạo nên một thói quen tử tế?"* (Ưu: khơi gợi tò mò tự nhiên không phô trương; Nhược: câu dài hơn H01 khoảng 3 âm tiết).

---

## Sub-skill: `curiosity-gap`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xây dựng khoảng trống tò mò (open loop) tự nhiên, duy trì sự chú ý từ giây thứ 3 đến đoạn kết và **đóng vòng bằng payoff trung thực, xứng đáng** — tạo cảm giác thỏa mãn khiến người xem ở lại đến cuối video mà không hề bị lừa clickbait.
- **Kích hoạt**: Khi tinh chỉnh mạch dẫn từ Hook (0–3s) sang phần giữa (3–10s+) cho `hook-candidates.json` và `retention-plan.json`.

### 2. Input / Output & Schema
- **Inputs**: Top 3 hooks từ `hook-candidates.json`, `production-brief.md`, `audience-insight.md`.
- **Output**: Trường `curiosity_loop` trong `projects/<id>/analysis/retention-plan.json` (gồm `open_loop_sec`, `question_planted`, `micro_escalations[]`, `payoff_sec`, `payoff_honesty_check`).

### 3. Quy trình từng bước
1. **Đặt câu hỏi ngầm ở 0–3s (Open Loop)**: Khoảng trống tò mò phải nhỏ gọn và giải đáp được trọn vẹn trong thời lượng video (ví dụ video 12s chỉ mở đúng **1 vòng tò mò**; video 45s có thể mở 1 vòng chính + 1 vòng phụ ngắn).
2. **Tạo bước leo thang vi mô ở giữa video (Micro-Escalation)**: Không giải đáp hết ngay ở giây thứ 2, cũng không câu giờ vô nghĩa — mỗi 2–3 giây hé lộ thêm 1 mảnh hình ảnh/ý nghĩa tiến gần tới kết quả (ví dụ: xu rơi → thanh tiến trình tăng → Sample Mascot đầy dần).
3. **Đóng vòng trung thực ở cao trào (Honest Payoff)**: Kết quả cuối cùng PHẢI trả lời trực tiếp và xứng đáng với câu hỏi đã đặt ở 0–3s.
4. **Kiểm định chống Clickbait (Honesty Gate)**: Tự đặt câu hỏi: *"Nếu mình là sinh viên xem hết video này, mình có thấy bực vì bị lừa không?"* — nếu có dù chỉ 10% nghi ngờ, viết lại ngay vòng mở.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Mọi open loop đều có `payoff_sec` đóng vòng rõ ràng trước CTA; không phóng đại công dụng/ưu đãi; độ dài giữa mở vòng và đóng vòng hợp lý với thời lượng video (không lê thê).

### 5. Edge Cases & Guardrails
- **Video 10–15 giây**: Tuyệt đối không mở vòng tò mò phức tạp cần 30 giây giải thích; dùng *Visual Curiosity Gap* (thấy chuyển động mở đầu thú vị → muốn xem hình ảnh hoàn thiện cuối cùng).

### 6. Ví dụ thực tế Việt Nam
- **Vlog Creator 35s (mẹo chia chi tiêu sinh viên)**:
  - *Open Loop (`0–2.5s`)*: *"Từ ngày mình đổi đúng 1 thói quen nhỏ đầu tuần, cuối tháng không còn phải đếm từng tờ tiền lẻ nữa."*
  - *Micro-Escalation (`3–20s`)*: Loại trừ 2 cách ghi chép rườm rà trước đây hay bỏ cuộc → cho thấy cách chia 3 nhóm siêu gọn.
  - *Honest Payoff (`21–30s`)*: Minh họa nguyên tắc áp dụng ngay trong 1 phút mỗi tối Chủ nhật (dùng ví dụ minh họa rõ ràng là mẫu, không bịa số dư cá nhân).
