# Director Treatment — Định Hướng Đạo Diễn & Ngôn Ngữ Điện Ảnh

- **Project ID:** `{{project_id}}`
- **Phụ trách:** `film-director` (Agent 02)
- **Thương hiệu / Kênh (`brand_id`):** `{{brand_id}}`
- **Preset / Video mẫu tham chiếu:** `{{reference_style_path_or_none}}` *(chỉ học phong cách, không sao chép tài nguyên gốc)*
- **Thời lượng mục tiêu:** `{{target_duration_sec}}` giây (`9:16`, `1080×1920`, `30 FPS`)

---

## 1. Tầm Nhìn Đạo Diễn & Ngôn Ngữ Điện Ảnh (Cinematic Vision)

- **Ý tưởng thị giác chủ đạo (Visual Concept):** `{{visual_concept}}`
- **Phong cách hình ảnh & ánh sáng:** `{{lighting_and_mood}}`
- **Phân cấp thị giác (Visual Hierarchy):**
  1. **Tiêu điểm chính (Hero Subject):** `{{hero_subject}}`
  2. **Lớp chữ / Motion Graphics:** `{{typography_layer_role}}` *(trong TikTok safe zones, không che mặt)*
  3. **Hậu cảnh & chiều sâu (Background / Depth):** `{{background_depth_treatment}}`

---

## 2. Đường Cong Cảm Xúc & Nhịp Dựng (Emotion Arc & Pacing)

| Phân đoạn | Thời gian | Cảm xúc mục tiêu | Mức năng lượng (1–5) | Nhịp cắt & Pattern Interrupt | Lý do chuyển cảnh |
| --- | --- | --- | :---: | --- | --- |
| **Scene 1 — Hook** | `00:00 – 00:03` | `{{s1_emotion}}` | `{{s1_energy}}` | `{{s1_pacing}}` | `{{s1_transition_reason}}` |
| **Scene 2 — Dẫn / Bối cảnh** | `00:03 – 00:07` | `{{s2_emotion}}` | `{{s2_energy}}` | `{{s2_pacing}}` | `{{s2_transition_reason}}` |
| **Scene 3 — Cao trào / Giải pháp** | `00:07 – 00:11` | `{{s3_emotion}}` | `{{s3_energy}}` | `{{s3_pacing}}` | `{{s3_transition_reason}}` |
| **Scene 4 — Đọng / CTA** | `00:11 – 00:15` | `{{s4_emotion}}` | `{{s4_energy}}` | `{{s4_pacing}}` | `{{s4_transition_reason}}` |

---

## 3. Chỉ Đạo Máy Quay, Chuyển Động & Diễn Xuất

- **Góc máy chủ đạo (Shot Types):** `{{primary_shot_types}}` *(ví dụ: Medium Close-up tạo gần gũi, Insert cận cảnh thao tác, Wide thiết lập không gian)*
- **Chuyển động camera (Camera Movement):** `{{camera_movement_plan}}` *(subtle drift, push-in có chủ đích; không lắc giật vô nghĩa, không để khung hình đứng cứng quá 1.5–2s)*
- **Chuyển cảnh nhất quán (Transitions):** `{{transition_grammar}}` *(match cut, J-cut/L-cut, crossfade-dissolve hoặc slide tinh tế — tối đa 1–2 ngôn ngữ chuyển cảnh)*
- **Chỉ đạo diễn xuất (Performance Direction):** `{{acting_direction}}` *(ánh mắt tự nhiên nhìn ống kính, ngôn ngữ cơ thể thoải mái, biểu cảm thật)*

---

## 4. Liên Kết Phân Tích Video Mẫu (Nếu Có)

> *Nguyên tắc minh bạch §IV:* Phân tách rõ thông số **đo được (`measured`)**, **ước lượng (`estimated`)** và **cần đánh giá thủ công (`manual_review_required`)** trong `analysis/reference-analysis.json`.

- **Thông số đo được (`measured`):** `{{measured_traits_summary}}`
- **Thông số ước lượng (`estimated`):** `{{estimated_traits_summary}}`
- **Hạng mục đã kiểm tra thủ công qua contact sheet (`manual_review_required`):** `{{manual_review_summary}}`

---

## 5. Tính Nhất Quán Thị Giác & Rủi Ro Khả Thi

- **Tính liên tục (Visual Continuity):** `{{continuity_notes}}`
- **Khả thi thực hiện:** `{{feasibility_notes}}` *(đồng bộ với `storyboard/storyboard.json`, `storyboard/shot-list.csv` và `storyboard/filming-guide.md` nếu thiếu footage)*.
