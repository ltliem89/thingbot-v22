# Việc 7: đặt bóng lên núi thật và thả vào ô Chữa Cháy

Ngày 28/12/2026. Thay phần "Đặt lên núi" của VIEC-6. **Mọi tỉ lệ là mô phỏng với hệ số giả định, chưa thử trên xe thật.** Các góc và khoảng cách chỉ dùng để bắt đầu thử.

> **Cập nhật:** bản nháp mới dừng gần núi hơn, nên Rãnh 3 dùng 28° thay 22°, và nên chia 4 / 4 / 1 quả. Xem `VIEC-8-KHOI-LUONG-GOC-S1.md`.

## Kết luận

1. **Núi thật có rãnh lõm và gờ ngoài.** Nó không phải bậc đặc, cũng không có tấm nhô như `field.ts`. Khoảng cách trong VIEC-6 và trong việc A của Codex đều bỏ.
2. **Cả ba rãnh đều tới được**, kể cả Rãnh 1, với chụp cứng 60 mm gập 25°.
3. **Đứng yên mà thả, không xoay xe.** Quả sau tự dồn quả trước dọc rãnh. Xoay xe làm kết quả xấu đi rõ rệt.
4. **Rãnh 3 dễ nhất:** tì mũi xe vào chân núi, máng 22°, thả được khoảng 6 quả.
5. **Không nên bỏ hẳn Rãnh 1.** Một quả ở đó đáng 25 điểm nếu núi có cờ và đã có bóng ở Rãnh 2, Rãnh 3.

## 1. Hình dạng núi

Luật cho cao độ 15 / 50 / 95 / 130 / 160 mm và dẫn tới bản vẽ sân Onshape, nhưng phần chữ không nhắc tấm nhô nào. Tôi cắt đôi núi trong bản vẽ đó rồi đo trên ảnh (sai số khoảng ±2 mm, một mặt cắt):

| Rãnh | Đáy rãnh | Đỉnh gờ | Rộng lòng |
|---|---:|---:|---:|
| Rãnh 1 | 5 mm | 15 mm | 38 mm |
| Rãnh 2 | 79 mm | 95 mm | 40 mm |
| Rãnh 3 | 115 mm | 130 mm (luật; ảnh đo được 124) | 37 mm |

Vậy cao độ trong luật là đỉnh gờ. Lòng rãnh vừa một hàng bóng Ø40. Lỗ cờ là một ống nhô lên. Núi méo, nên mỗi mặt có thể khác vài mm.

`field.ts` còn sai cách xếp: bốn núi nằm thành ô 2 × 2 giữa sân, không phải một hàng.

## 2. Góc máng và khoảng cách

d là khoảng cách từ mũi xe tới chân núi. Tôi tính 2D, Codex tính 3D bằng mã riêng; hai bên dùng chung mặt cắt núi.

| Rãnh | Góc máng | d nên dùng | Codex, một quả | Tôi, gần điểm đó |
|---|---:|---:|---:|---:|
| Rãnh 1 | 62° | 6 (6 đến 9) | 93% | 92% ở d 5, nhưng 42% ở d 10 |
| Rãnh 2 | 34° | 26 (14 đến 42) | 100% | 100% ở 36°, d 10 đến 30 |
| Rãnh 3 | 22° | 12 (0 đến 23) | 100% ở d 12, trên 80% trong cả dải | 100% ở d 0 đến 15 |

- Rãnh 3 có thể căn bằng cách tì mũi xe vào chân núi. Luật cho phép chạm và tì.
- Rãnh 2 **không** được tì sát: ở 38 đến 40°, d 0, bóng kẹt trong chụp. Cần vạch hoặc cữ 26 mm.
- Rãnh 1 khó căn nhất. Phương án khác là 64°, d 2: quả đầu nằm lại 55/61 ca (90%), còn d 0 chỉ 67%.

## 3. Khi rãnh đã có bóng

Xe đứng yên, thả 6 quả cách nhau 1,5 s (Codex, 101 ca, % nằm lại từng quả):

| Rãnh | Quả 1 đến 6 | Nên thả mỗi chỗ |
|---|---|---|
| Rãnh 1, 62°, d 6 | 93, 95, 90, 91, 68, 72 | 1 đến 2 quả |
| Rãnh 2, 34°, d 26 | 100, 96, 97, 97, 79, **0** | tối đa 4 quả, rồi sang mặt khác |
| Rãnh 3, 22°, d 12 | 100, 93, 98, 94, 88, 86 | 5 đến 6 quả |

Tôi chạy lại mô hình của Codex với xe tì sát núi (Rãnh 3, 22°, d 0, 61 ca): 97, 98, 97, 93, 90, 77%.

Xoay xe 5 đến 12° giữa hai quả thì từ quả thứ 3 hầu như hỏng ở cả ba rãnh, vì miệng máng lệch 100 mm so với tim xe nên xoay cũng làm đổi khoảng cách.

**Độ tin:** số của quả 1 đến 3 khá vững. Từ quả 4 trở đi mô phỏng chưa hội tụ: chia nhỏ bước thời gian thì Rãnh 3 quả 4 giảm từ 94 còn 80%, quả 6 từ 86 còn 77%.

## 4. Ô Chữa Cháy

Luật không có điều nào cấm xe vào ô. Bóng phải nằm trên sàn hoặc chạm vạch, và không còn trong xe. Trong bản vẽ, hai ô nằm ở góc sân, có rào cao 300 mm ở hai cạnh.

| Mũi xe so với vạch gần | 65° | 70° |
|---|---:|---:|
| Còn cách 100 mm | 96% | 39% |
| Vừa tới vạch | 100% | 92% |
| Vào trong 100 mm | 100% | 99% |

Codex được 61% ở vạch với 70°, vì tính sân mở và dải hệ số khác. Hai bên cùng cho thấy vào sâu hơn thì tốt hơn. **Cách dùng: máng 65 đến 70°, lái mũi xe vào trong ô khoảng 100 mm, thả hết rồi lùi thẳng ra.** Rào chỉ được mô hình đơn giản (nảy lại 36%); chưa xét bóng dội về gầm xe hoặc va nhau.

## 5. Điểm và chiến thuật

Điểm nhiệm vụ, trước hệ số leo, một chuyến 9 bóng xanh lên một núi còn trống và xe cắm cờ ở núi đó. Giả sử mọi quả đều vào.

| Cách chia Rãnh 3 / 2 / 1 | Bóng | Cờ | Tổng |
|---|---:|---:|---:|
| 6 / 3 / 0 | 120 | 20 | 140 |
| **6 / 2 / 1** | 115 | 40 | **155** |
| 0 / 9 / 0 | 90 | 20 | 110 |
| 9 bóng cam vào ô Chữa Cháy | 45 | | 45 |

- Bỏ Rãnh 1 mất 20 điểm cờ mỗi núi có cờ, trừ khi đội khác đã đặt một quả ở đó. Ngoài ra không mất gì, vì cùng quả đó lên Rãnh 2 hay 3 được nhiều điểm hơn.
- Một quả thử vào Rãnh 1 đáng 25 điểm so với 10 ở Rãnh 2, nên đáng thử khi xác suất vào trên **40%**.
- Nhờ một đội bạn đặt quả Rãnh 1 thì khỏi phải căn cữ khó.

**Đề xuất:** Human Player nạp toàn bóng xanh. Tì vào núi thả 6 quả lên Rãnh 3, lùi 26 mm thả 2 quả lên Rãnh 2, thử 1 quả ở Rãnh 1, rồi cắm cờ. Chuyến sau sang mặt khác hoặc núi khác. Bảng này chưa tính thời gian chạy, nạp và leo.

## 6. Cần làm

1. **Hỏi BTC:** luật ghi bóng phải "tựa vào thân núi". Rãnh rộng gần bằng bóng, vậy bóng nằm trong rãnh nhưng chỉ chạm gờ ngoài có được tính không?
2. In một đoạn núi theo `nui.json`, hoặc đo núi thật: cao gờ, rộng rãnh, ở vài mặt.
3. Thử 20 quả cho từng dòng ở mục 2, rồi 6 quả liên tiếp ở Rãnh 3 và 4 quả ở Rãnh 2.
4. Kiểm mũi xe và chụp có chạm núi không. Mô phỏng chưa gồm tai vít và ổ dò của chụp.
5. Sửa `field.ts` theo núi thật trước khi dùng mô phỏng web để luyện lái. Tôi chưa sửa.

Tệp: `viec7/` (mã 2D và lần chạy lại), `../codex-28-12/D-nui-that/` (đề, mã, kết quả và mặt cắt `nui.json`).
