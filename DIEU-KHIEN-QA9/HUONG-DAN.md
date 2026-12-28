# QA9 trên ThingBot ESP32-C3

**Không nhả cóc khi xe đang treo.** Khi hết giờ, bấm Select ngay. Cóc cơ khí phải tự giữ tải sau khi cả bốn động cơ tắt. Không dựa vào phần mềm để đỡ xe.

## Nạp và kiểm thử

Dùng Arduino IDE với gói esp32 của Espressif 4.0.0 và thư viện PS2X tương thích ESP32, cùng phiên bản với cặp PS2X_lib.h/.cpp trong tham-khao. Cài cặp này dưới dạng thư viện PS2X_lib nếu chưa có. Wire, FreeRTOS và watchdog đi kèm gói bo. Sketch ghi thanh ghi PCA9685 trực tiếp qua Wire, không cần thư viện PWM.

Biên dịch bằng dòng lệnh (PowerShell):

```powershell
& "$env:USERPROFILE\arduino-cli\arduino-cli.exe" --config-file "$env:USERPROFILE\arduino-cli\arduino-cli.yaml" compile --fqbn esp32:esp32:esp32c3:CDCOnBoot=cdc C:\3D\DIEU-KHIEN-QA9
```

Hoặc dùng Arduino IDE: Mở DIEU-KHIEN-QA9.ino, chọn ESP32C3 Dev Module (`esp32:esp32:esp32c3`), chọn cổng USB, Verify rồi Upload. Serial Monitor 115200. Không bật Wi-Fi hoặc Bluetooth. Chạy thử C99 trên máy tính từ thư mục dự án bằng `C:/3D/AI_TEAM/runs/bun.exe test ./kiem_thu/logic.test.ts`.

## Điều khiển

| Nút | Tác dụng |
|---|---|
| Start | Sau BOOT 10 giây, thả cả hai cần giữa ít nhất 300 ms rồi bấm mới. Lặp lại sau khi khóa. |
| Select | Dừng ngay, giữ máng, kẹp và tay, đưa cửa về chặn và cóc về khóa. Quá 150 ms thiếu gói tốt cũng khóa. |
| Trái dọc, phải ngang, L1 | Tiến/lùi, quay, giữ L1 để giảm lệnh xuống 15% trước bù PWM. |
| R1, R1 + X | Giữ thu bóng. Khi giữ R1, bấm X để đảo tối đa 0,5 giây. Thả X để thu lại. |
| Trái / lên / phải / xuống | Đưa máng tới ô Chữa Cháy 68° / Rãnh 1 62° / Rãnh 2 36° / Rãnh 3 28°. L3 gập máng. |
| R2 | Bấm một lần khi đã đứng yên và máng mở ổn định. Khóa lái và giữ máng trong chu kỳ xả. |
| Tam giác | Đổi tay cờ giữa gập (154°) và đưa tới (6,5°). Khi đang cắm thì nâng về đưa tới trước. |
| L1 + tam giác | Đổi giữa đưa tới và cắm (−6,2°). Không có tác dụng khi tay đang gập. |
| Vuông, Tròn | Kẹp cờ, nhả cờ. Chỉ nhả được khi tay đã ở tư thế cắm. |
| L2 + lên | Đang khóa. Khi mở khóa: giữ để cuốn tời khi xe đứng yên, máng gập, M3 tắt và MG996R đứng yên. Buông để dừng. L2 chặn chọn máng. |
| L2 + R3 + xuống | Đang khóa. Khi mở khóa: chỉ thử không tải, xe đứng yên, máng gập, M3 tắt. Giữ đủ 1 giây thì tời cuốn 0,5 giây cho cóc hết tải, rồi S5 mới nhả. Nhả xong tời tắt. Buông để khóa lại. Không có lệnh xả tời. |

Còi ở 2:10 và 2:30 tính từ lần ARMED đầu, kể cả thời gian khóa. AUTO_STOP mặc định 0 vì Start sớm có thể làm xe dừng sớm. Đặt 1 để khóa ở 180 giây đến khi khởi động lại.

**Leo đang khóa** bằng `CLIMB_ENABLED 0` trong `cau_hinh.h`. Chỉ đổi thành 1 sau khi thử tải có dây bảo hiểm.

## Cách thả bóng

Số mô phỏng theo `CHE-TAO-QA9/NHAP-CHUA-GUI-IN/README.md`, chưa thử bóng thật và đang được kiểm lại.

| Nơi thả | Nút | Góc | Vị trí xe | Số quả mỗi chỗ |
|---|---|---:|---|---|
| Rãnh 3 | xuống | 28° | tiến tới khi hai vít cữ trên khay thu tì chân núi | 4 đến 5 |
| Rãnh 2 | phải | 36° | từ chỗ tì đó lùi khoảng 31 mm, với vít cữ đã đẩy ra thêm 5 mm | tối đa 4 |
| Rãnh 1 | lên | 62° | hạ máng trước, tiến chậm tới khi vít cữ ở chụp chạm vách Rãnh 2 | 1 đến 2 |
| Ô Chữa Cháy | trái | 68° | mũi xe vào trong ô khoảng 100 mm | thả hết rồi lùi thẳng ra |

Rãnh đã có bóng thì đứng yên thả tiếp, quả sau dồn quả trước dọc rãnh. Không xoay xe giữa các quả. Muốn đổi chỗ thì gập máng, chạy sang mặt khác rồi căn lại.

Giữ L1 và tiến chậm khi tì núi, vì đẩy mạnh thì xe xoay.

Cách chia một chuyến 9 bóng xanh (đề xuất theo VIEC-8): 4 quả Rãnh 3, 4 quả Rãnh 2, 1 quả Rãnh 1.

## Thứ tự thử khi kê cao bánh

1. Cố định xe, tháo tải tời, tách liên kết servo và chuẩn bị ngắt nguồn. Kiểm tra SDA 8, SCL 9, M3 B kênh 6, S5 kênh 8. PS2 theo CLK/CMD/CS/DAT là 6/2/10/7.
2. Bật nguồn với cần lệch. Bánh phải đứng yên. Trong BOOT, S5 khóa trước, S1 và S4 nhận xung lần lượt. Góc ban đầu không có phản hồi, servo có thể giật khi nhận xung đầu. Đo và chỉnh trước khi lắp liên kết.
3. Thử Start, L1, tiến, quay, đảo chiều, Select. Rút đầu thu khi đang chạy, kiểm tra khóa và yêu cầu Start mới. Xem Serial để phân biệt toàn FF và sai analog. Kiểm tra cả khi tắt riêng tay cầm vì đầu thu có thể lặp gói cũ.
4. Thử M3 và gỡ kẹt. Thử từng mức máng, xả một bóng, giữ R2 để kiểm tra không lặp. Thử kẹp và tay cờ. Xác nhận các MG996R chạy lần lượt.
5. Thử khóa liên động tời, cóc không tải, mất sóng và reset. Kiểm tra còi, đồng hồ và Select. PCA9685 có thể giữ PWM đến khi watchdog khởi động lại và I2C xóa được kênh. Nếu bus hỏng phải ngắt nguồn.

## Phải đo trong cau_hinh.h

- Địa chỉ PCA, tần số thực 50 Hz, xung min/max, bù, dấu, giới hạn và tốc độ từng servo. Góc xuất bằng bù cộng dấu nhân góc cơ khí, sau đó giới hạn. Đo cả góc kẹp/nhả, khoảng chờ ban đầu và ổn định.
- Góc máng lấy từ mô phỏng máng có chụp cứng (README của bản nháp chế tạo), chưa thử bóng thật. Sửa ở `SLOPE_FIRE`, `SLOPE_R1`, `SLOPE_R2`, `SLOPE_R3`. Góc là độ dốc so với phương ngang, −90° là gập.
- Xe không có cảm biến đo khoảng cách. Khoảng cách trong mục Cách thả bóng cần cữ chặn hoặc vạch ngắm, và phải đo lại trên núi thật.
- S1 quét 158°, gần hết tầm 180° của MG996R. Lắp đĩa servo sao cho cả −90° và 68° đều chưa chạm cữ trong servo, rồi chỉnh hàng S1 trong `CALIBRATION`.
- S4 quét 160,2°: servo 170,1 khi gập, 22,6 khi đưa tới, 9,9 khi cắm. Lắp đĩa horn khi servo ở 90° và tay ở 73,9°.
- S5: servo 90 khi khóa, 75,5 khi nhả. Chiều quay của S4 và S5 suy từ bản vẽ. Phải thử chiều khi chưa lắp tay vào servo, nếu ngược thì đổi dấu và tính lại bù trong `CALIBRATION`.
- `UNLOAD_MS` là giả định. Đo xem 0,5 giây có đủ làm cóc hết tải không.
- Chỉnh thời gian giữ S3 để chỉ lọt một bóng.
- Tâm cần, chiều dây từng động cơ, hệ số hai bánh, PWM khởi động, mức thu/đảo/tời và thời gian trôi sau khi dừng. Không có cảm biến xác nhận chuyển động, số bóng hoặc tải treo.
- Đo chu kỳ đọc, độ trễ dừng, thời gian watchdog và độ nghe rõ của còi thụ động dùng chung PWM 50 Hz.
- Sụt áp: servo MG996R và động cơ lấy điện chung từ ThingBot. Nếu mạch khởi động lại giữa trận, xe phải chờ lại 10 giây, đồng hồ trận mất và servo mất lực trong chốc lát. Phải thử tải nặng nhất trước khi thi.

Ngày 28/12/2026 đã biên dịch được cho ESP32-C3 bằng Arduino CLI 1.6.1 và gói esp32 4.0.0, không có cảnh báo. Chưa nạp vào mạch.