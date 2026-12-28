# Việc 4: FIFO động, cửa xả S3, nạp quá nhịp, quỹ đạo bóng

Mẫu xe: QA9 F1-610, M3 cải tiến, thư mục `share9`. Bản gốc không bị sửa. Tôi chạy một bản sao có thêm tham số chỉnh; ở tham số gốc, bản sao cho kết quả trùng bản gốc (9/9, 31,80 s). **Tất cả là số mô phỏng, chưa có thử thật.**

## Kết luận

1. **Cửa S3 nhả đúng một quả nếu servo đạt từ khoảng 420°/s.** Ở 400°/s trở xuống bắt đầu có lần nhả hai quả, ở 200°/s thì gần như lần nào cũng hai.
2. **Cách sửa rẻ nhất: hạ trục S3 xuống 7 mm.** Khi đó mọi ca đã thử, xuống tới 200°/s, đều nhả đúng một quả.
3. **Kết quả "9/9 nằm phẳng trong khay" không dùng được.** Mã chặn tốc độ bóng ở 1.100 mm/s, trong khi bóng rơi thật đạt khoảng 2.000 mm/s. Bỏ mức chặn và cho bóng nảy bình thường thì 0/9 quả ở lại khay.
4. **Khay đó cũng không có trong luật.** Khu vực Chữa Cháy là ô 600 × 600 mm kẻ trên sàn, không thành chắn. Máng S1 cần thả bóng chậm hơn nhiều.
5. **Nạp chịu được khoảng một quả mỗi 1,13 s** ở 90 vòng/phút. Đẩy bóng vào dày hơn thì có quả không vào được.

## Phần nào là vật lý, phần nào là chuyển động dựng sẵn

| Phần | Bản chất |
|---|---|
| Bóng ở miệng nạp, thang, va chạm bóng với bóng, rơi, khay | Vật lý thật: lực tiếp xúc, ma sát, trọng lực, bước 0,2 ms (chú thích trong mã ghi 0,5 ms là sai) |
| Bóng trong máng U | Vật lý một chiều dọc tim máng: có trọng lực và va chạm, không có ma sát lăn, bóng không thể nhảy khỏi máng |
| Đai, cánh, rulo | Tốc độ cố định. Động cơ không bao giờ chậm lại hay kẹt, nên **mô phỏng không thể báo M3 bị kẹt** |
| Tay S3 | Quay đều 540°/s theo lịch thời gian, không có cảm biến và không tính lực |
| Lực kéo bóng về miệng nạp | Lực dựng thêm: kéo bóng tới 102 mm/s và kéo về tim họng |
| `f1Kinematics.ts`, `f1FullKinematics.ts` | Chuyển động dựng sẵn theo công thức, chỉ để minh hoạ |

## Cửa xả S3

Bóng đứng yên trong máng trước khi xả. Mỗi ca xả hết số bóng, đếm số quả ra trong từng lần mở. Tổng cộng 216 ca (`viec4/s3*.log`). Thứ tự vào trước ra trước đúng trong mọi ca.

| Điều kiện (thiết kế hiện tại) | Kết quả |
|---|---|
| 1, 2, 3, 5 hoặc 9 bóng trong máng | đúng một quả mỗi lần |
| Ø39,5 đến Ø41 | đúng một quả |
| Tay lệch −10° đến +10° | đúng một quả |
| Xe nghiêng dọc máng −6° đến +4°, cản lăn 0 đến 0,13 | đúng một quả |
| Servo 540 đến 420°/s | đúng một quả |
| Servo 400 và 300°/s | có 1 lần nhả hai quả trong 9 bóng |
| Servo 200°/s | 4 lần nhả hai quả |
| Servo 130 và 100°/s | nhả 3 đến 4 quả một lần |
| Mở 0,15 s | có 1 lần không ra quả nào |
| Đóng 0,25 s | có 1 lần nhả hai quả |

Kết quả ở 0,15 s đóng lại đúng một quả, nên quan hệ không đều; đừng suy ra rằng đóng nhanh là an toàn. Lịch hiện tại (mở 0,62 s, đóng 0,72 s) là hợp lý.

**Vì sao nhả hai quả.** Chốt sau thôi chặn ở −10°, chốt trước chỉ bắt đầu chặn từ +19°. Trong 29° ở giữa không chốt nào giữ bóng.

| Hạ trục S3 | Vùng hở | Ca nhả sai trên 20 ca (Ø39,5/40/40,6; lệch ±5°; 500 đến 200°/s) |
|---|---|---|
| 0 mm | 29,3° | 12 |
| 3 mm | 13,5° | 9 |
| 5 mm | 2,8° | 3 (đều ở 200°/s) |
| **7 mm** | **hai chốt chồng 7,8°** | **0** |
| 9 mm | hai chốt chồng 18,5° | 0 |

**Đính chính 28/12, 13:20.** Bảng đầu tiên dời hai chốt trên tay servo chứ chưa hạ trục. Đã chạy lại với đúng trục servo hạ xuống (`s3_ha_truc.ts`). Kết luận 7 mm không đổi.

Ở 7 mm, khi mở chốt sau vẫn cách bóng 6,7 mm (hạ 9 mm thì còn 4,8 mm, nên chọn 7). Chưa kiểm va chạm của thân servo và gá sau khi hạ; cần làm trên bản vẽ.

**Loại servo.** Mã ghi MG90S, nhưng luật RE02 chỉ cho SG90 và MG996R. SG90 thường ghi 0,10 đến 0,12 s/60° ở 4,8 V, tức 500 đến 600°/s không tải ([bản TowerPro](https://tams.informatik.uni-hamburg.de/lehre/2023ss/vorlesung/es/doc/sg90.pdf), [bản Kjell](https://www.kjell.com/globalassets/mediaassets/701916_87897_datasheet_en.pdf)). MG996R ghi 0,17 s/60°, tức 353°/s ([datasheet](https://people.ece.cornell.edu/land/courses/ece4760/FinalProjects/f2017/kmv48_rp625/kmv48_rp625/kmv48_rp625/MG996RTowerPro.pdf)), nên không dùng cho S3 nếu chưa hạ trục. Điện áp servo của ThingBot chưa biết; điện thấp hơn thì servo chậm hơn.

## Nạp bóng

| Ca | Vào máng | Ghi chú |
|---|---|---|
| Bóng cách 102 mm, xe 102 mm/s | 9/9 trong 16,3 s | bóng tới máng cách nhau 1,12 đến 2,26 s |
| Ø39,5; Ø40,6; bốn pha đai; bóng lệch ±35 mm | 9/9 | |
| M3 120 / 148 vòng/phút | 9/9 | |
| M3 60 vòng/phút | 8/9 | một quả bị đẩy ra bên |
| Bóng sát nhau (cách 41 mm), xe 102 mm/s | 7/9 | hai quả không vào trong 22 s |
| Bóng cách 60 mm, xe 102 mm/s | 7/9 | **không tin cậy**: bóng xuyên thành 12,9 mm |
| Xe 200 đến 306 mm/s, bóng dày | 4 đến 7/9 | **không tin cậy**: xuyên thành 4,5 đến 887 mm |
| Hai bóng song song | 3/9 | **không tin cậy**: xuyên 21,7 mm |

Các ca không tin cậy cho thấy mô hình hỏng khi bóng chen nhau. Chúng không chứng minh xe thật sẽ kẹt, cũng không chứng minh xe thật chạy được. Phải thử thật.

Năm cánh cách nhau 122 mm, đai chạy 108 mm/s, nên giới hạn lý thuyết là một quả mỗi 1,13 s. Khi lái, tốc độ 100 mm/s qua đám bóng thưa là hợp lý; gặp đám dày thì nhấp từng nhịp.

Máng U chứa 9 quả là gần đầy. Trong xe thật không có gì chặn quả thứ 10: cửa chéo gạt bóng dư chỉ có trong mô phỏng 12 bóng. Người lái phải dừng M3 khi đủ 9.

## Quỹ đạo xả

| Hệ số nảy giữa bóng và khay | Giữ mức chặn 1.100 mm/s | Bỏ mức chặn |
|---|---|---|
| 0,10 (giá trị trong mã) | 9/9 | 9/9 |
| 0,3 / 0,5 / 0,6 | 9/9 | **0/9** |
| 0,7 / 0,8 / 0,9 | 8 / 8 / 7 | **0/9** |

Bóng qua đúng miệng máng với khoảng 860 mm/s theo phương ngang (bản đầu ghi 912, là số đo khi bóng đã đi quá miệng khoảng 10 mm), rơi khoảng 0,14 s rồi nảy qua thành khay cao 32 mm. Trên sàn phẳng, bóng lăn thêm khoảng 0,5 đến 2,5 m (cản lăn giả định 0,05 đến 0,01), tức ra khỏi ô 600 mm.

Để bóng dừng trong khoảng 0,3 m, tốc độ ngang khi chạm sàn nên dưới khoảng 300 mm/s. Hướng làm: hạ miệng máng sát sàn, thêm tấm chắn mềm hoặc rèm ở miệng, giảm dốc đoạn cuối. Xem `VIEC-6-KIEM-BAN-NHAP.md` cho phương án đã tính.

## Hệ số đang giả định, cần thử thật

| Hệ số | Đang dùng | Cách thử |
|---|---|---|
| Độ nảy bóng trên sàn sân và nhựa in | 0,10, gần như chắc chắn quá thấp | thả từ 30 cm, quay video, đo độ cao nảy |
| Cản lăn trong máng U | 0 | nghiêng máng in thử tới khi bóng tự lăn |
| Ma sát sàn / máng S1 | 0,25 / 0,16 | kéo bóng dán chặt bằng cân lò xo |
| Tốc độ S3 dưới tải và điện áp thật | 540°/s | quay chậm khi gắn đủ tay và chốt |
| Độ cứng mút rulo | 0,085 N/mm | ép mút trên cân |
| Khối lượng, đường kính bóng | 2,7 g, Ø40 | cân và đo 10 quả của ban tổ chức |

**Thử quan trọng nhất:** gá thử cửa S3 với 9 bóng thật, xả 20 lượt, ghi số lần ra 0, 1 và 2 quả.

Chạy lại: `bun viec4/tao_ban_sao.ts`, rồi `s3.ts`, `s3_sua.ts`, `s3_gop.ts`, `s3_ha_truc.ts`, `khoa.ts`, `nap.ts`, `quydao.ts`, `quydao_bo_tran.ts`, `san.ts`.
