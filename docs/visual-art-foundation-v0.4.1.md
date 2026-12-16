# v0.4.1 Visual Art Foundation — Ghi chú thay đổi

## Những gì đã thay đổi

- Skill mới: `.claude/skills/explainer-visual-art/SKILL.md`.
- Tài liệu tham chiếu mới: quy trình sản xuất asset và checklist QA hình ảnh.
- Template mới: asset brief và visual review.
- Không gian làm việc reference board mới tại `assets/reference-board/`.
- Cập nhật `docs/style-bible.md` sang Premium Editorial Cutout + Hand-drawn.
- Cập nhật metadata nhận diện/asset trong `config/channel-profile.json` trong khi vẫn giữ nguyên các palette token hiện tại của engine.
- Cập nhật `CLAUDE.md` và `explainer-video/SKILL.md` để ủy thác việc định hướng/sản xuất/QA asset.
- Cập nhật workflow và quality gates.
- Cập nhật template job với các tài liệu lập kế hoạch/brief/review hình ảnh.
- Mở rộng các trường metadata của asset manifest.

## Những gì cố ý không thay đổi

- `engine/src/`, runtime `src/`, `scripts/`, `templates/storyboard.schema.json` và `config/template-registry.json` không thay đổi.
- Source VieNeu, TTS adapter, cấu hình TTS và các script TTS không thay đổi.
- Chưa kết nối nhà cung cấp/API tạo ảnh nào. Skill chỉ dùng các nhà cung cấp/công cụ có sẵn trong môi trường thực thi và báo cáo khi thiếu khả năng thay vì giả vờ đã tạo asset.
- Reference board mới chỉ là khung sườn (scaffold); vẫn cần chủ sở hữu dự án chọn và phê duyệt 12–20 ảnh tham chiếu.

## Cách sử dụng

1. Giải nén kit này vào dự án hiện tại (sao lưu trước).
2. Mở Claude Code tại thư mục gốc dự án.
3. Yêu cầu Claude đọc `CLAUDE.md` và `.claude/skills/explainer-visual-art/SKILL.md`.
4. Tuyển chọn và phê duyệt Reference Board trước khi coi nó là chuẩn hình ảnh cuối cùng.
5. Tạo một job; điền `visual/scene-visual-plan.md` và `visual/asset-briefs.md` trước khi tạo asset.
6. Review asset và đánh dấu approved trong manifest trước khi render.

Đây là bản cập nhật tài liệu/skill/workflow. Bản thân nó không cải thiện artwork hiện có hay thay đổi engine render; nó thay đổi cách Claude lên kế hoạch, tạo và review asset.
