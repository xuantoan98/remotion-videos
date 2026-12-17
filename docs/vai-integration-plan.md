# Kế hoạch tích hợp Viettel VAI-1.3

Branch: `feat/vai-llm-integration`

## Nguyên tắc
- Claude vẫn là orchestrator. VAI-1.3 chỉ sinh **nội dung ngữ nghĩa tiếng Việt**: phân tích nguồn, lời dẫn, beat, chữ trên màn hình, ý đồ hình ảnh.
- Phần kỹ thuật của storyboard vẫn do Claude làm: layout, timing, `visualRecipe`, `action`, `styleToken`, `audioPath`.
- Không sửa: TTS VieNeu, audio sync, engine Remotion, skill Visual Art, Reference Board, skill thumbnail, các job cũ, schema storyboard.
- Khi VAI tắt hoặc lỗi, quy trình giữ nguyên như hiện nay: Claude tự làm. Không thêm adapter Claude API, vì Claude đã là agent và không phát sinh chi phí.
- Chưa có tài liệu API, nên mọi phần gọi API được đánh dấu **UNVERIFIED** và cấu hình qua file config. Không được tuyên bố "tích hợp thành công" khi chưa có request thật.

## Hợp đồng trung gian: `beat-sheet.json`
Đây là điểm nối duy nhất giữa VAI và storyboard. Tôi chọn JSON phẳng, ít trường để model dễ sinh đúng.

```json
{
  "topic": "...", "format": "facebook-reels|youtube-long",
  "scenes": [
    { "sceneId": "SC01", "beat": "hook|story|explanation|takeaway|outro|...",
      "narration": "...", "onScreenText": "...", "visualIntent": "...",
      "sourceIds": ["..."] }
  ]
}
```
Claude map file này sang `storyboard/video.json`: `id`, `beat`, `narration` và `sourceIds` giữ nguyên, còn template, recipe và layer do Claude chọn. Vì vậy hợp đồng audio sync (`scene.narration` là văn bản được đọc) không đổi.

---

## Phase 1: Hợp đồng và cấu hình (chưa gọi API) — ✅ xong
**Mục tiêu:** có beat sheet dùng ngay được, kể cả khi chỉ có Claude.
- `templates/beat-sheet.schema.json`
- `scripts/validate-beat-sheet.mjs`: kiểm tra trường bắt buộc, `sceneId` duy nhất, `beat` hợp lệ theo format, `sourceIds` phải có trong `research/source-ledger.csv`, độ dài narration.
- `config/llm-routing.json`: `enabled: false` (mặc định), các tác vụ `contentAnalysis`, `scriptWriting`, `storyboard` (= beat sheet), `visualBrief` trỏ tới `vai`; `codeAndRender` và `qualityReview` trỏ tới `claude`.
- `.env.example`: `VAI_API_KEY`, `VAI_BASE_URL`, `VAI_MODEL`.

**Hoàn thành khi:** validator chạy được trên một beat sheet mẫu tạo từ một job cũ (chỉ đọc, không ghi đè job).

## Phase 2: Provider adapter (mock) — ✅ xong
Đã làm: `scripts/lib/llm/vai-provider.mjs`, `scripts/lib/llm/router.mjs` (định tuyến + fallback Claude), `scripts/lib/llm/mock-vai-server.mjs`, `scripts/test-llm.mjs` (23 test với mock, chạy `node scripts/test-llm.mjs`). Health check không retry để fallback nhanh.

- `scripts/lib/llm/vai-provider.mjs` cung cấp `healthCheck()`, `generateText()`, `generateStructuredOutput(schema)`.
  - Định dạng request đặt trong config (`requestFormat: "openai-chat"` là giả định **UNVERIFIED**), để đổi sang API thật mà không phải sửa code.
  - Timeout; retry tối đa 2 lần cho lỗi tạm thời (408/429/5xx/network); không retry 400/401/403.
  - Trích JSON từ output; nếu sai thì sửa tối đa 2 lần, gửi kèm lỗi validator.
  - Ghi log usage vào `jobs/<slug>/logs/llm-usage.jsonl` (gồm provider, tác vụ, thời gian, token, trạng thái). Không ghi khóa API.
- `scripts/lib/llm/mock-vai-server.mjs`: server cục bộ giả lập các trường hợp ok, timeout, 500, 401 và JSON hỏng.

**Hoàn thành khi:** test với mock pass cho các trường hợp timeout, retry, lỗi vĩnh viễn và JSON hỏng.

## Phase 3: CLI tác vụ và prompt — ✅ xong
Đã làm: `scripts/llm-task.mjs`, `prompts/vai/{system,content-analysis,beat-sheet,visual-brief}.md`, 8 test CLI (tổng 31 test). Thêm hai chế độ dùng được khi chưa có API: `--dry-run` ghi prompt ra `jobs/<slug>/logs/prompts/<task>.md` để dán vào giao diện web VAI, và `--from-file <reply>` nhập câu trả lời đã dán về, có validate. File có sẵn không bị ghi đè nếu thiếu `--overwrite`. `jobs/*/logs/` được gitignore.

- `scripts/llm-task.mjs <task> <slug>`:
  - `contentAnalysis`: đọc `research/` và ghi `research/vai-analysis.md`.
  - `scriptWriting`: ghi `script/beat-sheet.json`, sau đó chạy validate.
  - `visualBrief`: ghi `visual/vai-visual-intent.md`.
- Mã thoát: `0` là ok, `2` nghĩa là VAI tắt hoặc không khả dụng (agent tự làm), `1` là lỗi khác.
- Prompt đặt trong `prompts/vai/*.md`, chứa quy tắc kênh, hook/ending và Reels; cấm thêm sự thật không có `sourceId`.

**Hoàn thành khi:** chạy được với mock server và báo đúng fallback khi `enabled: false`.

## Phase 4: Nối vào skill — ✅ xong
Đã làm: `.claude/skills/explainer-video/references/vai-routing.md` (chạy, đọc mã thoát, kiểm tra sự thật, map beat sheet → storyboard, báo cáo), một mục con ở bước 3 của `SKILL.md`, một dòng ở bước 2 của `CLAUDE.md`. Chỉ thêm dòng, không xoá. Với `enabled: false`, agent không cần đọc reference và quy trình giữ nguyên. Đã kiểm tra: không file bảo vệ nào thay đổi so với master; validate-storyboard trên 3 job cũ cho kết quả như trước.

- Cập nhật `SKILL.md` của `explainer-video` (và chỉ thêm một dòng vào CLAUDE.md):
  - Nếu `llm-routing.enabled` và `healthCheck` ok, gọi `llm-task.mjs`. Claude kiểm tra lại sự thật dựa trên nguồn rồi map beat sheet sang storyboard.
  - Nếu không, giữ quy trình cũ.

**Hoàn thành khi:** quy trình với `enabled: false` giống hệt bản trên `master`.

## Phase 5: Test hồi quy — ✅ xong
Đã làm: `validate-beat-sheet.mjs --against-storyboard` (narration chép nguyên văn, ID, beat, sourceIds), narration VAI được chuẩn hoá NFC, 5 test hồi quy (tổng 36), `docs/vai-integration.md` (tài liệu và hướng dẫn bật), `docs/vai-test-results.md`.

- Bộ test với mock (`scripts/test-llm.mjs`), gồm test 3–6 trong yêu cầu.
- Hồi quy audio sync: chạy `validate-storyboard.mjs` trên các job cũ và xác nhận không có thay đổi nào trong `engine/`, `providers/` và `scripts/generate-voiceover.mjs`. Không render lại job cũ.

## Phase 6: API thật (đang chặn, chờ tài liệu và token)
- Xác minh URL gốc, kiểu xác thực, model ID, định dạng, giới hạn; chỉnh config và adapter.
- Test 1 (kết nối) và 2 (viết lời dẫn tiếng Việt) bằng request thật.
- So sánh A/B Claude và VAI trên cùng chủ đề và nguồn: chất lượng, độ chính xác sự thật, văn tiếng Việt, tỷ lệ đúng schema, thời gian phản hồi, token và chi phí. Ghi vào `docs/vai-ab-results.md`.
- Hướng dẫn migration và bật `enabled: true`.

## Mỗi phase một commit
Thứ tự: 1 → 2 → 3 → 4 → 5. Phase 6 làm khi có tài liệu. Các file job và roughen-svg đang thay đổi sẵn trong working tree không được commit vào branch này.
