NHIỆM VỤ: Viết beat sheet (lời dẫn theo cảnh) cho video "{{topic}}" (định dạng {{format}}).

## Brief
{{brief}}

## Phân tích tư liệu (nếu có)
{{analysis}}

## Bảng nguồn (CSV, cột source_id là mã nguồn hợp lệ duy nhất)
```csv
{{ledger}}
```

## Quy tắc cấu trúc của định dạng
{{formatRules}}

## Độ dài (bắt buộc, sẽ bị kiểm tra tự động)
- Tốc độ đọc khoảng 4,4 âm tiết/giây (mỗi chữ tiếng Việt là một âm tiết).
- Tổng lời dẫn của TẤT CẢ các cảnh: **tối thiểu {{minSyllables}}, tối đa {{maxSyllables}} âm tiết**; nhắm khoảng {{targetSyllables}} âm tiết ({{targetSeconds}} giây).
- Lời dẫn quá ngắn là lỗi phổ biến nhất. Trước khi trả lời, đếm tổng số chữ; nếu thiếu, phát triển thêm chi tiết cụ thể ở phần câu chuyện và giải thích, không kéo dài hook.
- Mỗi cảnh là MỘT ý, thường 2–3 câu.
{{lengthPlan}}

## Danh mục được phép (chỉ dùng đúng các id này, hoặc bỏ trống trường gợi ý)
Content template (`suggestedTemplate`):
{{templates}}

Visual recipe (`suggestedRecipe`):
{{recipes}}

## Định dạng đầu ra
Trả về DUY NHẤT một JSON object, không markdown, không giải thích:
```
{
  "topic": "{{topic}}",
  "format": "{{format}}",
  "centralQuestion": "câu hỏi trung tâm",
  "scenes": [
    {
      "sceneId": "SC01",
      "beat": "hook | story | explanation | takeaway",
      "suggestedTemplate": "id template",
      "suggestedRecipe": "id recipe",
      "narration": "lời đọc nguyên văn",
      "onScreenText": "cụm chữ ngắn trên màn hình (≤ 24 từ, có thể rỗng)",
      "visualIntent": "mô tả bằng lời: hình chính + tối đa 2 yếu tố phụ; không toạ độ, màu, code",
      "sourceIds": ["source_id có trong bảng nguồn, [] nếu cảnh không nêu dữ kiện"]
    }
  ]
}
```
Ràng buộc:
- `sceneId` đánh số liên tục SC01, SC02, …
- Chỉ các trường trên; không thêm trường khác (không x/y, thời gian, layer, audio).
- {{beatRule}}
- Phần kết không nêu dữ kiện mới (sourceIds rỗng).
- {{storyRule}}
