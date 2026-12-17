# Kết quả test tích hợp VAI-1.3

Ngày chạy: 2026-12-17 · Node v24.21.0 · branch `feat/vai-llm-integration` · lệnh `node scripts/test-llm.mjs`

**Kết quả: 36/36 pass. Không có request nào tới VAI thật** (chưa có tài liệu và token). Mọi test về API chạy với server giả lập (`scripts/lib/llm/mock-vai-server.mjs`).

## Đối chiếu với 7 test được yêu cầu

| # | Test yêu cầu | Trạng thái | Test trong `test-llm.mjs` |
|---|---|---|---|
| 1 | Kết nối API | ⏳ Chỉ với mock | Health check: thiếu env thì không gửi request; đúng header xác thực; khóa không bị ghi log. **Cần chạy lại với API thật.** |
| 2 | Viết lời dẫn tiếng Việt | ⏳ Chỉ với mock | `generateText` trả văn bản và usage, ghi log. Chưa đánh giá được chất lượng văn VAI. **Cần API thật hoặc `--from-file`.** |
| 3 | Storyboard có cấu trúc | ✅ | Beat sheet hợp lệ ngay lượt đầu; lệnh CLI ghi `script/beat-sheet.json`; VAI bịa `sourceId` hoặc recipe lạ thì bị gửi lỗi lại và sửa ở vòng 1 |
| 4 | JSON không hợp lệ | ✅ | Trích JSON từ code fence hoặc văn xuôi; JSON vỡ được sửa ở vòng 1; sau 2 vòng vẫn sai thì báo `invalid_output` (đúng 3 request); body không phải JSON thì báo `invalid_response` |
| 5 | Timeout và fallback | ✅ | Timeout được retry rồi báo lỗi; timeout rồi thành công; 500/429 retry thành công ở lần 3; tối đa 2 retry (giới hạn này áp dụng cả khi config đặt cao hơn); 401/403/400 không retry; VAI sập, 401, thiếu cấu hình hoặc mất mạng thì fallback về Claude; CLI lỗi giữa chừng trả mã 2 và không ghi file |
| 6 | Chuyển provider | ✅ | Repo mặc định: mọi tác vụ là Claude, 0 request; bật và VAI khỏe thì tác vụ nội dung đi VAI; tác vụ Claude-only luôn là Claude; đổi một tác vụ trong config không cần sửa code |
| 7 | Hồi quy audio sync | ✅ | Không file bảo vệ nào khác `master`; chuyển storyboard → beat sheet rồi ngược lại trên 11 job thật vẫn giữ nguyên khoá cache audio (`scriptSha256`) của **190 đoạn audio thuộc 10 job**, cùng `audioPath`/`audioDurationSec`; `validate-storyboard` vẫn pass trên mọi job; narration của VAI được chuẩn hoá NFC |

Các test CLI khác: `--dry-run` điền đủ các chỗ trống trong prompt; `--from-file` có validate; từ chối ghi đè file; đánh dấu mã nguồn lạ trong văn bản phân tích; `visualBrief` cần beat sheet trước.

## Chưa làm (Phase 6, cần API hoặc web UI của VAI)

So sánh A/B Claude với VAI trên cùng chủ đề, brief và ledger. Các tiêu chí: chất lượng, độ chính xác sự thật, văn tiếng Việt, tỷ lệ đúng schema, thời gian phản hồi, token và chi phí. Kết quả sẽ ghi vào `docs/vai-ab-results.md`.
