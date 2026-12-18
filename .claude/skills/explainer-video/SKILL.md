---
name: explainer-video
description: Tạo và render một video explainer tiếng Việt từ một chủ đề và một visual style tùy chọn. Chạy toàn bộ quy trình trong một lượt.
argument-hint: "<topic> [style] [--format facebook-reels] [có nhạc nền]"
---

# Explainer Video — Chế độ một lượt

Đầu vào: `$ARGUMENTS` (chủ đề kèm style tùy chọn). Nếu không có style, dùng `premium-editorial-cutout-handdrawn`.

**Nhạc nền là tùy chọn, mặc định TẮT.** Chỉ gắn nhạc khi prompt của người dùng cho phép rõ ràng (ví dụ "có nhạc nền", "thêm nhạc", `--music`, hoặc chỉ định một track). Không tự thêm nhạc chỉ vì thư viện có track mặc định.

## Nhiệm vụ của bạn

Biến chủ đề thành một file MP4 đã render. Không được dừng lại sau bước brief, storyboard hay kế hoạch hình ảnh. Không được yêu cầu người dùng chạy riêng các bước plan/produce/review. Đó là các giai đoạn nội bộ mà bạn thực hiện ngay trong cùng tác vụ này.

## Chỉ đọc những gì cần thiết

Đọc `CLAUDE.md`, `config/channel-profile.json`, `config/template-registry.json`, `docs/style-bible.md`, `assets/reference-board/README.md`, `assets/reference-board/reference-manifest.json` và `.claude/skills/explainer-visual-art/SKILL.md`. Chỉ đọc các tài liệu khác khi một vấn đề cụ thể đòi hỏi. Không được nạp toàn bộ tài liệu của dự án vào context.

## Chọn định dạng

- `youtube-long` (mặc định): 16:9, 8–12 phút, hook và phần kết theo `references/hook-and-ending.md`.
- `facebook-reels`: dùng khi người dùng nhắc tới Facebook, Reels, video dọc/9:16, hoặc kênh tâm lý/hành vi. Video 9:16, 45–90 giây, có phụ đề, cấu trúc hook → story → explanation → takeaway. **Đọc `docs/facebook-reels-content-rule.md` và `references/facebook-reels.md`.** Hai file này thay cho `hook-and-ending.md` và thay các bước 4–5 bên dưới. Chủ đề phải thuộc một trong ba series và không trùng video đã làm (`node scripts/list-topics.mjs --format facebook-reels`).

## Quy trình

1. Phân tích chủ đề, style và định dạng. Dùng giá trị của định dạng trong `config/channel-profile.json → formats` cho tỉ lệ khung hình, thời lượng và phụ đề.
2. Tạo job bằng `node scripts/create-job.mjs "<topic>" --style "<style>" [--format facebook-reels]`. Dùng slug mà lệnh in ra.
3. Chỉ nghiên cứu những nhận định cần thiết cho câu chuyện. Ưu tiên nguồn gốc/nguồn có thẩm quyền. Lưu các nguồn quan trọng vào `research/source-ledger.csv`; không viết bài luận nghiên cứu.
4. Viết hook và phần kết **trước** các chương giữa, theo `references/hook-and-ending.md`: điền mục "Hook & phần kết" trong `01-brief.md` (câu hỏi trọng tâm, lời giải thích phổ biến, sự thật mạnh nhất, câu trả lời ngắn). Hook ≤ 30 giây: cú sốc trong 5 giây đầu từ sự thật mạnh nhất → lật niềm tin → manh mối cụ thể → lời hứa. Phần kết: trả lời đúng câu hỏi ở hook (lặp lại hình ảnh của hook) → ẩn dụ cuối → câu hỏi cho người xem → chào kết kênh; cảnh `outro` cuối dài 5–10 giây.
5. Viết voiceover các chương giữa bằng tiếng Việt tự nhiên, 3–5 ý chính.
6. Tạo storyboard JSON bằng các template, visual recipe và action có sẵn. Giữ các cảnh sinh động về mặt hình ảnh, nhưng tránh dùng quá nhiều layer.
7. Thực thi `.claude/skills/explainer-visual-art/SKILL.md` nội bộ trong một lượt liên tục: lên kế hoạch asset ngắn gọn, tạo/tìm nguồn các file thật, kiểm tra chúng bằng mắt và cập nhật manifest. Không được dừng lại chờ phê duyệt, trừ khi một thao tác trả phí, một provider bị thiếu hoặc một hình ảnh thực tế thật sự mơ hồ đòi hỏi ý kiến của người dùng.
8. **Tuyệt đối không đưa đường dẫn ảnh vào storyboard cho đến khi file cục bộ tương ứng đã tồn tại.** Nếu việc tạo/tìm nguồn thất bại, dùng một SVG/path/shape đã đăng ký phù hợp, hoặc bỏ layer ảnh đó và thiết kế lại cảnh.
9. Chạy `node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json` và `node scripts/validate-assets.mjs <slug>`. Sửa lỗi. Có thể báo cáo các cảnh báo nhưng chúng không nên chặn bản preview, **trừ cảnh báo về hook/phần kết (hoặc cấu trúc/thời lượng Reels): phải sửa trước khi tạo giọng đọc** (sửa sau phải tạo lại giọng).
10. Giọng đọc là mặc định, không cần người dùng yêu cầu riêng. Kiểm tra VieNeu bằng `http://127.0.0.1:8787/api/health` (theo `config/tts.json`):
   - **Đang chạy:** thực thi `node scripts/generate-voiceover.mjs <slug>` (một đoạn WAV cho mỗi cảnh, ghi `audioPath`/`audioDurationSec` vào storyboard), **chỉ khi người dùng đã cho phép nhạc nền** thì gắn bằng `node scripts/set-music.mjs <slug> [trackId]` (không có trackId thì dùng track CC0 mặc định của định dạng, xem `docs/music-library.md`; nếu không có track phù hợp, render không nhạc và nói rõ trong báo cáo), rồi render bằng `node scripts/render-video.mjs <slug>`.
   - **Không chạy:** render bản không tiếng bằng `node scripts/render-video.mjs <slug>`. Không được cài đặt, khởi động hay sửa app VieNeu.
   - Tuyệt đối không tổng hợp một track dài trọn video cho job đồng bộ mới.
11. Xác minh rằng file MP4 tồn tại và kiểm tra bằng `npx remotion ffprobe` xem có stream audio hay không. Báo cáo đường dẫn, thời lượng, cho biết video dùng audio đồng bộ theo từng cảnh hay một track dài trọn video kiểu cũ (legacy), và video có nhạc nền hay không (track nào). **Nếu video không có tiếng, phải nói rõ điều đó ngay câu đầu của báo cáo**, kèm lệnh để người dùng tự khởi động VieNeu (`providers\vieneu\app\.venv\Scripts\python.exe providers\vieneu\app\server.py --host 127.0.0.1 --port 8787`) và hai lệnh chạy lại: `node scripts/generate-voiceover.mjs <slug>` rồi `node scripts/render-video.mjs <slug>`.

## Định hướng hình ảnh

Mặc định: Premium Editorial Cutout + Hand-drawn. Dùng cutout tư liệu thật cho người/địa điểm/sự kiện có thật, minh họa editorial 2D cho khái niệm, và SVG cho sơ đồ/chú thích. Chỉ dùng Reference Board để định hướng style. Giữ hero visual nổi bật, với một số ít yếu tố phụ trợ. Tránh icon chung chung, quá tải asset trang trí, lưới card và slide tĩnh.

## Quy tắc về tốc độ và sự đơn giản

- Không được tạo các kế hoạch dài riêng biệt trừ khi người dùng yêu cầu.
- Không được tạo asset brief cho từng chi tiết trang trí nhỏ.
- Tái sử dụng các asset đã được phê duyệt khi phù hợp.
- Không được gọi skill Visual Art thành ba lượt riêng hiển thị cho người dùng.
- Không được yêu cầu tự chấm điểm 90/100 trước khi render preview.
- Ưu tiên hoàn thành một bản render đầu tiên dùng được hơn là tạo ra các tài liệu kế hoạch dài dòng.
- Giữ narration của mỗi cảnh là một ý ngắn về mặt ngữ nghĩa (thường một hoặc hai câu, khoảng 5–15 giây). `scene.narration` là chính xác văn bản sẽ được tổng hợp giọng cho cảnh đó. Không được để toàn bộ voiceover lệch khỏi narration lưu trong các cảnh.
- Chỉ dừng lại khi gặp trở ngại thật sự: thiếu dependency của dự án, công cụ bắt buộc không khả dụng, thiếu file asset thực tế không thể thay thế, hoặc storyboard không hợp lệ.

## Thumbnail tùy chọn

Sau khi render video `youtube-long` thành công, hãy cho người dùng biết họ có thể tạo thumbnail để đăng tải bằng `/explainer-thumbnail <job-slug> [youtube|shorts]`. Không được tự động chạy nó trừ khi được yêu cầu.
