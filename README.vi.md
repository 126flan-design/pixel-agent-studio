<div align="center">

<img src="assets/logo.png" alt="Logo Pixel Agent Studio" width="120" />

<br />

<img src="assets/banner.png" alt="Banner Pixel Agent Studio" width="100%" />

# Pixel Agent Studio

**Studio sản xuất video đa tác nhân mã nguồn mở gồm 8 AI Agent chuyên môn, hệ thống skill tái sử dụng, dựng video tự động và văn phòng ảo pixel art thời gian thực.**

[English](./README.md) | [Tiếng Việt](./README.vi.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-7754EA.svg)](./LICENSE)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-3776AB.svg)](https://www.python.org/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933.svg)](https://nodejs.org/)
[![Remotion 4.0](https://img.shields.io/badge/Remotion-4.0.551-0B84F3.svg)](https://www.remotion.dev/)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL2-329D87.svg)](./docs/installation.md)
[![CI](https://github.com/126flan-design/pixel-agent-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/126flan-design/pixel-agent-studio/actions/workflows/ci.yml)

<br />

<img src="assets/office-preview.gif" alt="Demo Văn phòng ảo Pixel Agent Studio" width="90%" />

*Studio 08 ở Chế độ Demo (mô phỏng chu trình 8 agent bao gồm cảnh Kiểm duyệt từ chối và trả lại sửa lỗi).*

</div>

---

## 1. Giới thiệu

**Pixel Agent Studio** biến việc sản xuất video ngắn dọc (`9:16`) thành một dây chuyền đa tác nhân có cấu trúc và quan sát trực quan. Thay vì dồn mọi thứ vào một prompt duy nhất, công việc được phân chia rõ cho **8 AI Agent chuyên môn**, đi kèm **27 gói skill tái sử dụng (82 sub-skills)**, mẫu **Remotion `4.0.551`**, công cụ kiểm tra/phân tích cục bộ và **văn phòng ảo pixel art Studio 08** chạy bằng Python standard library + SQLite.

## 2. Tại sao chọn Pixel Agent Studio?

- **Ekip rõ vai trò thay vì prompt rời rạc:** Mỗi agent sở hữu file đầu ra riêng, có khóa file chống ghi đè chéo.
- **Minh bạch từng bước phối hợp:** Theo dõi bàn giao (`Đã gửi` vs `Đã nhận`), cảnh báo lỗi/bị chặn và vòng sửa ngay trên Pixel Office.
- **Trung thực mặc định:** Live Mode không bao giờ tự tạo sự kiện giả; nếu chưa xác minh được tên model sẽ hiện `Chưa rõ model`.
- **Dễ cài đặt cho sinh viên / người mới:** Chạy thử **Quick Demo** chỉ với Python 3.9+ stdlib — không cần API key, không cần `npm install`, không cần `sudo`.
- **Ưu tiên cục bộ & riêng tư:** Phân tích video mẫu, QA và Whisper tùy chọn đều chạy ngay trên máy.

## 3. Tính năng nổi bật

- **8 Custom AI Agent** (`.agents/agents/*.md`) chuẩn YAML frontmatter của Antigravity.
- **27 gói Skill** (đăng ký trong `.agents/skills.json`): **8 bộ cốt lõi (82 sub-skills)** + **16 lệnh `studio-*`** + **3 legacy media skills**.
- **Pixel Office Studio 08 (`pixel-office/`)**: Tách riêng **Demo Mode** và **Live Mode**, đổi ngôn ngữ **EN / VI** tức thì, Chạy/Tạm dừng/Chạy lại/Tốc độ (`0.5×–4×`), hiển thị **Vai trò · Model trên cùng một dòng**.
- **5 Preset cấu hình model linh hoạt:** `default`, `gemini-only`, `low-quota`, `high-quality`, `custom`.
- **Mẫu Remotion dọc `9:16` (`remotion/`)**: `StudioShowcaseDemo`, `StyleDrivenVideo`, nhân vật `PixelMascot` và phụ đề tiếng Việt an toàn dấu.
- **Phân tích video mẫu offline** (`scripts/analyze-reference.py`), chuyển thể sạch từ `kevinbadi/open-edits` (MIT).
- **Cổng kiểm duyệt QA độc lập:** Thang 100 điểm, 9 lỗi nghiêm trọng phủ quyết, tối đa 3 vòng sửa tự động.
- **Bộ quét bí mật & rò rỉ dữ liệu riêng tư** (`studio/tools/secret-scan.mjs`) + **GitHub Actions CI**.

## 4. Demo trực tiếp / Demo cục bộ

Trải nghiệm Pixel Office ngay mà **không cần API key**:

```bash
git clone https://github.com/126flan-design/pixel-agent-studio.git
cd pixel-agent-studio
bash scripts/start.sh --mode demo   # macOS / Linux / WSL2
# hoặc trên Windows PowerShell:
powershell -File scripts/start.ps1 -Mode demo
```

Mở `http://localhost:8765` trên trình duyệt. Xem ghi chú phát hành và tải mã nguồn trực tiếp tại [GitHub Release v1.0.0](https://github.com/126flan-design/pixel-agent-studio/releases/tag/v1.0.0) (tải ZIP trực tiếp: [v1.0.0.zip](https://github.com/126flan-design/pixel-agent-studio/archive/refs/tags/v1.0.0.zip)).

## 5. Ảnh chụp màn hình

| Toàn cảnh Văn phòng (Demo Mode) | Cảnh bàn giao giữa đường |
| :---: | :---: |
| ![Tổng quan Văn phòng](assets/office-overview.png) | ![Bàn giao công việc](assets/agent-handoff.png) |

| Kiểm duyệt & Trả lại sửa lỗi | Chế độ Trực tiếp (SQLite thật) |
| :---: | :---: |
| ![Kiểm duyệt QA](assets/quality-review.png) | ![Live Dashboard](assets/live-dashboard.png) |

## 6. Giới thiệu 8 AI Agent

| # | Mã Agent | Tier mặc định | Vai trò | Đầu ra chính |
|---:|---|---|---|---|
| 01 | `executive-producer` | `inherit` | Trưởng ekip, điều phối, task board & bàn giao | `production-brief.md`, `task-board.json`, `final-delivery-report.md` |
| 02 | `film-director` | `pro` | Phân tích video mẫu, storyboard, shot list & đạo diễn | `director-treatment.md`, `storyboard.json`, `filming-guide.md`, `style.json` |
| 03 | `viral-strategist` | `pro` | Nghiên cứu insight, 10 hook, giữ chân & SEO | `audience-insight.md`, `hook-candidates.json`, `retention-plan.json` |
| 04 | `creative-writer` | `pro` | Ý tưởng, kịch bản 9 cột & text màn hình | `creative-concepts.md`, `script-final.md`, `voiceover-script.txt` |
| 05 | `visual-director` | `flash` | Kiểm kê footage, chọn take, bảng màu & font | `asset-manifest.json`, `selected-clips.json`, `missing-shots.md` |
| 06 | `sound-designer` | `flash` | Whisper offline, `-14..-16 LUFS`, ducking & SFX | `transcript.json`, `captions.srt`, `audio-timeline.json` |
| 07 | `video-editor` | `pro` | Dựng Remotion React/TS, chuyển cảnh & render | `edit-decision-list.json`, `preview-v1.mp4`, `final.mp4` |
| 08 | `quality-controller` | `pro` | Kiểm duyệt độc lập 100 điểm & yêu cầu sửa | `qa-report.md`, `quality-score.json`, `revision-requests.json` |

## 7. Cách hoạt động

1. Bạn gửi **brief** (kèm video thô, file giọng đọc hoặc video mẫu nếu có).
2. **`executive-producer`** tạo thư mục cô lập `projects/<id>/` và phân việc trong `task-board.json`.
3. Các agent phối hợp tuần tự/song song qua các phase (**Nghiên cứu → Kịch bản → Storyboard → Dựng thô → Hậu kỳ → Kiểm duyệt → Bàn giao**), sử dụng khóa file (`claim-lock`).
4. Mỗi agent phát sự kiện thực tế (`start`, `update`, `sent`, `received`, `blocked`, `error`, `done`) qua `pixel-office/backend/office.py`.
5. **`quality-controller`** chấm điểm độc lập và gửi yêu cầu sửa lại nếu phát hiện lỗi (tối đa **3 vòng tự động**).

## 8. Kiến trúc hệ thống

```mermaid
flowchart LR
  User["Người dùng (Brief & Media)"] --> EP["executive-producer"]
  EP --> Agents[".agents/ (8 Agent + 27 Skill)"]
  Agents --> Studio["studio/ (Schemas, Khóa, CLI, Bộ nhớ)"]
  Studio --> Remotion["remotion/ & scripts/ (Render, Style, QA)"]
  Agents -->|office.py emit| SQLite[("events.sqlite (WAL)")]
  SQLite -->|poll 1s| Office["Giao diện Pixel Office (Studio 08)"]
```

## 9. Luồng phối hợp 8 Agent

```mermaid
sequenceDiagram
  participant EP as Sản xuất
  participant VS as Xu hướng
  participant CW as Biên kịch
  participant FD as Đạo diễn
  participant VD as Hình ảnh/Âm thanh
  participant VE as Dựng phim
  participant QC as Kiểm duyệt
  EP->>VS: production-brief.md (đã gửi)
  VS->>CW: hook-candidates.json (đã gửi)
  CW->>FD: script-final.md (đã gửi)
  FD->>VD: shot-list.csv (đã gửi)
  VD->>VE: clips & captions (đã gửi)
  VE->>QC: preview-v1.mp4 (đã gửi)
  QC-->>VE: revision-requests.json (nếu có lỗi)
  VE->>QC: preview-v2.mp4 (gửi lại)
  QC->>EP: final-approval.json (95–100 ĐẠT)
```

## 10. Văn phòng ảo Pixel Office

- **Demo Mode (`--mode demo`):** Chạy ngay không cần API key hay AI thật. Có banner ghi rõ **dữ liệu mô phỏng**. Hỗ trợ **Chạy/Tạm dừng**, **Chạy lại**, **Tốc độ (`0.5×–4×`)** và chuyển ngôn ngữ **EN / VI**.
- **Live Mode (`--mode live`):** Đọc trực tiếp từ `pixel-office/backend/events.sqlite` trên `127.0.0.1:8765`. Có chọn **nhiều project**, phân biệt rõ **Đã gửi / Đã nhận**, báo đỏ **Bị chặn / Lỗi**, hiển thị **thời điểm cập nhật cuối**, trạng thái **Mất kết nối** và **không tự tạo sự kiện giả**.

Xem thêm [`docs/pixel-office.md`](./docs/pixel-office.md) và [`docs/live-integration.md`](./docs/live-integration.md).

## 11. Bắt đầu nhanh (Quick Start)

```bash
git clone https://github.com/126flan-design/pixel-agent-studio.git
cd pixel-agent-studio

# macOS / Linux / WSL2
bash scripts/setup.sh --mode demo
bash scripts/start.sh --mode demo

# Windows PowerShell
powershell -File scripts/setup.ps1 -Mode demo
powershell -File scripts/start.ps1 -Mode demo
```

## 12. Cài đặt

| Chế độ | Yêu cầu | macOS / Linux / WSL2 | Windows PowerShell |
|---|---|---|---|
| **A. Quick Demo** (chỉ Pixel Office) | Python 3.9+ (stdlib) | `bash scripts/setup.sh --mode demo` | `powershell -File scripts/setup.ps1 -Mode demo` |
| **B. Full Studio** (+ Remotion & CLI) | Python 3.9+, Node.js 20+ | `bash scripts/setup.sh --mode full` | `powershell -File scripts/setup.ps1 -Mode full` |
| **B+ Tùy chọn Whisper** | Như trên + build tools | `bash scripts/setup.sh --mode full --with-whisper` | `powershell -File scripts/setup.ps1 -Mode full -WithWhisper` |

Không dùng `sudo`, không cài toàn hệ thống, không đổi ExecutionPolicy PowerShell và không tự tải model Whisper dung lượng lớn khi bạn chưa chọn. Xem [`docs/installation.md`](./docs/installation.md).

## 13. Cấu hình Model linh hoạt

Custom Subagents của Antigravity chỉ hỗ trợ enum tier (`inherit`, `pro`, `flash`, `flash_lite`). Đổi preset nhanh cho cả 8 agent bằng 1 lệnh:

```bash
node studio/tools/model-config.mjs list
node studio/tools/model-config.mjs apply --preset gemini-only
node studio/tools/model-config.mjs apply --preset low-quota
node studio/tools/model-config.mjs apply --preset high-quality
node studio/tools/model-config.mjs apply --preset custom --set creative-writer=pro --set visual-director=flash
```

Chi tiết tại [`docs/model-configuration.md`](./docs/model-configuration.md).

## 14. Ví dụ sử dụng

- **Project & Task Board mẫu:** [`examples/basic-project/`](./examples/basic-project/)
- **Cấu hình Remotion `StyleDrivenVideo`:** [`examples/video-editing/`](./examples/video-editing/)
- **Script thử đường truyền sự kiện Live Mode:** [`examples/pixel-office-demo/`](./examples/pixel-office-demo/)
- **Mẫu JSON phân tích phong cách:** [`examples/reference-analysis/`](./examples/reference-analysis/)

## 15. Prompt mẫu (Song ngữ EN + VI)

Copy và dán trực tiếp vào Antigravity từ [`examples/prompts/`](./examples/prompts/):

1. [`01-start-studio.md`](./examples/prompts/01-start-studio.md) · 2. [`02-generate-ideas.md`](./examples/prompts/02-generate-ideas.md) · 3. [`03-write-script.md`](./examples/prompts/03-write-script.md) · 4. [`04-analyze-reference.md`](./examples/prompts/04-analyze-reference.md) · 5. [`05-edit-video.md`](./examples/prompts/05-edit-video.md)
6. [`06-create-animation.md`](./examples/prompts/06-create-animation.md) · 7. [`07-review-video.md`](./examples/prompts/07-review-video.md) · 8. [`08-revise-video.md`](./examples/prompts/08-revise-video.md) · 9. [`09-open-pixel-office.md`](./examples/prompts/09-open-pixel-office.md) · 10. [`10-full-production.md`](./examples/prompts/10-full-production.md)

## 16. Nền tảng hỗ trợ

| Nền tảng | Script cài đặt | Trạng thái kiểm thử |
|---|---|---|
| **Linux** (Ubuntu 24.04) | `scripts/setup.sh` | Đã kiểm thử thực tế & GitHub Actions CI |
| **macOS** | `scripts/setup.sh` | Chưa kiểm thử trong môi trường Linux này |
| **Windows PowerShell** | `scripts/setup.ps1` | Chưa kiểm thử trong môi trường Linux này |
| **WSL2** | `scripts/setup.sh` | Chưa kiểm thử riêng |

## 17. Yêu cầu hệ thống

- **Quick Demo:** Python `3.9+` (kèm `sqlite3`), trình duyệt hiện đại, ~20 MB dung lượng trống.
- **Full Studio:** Python `3.9+`, Node.js `20.19+`, npm, FFmpeg/FFprobe (đóng gói kèm Remotion hoặc cài sẵn). Khuyến nghị 4+ nhân CPU và 8 GB RAM. Tùy chọn: `Pillow`, `PyAV`.

## 18. Giới hạn hiện tại

- **Cần hạn mức AI khi chạy agent thật:** Mã nguồn do tác giả viết phát hành theo MIT và Demo Mode không cần API key, nhưng vận hành 8 AI Agent cần quota Antigravity/nhà cung cấp AI của riêng bạn.
- **Điều kiện Remotion License:** Miễn phí cho cá nhân và tổ chức ≤ 3 nhân viên; doanh nghiệp lớn hơn cần Remotion Company License (xem [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)).
- **Hiển thị tên model:** Frontmatter của Antigravity chỉ hỗ trợ enum tier (`inherit`/`pro`/`flash`/`flash_lite`), nên khi runtime không xác minh được tên model chính xác, Pixel Office sẽ ghi `Chưa rõ model`.
- **Số lượng skill:** Đóng gói **27 gói skill thực tế** (8 bộ cốt lõi chứa 82 sub-skills + 16 lệnh `studio-*` + 3 legacy skills), không phải 37 file rời.
- **Phạm vi kiểm thử agent thật:** Đã kiểm chứng bàn giao thật 2 agent (`creative-writer` → `film-director`) trong workspace gốc trước khi tách sạch; CI công khai chạy unit, HTTP, schema, secret-scan và lint mà không gọi AI thật.
- **Độ chính xác Whisper tiếng Việt:** Chưa kiểm chứng trên bản thu giọng đọc tiếng Việt thật.

## 19. Lộ trình phát triển (Roadmap)

- Ma trận CI đa nền tảng (macOS & Windows PowerShell).
- Bổ sung thêm template Remotion và cảnh hoạt hình 2.5D/Lottie.
- Xuất nhật ký sự kiện SQLite (JSON/CSV) và thanh tua thời gian trên Pixel Office.
- Kho preset thương hiệu và gói skill đóng góp từ cộng đồng.

## 20. Đóng góp

Rất hoan nghênh mọi đóng góp! Vui lòng đọc [`CONTRIBUTING.md`](./CONTRIBUTING.md) và [`SECURITY.md`](./SECURITY.md) trước khi mở Pull Request.

## 21. Ghi nhận (Credits)

- Phương pháp phân tích video mẫu chuyển thể từ **`kevinbadi/open-edits`** (MIT License).
- Sử dụng **Remotion**, **Python stdlib**, **SQLite**, **whisper.cpp** (tùy chọn), font **Be Vietnam Pro** và **Montserrat** (SIL OFL-1.1). Chi tiết tại [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

## 22. Giấy phép

Mã nguồn, cấu hình agent, template và tài liệu gốc được phát hành theo **[Giấy phép MIT](./LICENSE)**. Các thư viện, model, font và binary bên thứ ba tuân theo giấy phép riêng tại [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

## 23. Tác giả

**Lê Hữu Đức** — [@126flan-design](https://github.com/126flan-design)
