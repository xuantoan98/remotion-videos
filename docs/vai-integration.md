# Tích hợp Viettel VAI-1.3

Trạng thái: **đã xác minh với API thật (2026-12-17).** VAI-1.3 Model Hub tương thích OpenAI chat: `https://viettelai.vn/model-as-a-service/v1`, model `VAI-1.3`, header `Authorization: Bearer`. Mặc định `enabled: false`, quy trình làm video giữ nguyên cho tới khi bạn bật.

## Phân vai

| Việc | Ai làm |
|---|---|
| Nghiên cứu web, lập `source-ledger.csv` | Claude |
| Phân tích tư liệu (`contentAnalysis`) | VAI → Claude kiểm tra |
| Lời dẫn và chia cảnh (`scriptWriting` / `storyboard` → beat sheet) | VAI → Claude kiểm tra |
| Visual brief (`visualBrief`) | VAI → Claude quyết định asset |
| Storyboard kỹ thuật (template, recipe, layer, thời gian) | Claude |
| Asset, TTS VieNeu, audio sync, render, review | Claude |

VAI chỉ sinh một file trung gian là `script/beat-sheet.json` (`templates/beat-sheet.schema.json`). Schema storyboard không đổi.

## Các file

| File | Vai trò |
|---|---|
| `config/llm-routing.json` | Bật/tắt, định tuyến từng tác vụ, cấu hình provider |
| `.env.example` → `.env` | `VAI_BASE_URL`, `VAI_API_KEY`, `VAI_MODEL` (không commit `.env`) |
| `scripts/lib/llm/vai-provider.mjs` | Adapter: `healthCheck`, `generateText`, `generateStructuredOutput` |
| `scripts/lib/llm/router.mjs` | Định tuyến và fallback về Claude |
| `scripts/llm-task.mjs` | Lệnh chạy một tác vụ cho một job |
| `prompts/vai/*.md` | Prompt tiếng Việt |
| `templates/beat-sheet.schema.json`, `scripts/validate-beat-sheet.mjs` | Hợp đồng beat sheet và validator |
| `.claude/skills/explainer-video/references/vai-routing.md` | Hướng dẫn cho agent |
| `scripts/test-llm.mjs` | 36 test (server giả lập và hồi quy) |

## Cách dùng

```powershell
node scripts/llm-task.mjs scriptWriting <slug>                       # theo routing
node scripts/llm-task.mjs scriptWriting <slug> --dry-run             # chỉ ghi prompt
node scripts/llm-task.mjs scriptWriting <slug> --from-file reply.txt # nhập câu trả lời dán từ web VAI
node scripts/validate-beat-sheet.mjs jobs/<slug>/script/beat-sheet.json --against-storyboard
node scripts/test-llm.mjs
```

Mã thoát của `llm-task.mjs`:
- `0`: đã ghi file.
- `2`: Claude tự làm tác vụ (routing tắt, tác vụ chỉ dành cho Claude, VAI chưa cấu hình hoặc lỗi).
- `1`: thiếu đầu vào, hoặc file đã tồn tại mà không có `--overwrite`.

Dòng cuối stdout luôn là `LLM_TASK_RESULT {json}`.

**Đổi provider cho một tác vụ:** sửa `tasks.<tên>` thành `"vai"` hoặc `"claude"` trong `config/llm-routing.json`. Hai tác vụ `codeAndRender` và `qualityReview` luôn là Claude.

## Cơ chế an toàn

- **Retry:** tối đa 2 lần cho lỗi tạm thời (timeout, mất mạng, 408, 429, 5xx). Lỗi 400, 401, 403 không retry. Health check không retry, để fallback nhanh.
- **JSON sai:** trích JSON từ câu trả lời, validate, gửi lỗi lại cho VAI sửa, tối đa 2 vòng. Vẫn sai thì trả mã 2.
- **Chống bịa nguồn:**
  - Beat sheet có `sourceIds` ngoài ledger thì bị trả lại để sửa.
  - File văn bản có đầu file cảnh báo, ghi rõ các mã nguồn lạ.
  - Claude bắt buộc đối chiếu với ledger trước khi dùng.
- **Hợp đồng audio:**
  - `scene.narration` = narration của beat sheet, chép nguyên văn, chuẩn hoá NFC.
  - `--against-storyboard` kiểm tra hai file khớp nhau. Nhờ vậy khoá cache audio theo cảnh (`scriptSha256`) không đổi, và TTS không bị lệch.
- **Log:** mỗi request ghi một dòng vào `jobs/<slug>/logs/llm-usage.jsonl` (token, thời gian, số lần thử, mã lỗi), không ghi khóa API. Thư mục này đã được gitignore.

## Hướng dẫn bật (migration)

1. **Lấy tài liệu API của VAI-1.3 Model Hub** (từ Viettel AI) và xác minh: base URL, kiểu xác thực, model ID, định dạng request/response, giới hạn context, token và rate limit.
2. **Nếu API không tương thích OpenAI chat:** thêm một mục vào `REQUEST_FORMATS` trong `vai-provider.mjs`, rồi đặt `providers.vai.requestFormat`. Chỉnh `chatPath`, `healthPath`, `authHeader`, `authScheme` theo tài liệu.
3. **Tạo file `.env`** từ `.env.example` và điền ba biến.
4. **Chạy test kết nối:** đặt tạm `"enabled": true`, rồi chạy `node scripts/llm-task.mjs contentAnalysis <slug-thử>` trên một job có ledger.
5. **Khi request thật thành công:**
   - đặt `providers.vai.verified: true`;
   - chạy so sánh A/B (Phase 6) và ghi vào `docs/vai-ab-results.md`;
   - chỉ bật mặc định khi chất lượng đạt.
6. **Tắt lại:** `"enabled": false`. Không cần sửa gì khác.

Job cũ không cần migrate: chúng không có beat sheet và không bị ảnh hưởng.
