# Bảng kiểm chứng dữ kiện

Ngày kiểm tra: 22/12/2026. Mã nguồn S1-S14 nằm trong `source-ledger.csv`.

## 1. Dữ kiện đã xác minh

| Video nói | Nguồn | Ghi chú |
|---|---|---|
| 3/6/1997, Lyon, trận mở màn giải trước thềm World Cup | S3, S4, S7 | Một bài Physics World năm 2010 ghi "Paris"; các nguồn khác đều ghi Lyon |
| Đá phạt ở phút 21 | S3, S7 | |
| Hàng rào bốn cầu thủ Pháp, có Zidane | S3 | |
| Lùi 18 bước, tới vòng tròn giữa sân | S3 | |
| Cậu bé nhặt bóng, đứng cách khung thành mấy mét, cúi đầu né | S1, S3 | Video không nêu khoảng cách cụ thể |
| Barthez cũng tưởng bóng ra ngoài | S3 | |
| Sút bằng má ngoài chân trái, bóng xoay ngược chiều kim đồng hồ nhìn từ trên | S1, S3 | |
| Bóng vòng ngoài hàng rào, chạm mép trong cột rồi vào | S3, S4, S8 | Cột bên trái của Barthez, tức bên phải nhìn từ người sút |
| "Đến hôm nay, tôi không biết mình đã làm điều đó thế nào" | S4 | Lược dịch từ câu trích tiếng Anh năm 2017 |
| Roberto Carlos nói gió từ bên phải đưa bóng trở lại | S5 | Lời kể năm 2017, không phải số đo |
| Nhóm nhà vật lý ở Pháp (ESPCI, École Polytechnique), 2010, bắn bi xoay vào nước bằng ná cao su | S2 | |
| Barthez tin quả này hỏng | S3, S9 | |
| "Tôi nhắm vào chữ A trong La Poste", bóng đi chệch rất xa | S8 | Lời kể, xem mục 2 vì có bản kể khác |
| Ông tập nhiều cú tương tự; nói không bao giờ thử lại kiểu ấy | S4, S8 | Lời năm 2017. Năm 2019 ông có diễn lại tại nhà (S14), video ghi chú trên hình |
| Bóng rổ xoáy ngược thả từ đập Gordon, Úc, 2015, cao hơn 120 m, lao ra xa | S11 | Nguồn ghi 126,5 m. Hình trong video là tranh minh họa |
| Tàu chở hàng E-Ship 1 có bốn trụ quay, dùng hiệu ứng Magnus để góp lực đẩy | S12 | Tranh minh họa, không đúng chi tiết con tàu thật |
| Quang Hải ghi bàn đá phạt bằng chân trái trong tuyết, Thường Châu, 27/1/2018, "Cầu vồng trong tuyết" | S13 | Không có khoảng cách trong nguồn; đường bay, hàng rào trong hình là minh họa |
| Tên gọi hiệu ứng Magnus | S10 | |
| Bóng nặng 410-450 g | S6 | Khoảng 4,0-4,4 N; video ghi 4,2 N |

## 2. Dữ kiện các nguồn không thống nhất

| Dữ kiện | Các giá trị | Cách xử lý trong video |
|---|---|---|
| Khoảng cách | 30 m (S1), khoảng 35 m (S2), 33,13 m (S7), 40 yard = 36,6 m (S8) | Nói thẳng là không thống nhất, chọn 35 m theo S2 |
| Ông nhắm vào đâu | S8: chữ A trong tấm biển La Poste. S9: khoảng giữa cột cờ góc và "quarter circle" (nguyên văn, có thể là cung phạt góc). S3: cột dọc | Kể theo S8, rồi nói ngay "có lần khác ông lại kể khác đi, nên ta đừng vội đóng đinh". Không kết luận đó là cú sút hỏng |
| Vì sao đoạn cuối cong gắt | S1: dòng khí chuyển từ rối sang tầng khi bóng chậm lại. S2: đường xoắn ốc do tốc độ giảm mà độ xoáy còn | Video chỉ kể cách giải thích của S2 |

## 3. Số ước tính lấy từ nguồn

| Số trong video | Nguồn | Mức chắc chắn |
|---|---|---|
| "Ước tính, hơn mười vòng, mỗi giây" | S1 | Tác giả viết "perhaps". Video nói rõ là ước tính |
| Lực khoảng 3,5 N | S1 | Cho một quả đá phạt điển hình 25-30 m/s, không phải riêng cú này |
| Đẩy ngang bằng hơn 80% sức nặng của bạn | Tính tay | 3,5 N chia 4,2 N, khoảng 83%. Đây là phép so sánh tỉ lệ, không phải lực tác dụng lên người |
| Lon nước 330 ml khoảng 3,5 N | Tính tay | 330 g nước cộng vỏ lon, khoảng 0,35 kg |

## 4. Kết quả từ mô hình minh họa (`remotion/model.ts`)

Phương trình và hệ số lấy từ S2 (L = 54 m, S = 0,21, bán kính 10,5 cm, cho bóng đá nói chung).

| Video nói | Mô hình cho ra |
|---|---|
| Có xoáy và không xoáy cách nhau khoảng 3 m sau 35 m | 3,13 m |
| Lệch chưa tới 1 m sau 20 m | 0,92 m |
| Quãng đường gấp 1,75, độ lệch gấp hơn ba lần | 3,4 lần |
| Còn hơn một nửa tốc độ khi tới khung thành | 53% |
| Cong gắt gần gấp đôi lúc rời chân | 1,89 lần |
| Từ chân tới lưới bóng quay khoảng 16 vòng | 11,1 vòng/giây trong 1,47 giây, khoảng 16,4 vòng |
| Cho xoáy một nửa, bóng vẫn ra ngoài | Trượt cột khoảng 1,4 m |
| Không xoáy, bóng ra ngoài gần 3 m | 2,97 m |
| Lệch ra ngoài thêm 1 độ thì không còn bàn thắng | Bóng tới 4,11 m, cột ở 3,66 m |
| Từ nửa đường tới lưới chưa đầy một giây | 0,85 giây |
| Hướng bay đổi khoảng 11 độ | 11,5 độ |
| Kéo thẳng từ nửa đường thì trượt cột khoảng 80 cm | 0,80 m |

## 5. Giả định của chúng tôi, không có nguồn

- Tốc độ đầu 35 m/s. S1 chỉ nói "có lẽ trên 30 m/s".
- Bóng đặt lệch phải 4 m so với giữa khung thành. S1 chỉ nói "hơi chếch phải".
- Bóng vào lưới ở độ cao 0,9 m, cách giữa khung thành 3,5 m.
- Góc sút 4,3 độ sang phải và 15 độ lên cao: được giải ngược để bóng tới đúng điểm trên.
- Trục xoay thẳng đứng tuyệt đối, độ xoáy không giảm, không có gió.
- Vị trí thủ môn, cậu bé nhặt bóng và từng người trong hàng rào.
- Vị trí tấm biển La Poste sau khung thành: đặt để minh họa, video có ghi chú.
- Trong hình, bóng được phóng to và xoay chậm hơn thật để mắt theo kịp.

Vì điểm vào lưới được chọn trước, mô hình **không chứng minh** cú sút diễn ra đúng như vậy. Nó cho thấy một cú xoáy ở mức thông thường của bóng đá đủ tạo ra độ lệch cỡ đó.

## 6. Đã cố ý không đưa vào video

- Tốc độ 105 dặm/giờ và các con số tương tự: không nguồn nào gắn với cú sút này.
- Khoảng cách "mười yard" của cậu bé nhặt bóng: chỉ thấy ở Wikipedia.
- Khoảng cách và tốc độ cú sút của Quang Hải: không tìm thấy nguồn.

## 7. So sánh dùng cho dễ hiểu

Cánh cửa, mái chèo, viên bi trên bàn nghiêng và kim đồng hồ là ví dụ tương tự, không phải bằng chứng. Viên bi trên bàn nghiêng có quy luật gần với quả bóng: lực ngang tác dụng lâu hơn trên cùng quãng đường khi vật đi chậm.

