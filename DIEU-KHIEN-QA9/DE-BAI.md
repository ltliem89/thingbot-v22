# Đề bài: chương trình điều khiển robot QA9 trên mạch ThingBot

Viết bản đầu, tiếng Việt trong chú thích và tài liệu. Chỉ ghi file trong thư mục này. Không sửa DE-BAI.md và tham-khao/. Không dùng git, không tải gì từ mạng.

## Phần cứng
- Mạch ThingBot, ESP32-C3, fqbn esp32:esp32:esp32c3, PCA9685 qua I2C SDA 8, SCL 9, PWM 50 Hz.
- Kênh PCA9685 và chiều quay: theo tham-khao/core_generator.ts và ThingBlock_ThingBotExtended.h (nguồn chính thức của ThingEdu). Chú ý M3_B là kênh 6, vì kênh 8 là SERVO_5.
- PS2 theo ps2_generator.ts: CLK 6, DOUT(CMD theo tên biến thư viện) 2, CS 10, DIN 7. Đối chiếu đúng thứ tự tham số config_gamepad trong PS2X_lib.h rồi dùng y nguyên lời gọi của ThingBlock.
- M1 bánh trái, M2 bánh phải, M3 thu và nâng bóng, M4 tời leo. Động cơ TT 1:90, nối thẳng ThingBot. Không encoder, không cảm biến.
- S1 MG996R máng xả: dốc 68° ô Chữa Cháy, 62° Rãnh 1, 36° Rãnh 2, 28° Rãnh 3, −90° gập (cập nhật 28/12, bản nháp chế tạo). S2 SG90 kẹp cờ. S3 SG90 cửa định lượng: +40° chặn trước (nghỉ), −40° nhả một bóng, rồi về +40°. S4 MG996R tay cờ: 154° gập, 6,5° đưa tới, −6,2° cắm. S5 MG996R nhả cóc: 0° khóa, 14,5° nhả, cuốn hết tải trước.
- Góc trên là góc cơ khí. Góc servo thật chưa đo: mỗi servo cần bù (offset), chiều (dấu), giới hạn min và max trong cấu hình.

## Luật
Chỉ điều khiển bằng PS2, không bật Wi-Fi hay Bluetooth. Robot đứng yên trong 10 giây khởi động. Phải dừng ngay khi hết giờ. Khi treo, cóc cơ khí giữ xe sau khi mọi động cơ đã dừng.

## Chức năng
- Trạng thái: BOOT, DISARMED, ARMED, STOP_LATCH. Bật nguồn thì tắt hết động cơ. Phải để cần giữa ít nhất 300 ms rồi bấm Start mới ARMED.
- Mất gói PS2 hợp lệ quá 150 ms: dừng mọi động cơ và khóa. Phải giữa cần và bấm Start lại. Select: dừng ngay.
- Phân biệt đầu thu không cắm (toàn 0xFF) và chế độ analog sai.
- Khi dừng: M1 đến M4 bằng 0, S5 về khóa, hủy chuỗi thao tác. S2 giữ nguyên kẹp để không rơi cờ, S1, S4 giữ vị trí.
- Bật watchdog của ESP32, vì PCA9685 vẫn giữ PWM cũ khi chip treo. Khi khởi động lại phải xóa mọi kênh trước tiên.
- Lái: cần trái dọc là tiến lùi, cần phải ngang là quay. Vùng chết 0,08 vào và 0,06 ra, tăng tốc và giảm tốc tối đa 2,0 và 3,0 đơn vị/giây, đảo chiều phải qua 0. L1 là chế độ chậm 15%. Có hệ số chỉnh lệch hai bánh và bù ngưỡng PWM tối thiểu để bánh bắt đầu quay.
- R1 giữ: M3 thu bóng. R1 cùng nút X: M3 đảo chiều, tối đa 0,5 giây mỗi lần bấm, để gỡ kẹt.
- R2 bấm: xả đúng một bóng, chỉ khi xe đứng yên và máng đã mở. D-pad chọn mức máng: cam, R1, R2, R3. Góc từng mức CHƯA BIẾT, đặt hằng số tạm và ghi rõ phải đo. L3: gập máng.
- Tam giác: bật/tắt vươn tay cờ. Vuông: kẹp. Tròn: nhả cờ, chỉ cho khi tay đang vươn.
- Leo: giữ L2 cùng D-pad lên thì M4 cuốn, chỉ khi xe đứng yên, máng gập và M3 tắt. Khi giữ L2 thì D-pad không chọn máng. Buông là M4 dừng. Chỉ nhả cóc bằng tổ hợp L2 + R3 + D-pad xuống giữ 1 giây; ghi rõ không được dùng khi xe đang treo. M4 không xả nhanh.
- Không cho hai servo MG996R chạy cùng lúc, không cho servo MG996R chạy cùng M4. Servo đi từng bước theo tốc độ giới hạn.
- Đồng hồ trận bắt đầu ở lần ARMED đầu tiên, không về 0 khi ARMED lại. Còi báo ở 2:10 và 2:30. Tự dừng ở 180 giây là tùy chọn, MẶC ĐỊNH TẮT, vì bấm Start sớm sẽ dừng sớm; trọng tài và người lái vẫn dừng bằng Select.

## File cần có
1. `robot_logic.h`, `robot_logic.c`: toàn bộ logic, C99 thuần, không gọi Arduino, không cấp phát động. Đầu vào là gói PS2 đã giải mã và thời gian ms; đầu ra là lệnh 4 động cơ (−1..1), 5 góc servo, còi. Phải biên dịch được bằng TinyCC. Dùng extern "C" cho C++.
2. `cau_hinh.h`: mọi hằng số chỉnh được, ghi [ĐÃ BIẾT] kèm nguồn hoặc [GIẢ ĐỊNH, PHẢI ĐO].
3. `DIEU-KHIEN-QA9.ino`: chỉ đọc PS2, gọi logic, ghi PCA9685, watchdog, Serial gỡ lỗi. Bỏ qua millis() tràn đúng cách.
4. `kiem_thu/logic.test.ts`: chạy bằng Bun, dùng `import { cc } from "bun:ffi"` để biên dịch robot_logic.c. Có thể viết thêm một file C bọc. Kiểm mọi điều kiện an toàn nêu trên, gồm mất sóng, khởi động khi cần lệch, đảo chiều, xả một bóng, khóa leo, tràn thời gian 32 bit.
5. `HUONG-DAN.md`: ngắn, gồm bảng nút, thư viện cần cài, cách nạp, thứ tự thử khi kê bánh lên cao, danh sách giả định phải đo.

Trình chạy Bun: C:/3D/AI_TEAM/runs/bun.exe. Nếu chạy được thì chạy kiểm thử và báo đúng kết quả. Không nói đã biên dịch cho ESP32 nếu chưa làm.
