# Định tuyến nội dung sang VAI-1.3

Chỉ đọc file này khi `config/llm-routing.json` có `"enabled": true`. Khi `enabled` là `false` (mặc định), bỏ qua toàn bộ file và làm quy trình như cũ.

VAI-1.3 (Viettel) chỉ viết **nội dung tiếng Việt**. Bạn (Claude) vẫn làm nghiên cứu, kiểm tra sự thật, storyboard kỹ thuật, asset, TTS, render và báo cáo. Không có bước nào ở đây được đụng tới TTS, audio sync hay engine.

## Khi nào chạy

Sau bước 3 (đã có `research/source-ledger.csv` với các nguồn đã kiểm chứng). Chạy từng tác vụ theo `tasks` trong config; tác vụ nào trỏ tới `claude` thì bạn tự làm như cũ.

| Thứ tự | Lệnh | Kết quả | Thay cho |
|---|---|---|---|
| 1 | `node scripts/llm-task.mjs contentAnalysis <slug>` | `research/vai-analysis.md` | ghi chú phân tích của bạn |
| 2 | `node scripts/llm-task.mjs scriptWriting <slug>` | `script/beat-sheet.json` | bản nháp bước 4–5 (hook, phần kết, lời dẫn) |
| 3 | `node scripts/llm-task.mjs visualBrief <slug>` | `visual/vai-visual-intent.md` | đầu vào cho kế hoạch hình ảnh ở bước 7 |

`scriptWriting` và `storyboard` cùng ra beat sheet; chỉ chạy một lần.

## Đọc kết quả

Dòng cuối stdout là `LLM_TASK_RESULT {json}`.

- **Mã thoát 0:** file đã được ghi. Làm tiếp phần kiểm tra bên dưới.
- **Mã thoát 2 (fallback):** VAI không dùng được hoặc tác vụ thuộc Claude. Tự làm tác vụ đó như quy trình cũ. Ghi một dòng lý do vào báo cáo cuối. Không thử lại vòng lặp.
- **Mã thoát 1:** thiếu đầu vào (ví dụ chưa có ledger) hoặc file đã tồn tại. Sửa đầu vào rồi chạy lại một lần, hoặc tự làm.

## Bắt buộc kiểm tra trước khi dùng

1. Đối chiếu mọi câu có dữ kiện trong `narration` với dòng tương ứng của `sourceIds` trong ledger. Câu nào nói quá nguồn, sai số liệu, hoặc không có nguồn: sửa câu đó hoặc xoá.
2. Văn bản phân tích có dòng `WARNING: cites source IDs not in the ledger` thì bỏ các ý dùng mã đó.
3. Kiểm tra hook và phần kết theo `hook-and-ending.md` (hoặc `facebook-reels.md`). Sửa trực tiếp trong beat sheet nếu cần.
4. Chạy `node scripts/validate-beat-sheet.mjs jobs/<slug>/script/beat-sheet.json` cho tới khi không còn lỗi.
5. Ghi hook, câu hỏi trung tâm và thông điệp vào `01-brief.md` như quy trình cũ.

## Chuyển beat sheet thành storyboard (bước 6)

- `sceneId` → `scene.id`, `beat` → `scene.beat`, `sourceIds` → `scene.sourceIds`: giữ nguyên.
- `narration` → `scene.narration`: chép **nguyên văn** bản đã kiểm tra (đây là văn bản TTS sẽ đọc).
- `suggestedTemplate` / `suggestedRecipe`: chỉ là gợi ý; bạn chọn cuối cùng theo registry và nội dung cảnh.
- `onScreenText` → layer chữ (`kind: text`), tách dòng và đặt vị trí theo vùng an toàn.
- `visualIntent` → hero visual và yếu tố phụ; layer, toạ độ, thời gian, action, styleToken do bạn đặt như cũ.
- Không thêm trường nào khác từ beat sheet vào storyboard.
- Sau khi dựng storyboard, chạy `node scripts/validate-beat-sheet.mjs jobs/<slug>/script/beat-sheet.json --against-storyboard`. Lệnh báo lỗi nếu ID cảnh, narration, beat hoặc sourceIds lệch giữa hai file. Nếu bạn sửa narration trong storyboard, sửa cả beat sheet cho khớp.

Visual brief của VAI chỉ là gợi ý; quyết định asset cuối cùng theo skill Visual Art.

## Báo cáo

Thêm vào báo cáo cuối một dòng: tác vụ nào VAI làm, số vòng tự sửa (`corrections`), token (`usage`) từ `LLM_TASK_RESULT` hoặc `jobs/<slug>/logs/llm-usage.jsonl`, và tác vụ nào fallback kèm lý do.
