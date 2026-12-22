# Giải mã cú sút phạt của Roberto Carlos (bản 2)

| Cần gì | Ở đâu |
|---|---|
| Video | `delivery/final.mp4` |
| Kịch bản | `script/voiceover.md` |
| Shot list | `storyboard/shot-list.md` |
| Kiểm chứng dữ kiện, giả định, ước tính | `research/fact-check.md` |
| Danh sách nguồn | `research/source-ledger.csv` |
| Mã dựng cảnh | `remotion/` |

## Render lại

Chạy từ thư mục gốc của dự án. Bước 2 chỉ cần khi sửa lời đọc.

1. `node jobs/cu-sut-phat-roberto-carlos-1997/storyboard/build-storyboard.mjs`
2. `<python của VieNeu> jobs/cu-sut-phat-roberto-carlos-1997/audio/make-voice.py` (thêm `--only SC004,SC023` để đọc lại vài câu)
3. `node jobs/cu-sut-phat-roberto-carlos-1997/remotion/prepare-audio.mjs`
4. `node jobs/cu-sut-phat-roberto-carlos-1997/remotion/make-sfx.mjs`
5. `node jobs/cu-sut-phat-roberto-carlos-1997/remotion/make-music.mjs`
6. `npx remotion render jobs/cu-sut-phat-roberto-carlos-1997/remotion/index.ts CuSutPhat raw.mp4 --crf=18 --gl=angle`
7. `ffmpeg -i raw.mp4 -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 256k -movflags +faststart jobs/cu-sut-phat-roberto-carlos-1997/delivery/final.mp4`

`--gl=angle` là bắt buộc: sân vận động vẽ bằng WebGL2, thiếu cờ này sẽ render rất chậm hoặc lỗi.

Xem trước: `npx remotion studio jobs/cu-sut-phat-roberto-carlos-1997/remotion/index.ts`

Không dùng `scripts/render-video.mjs` hay `scripts/generate-voiceover.mjs` cho job này.

## Sửa ở đâu

- Lời đọc, khoảng nghỉ, nhịp từng câu: `storyboard/build-storyboard.mjs`. Các file `video.json`, `voiceover.md`, `shot-list.md` được sinh ra từ đây.
- Cách đọc tên riêng: bảng `SAY` trong `audio/make-voice.py` (phiên âm IPA). Sửa một tên thì chạy lại các câu có tên đó.
- Thông số vật lý: `remotion/model.ts`. Đổi thông số thì phải soát lại các con số trong lời đọc.
- Chú thích có viền sáng: `Tag`, `Plate`, `CauseEffect` trong `remotion/ui.tsx`.
- Sân, khán đài, cầu thủ: `remotion/stage3d.tsx`.
- Độ căng của nhạc theo từng cảnh: bảng `LEVEL` trong `remotion/make-music.mjs`.
- File WAV và MP4 bị `.gitignore` của dự án bỏ qua, nên cần giữ riêng nếu chuyển máy.

## Bản quyền

Hình vẽ, mô phỏng, nhạc nền và hiệu ứng âm thanh đều tự tạo bằng mã trong `remotion/`. Font Noto Sans theo giấy phép SIL OFL. Giọng đọc từ VieNeu TTS (giọng Thiện Minh), cần tự kiểm tra điều khoản thương mại. Không có footage, nhạc hay ảnh của bên thứ ba. Điều này giảm rủi ro khiếu nại nhưng không phải lời bảo đảm.
