# Thiết kế theo vai trò người dùng

Mở khi việc từ cỡ M trở lên, trước khi chia khối và trước khi chọn màu. Mục đích: mỗi trang, mỗi khối có mặt vì
một người cụ thể đang cần làm xong một việc, không phải vì "website nào cũng có phần đó".

## 1. Ghi ai dùng

Hai đến bốn vai trò là đủ. Vai trò là **người trong một hoàn cảnh**, không phải nhóm tuổi: "người đặt bàn cho sáu
người ngay tối nay" dùng được, "nữ 25–35, thu nhập khá" thì không. Đừng quên người quay lại (tra đơn, đổi lịch, hỏi
bảo hành) và người quyết định thay người dùng (phụ huynh, kế toán, quản lý).

Điền bảng ở mục "Vai trò người dùng" của `DESIGN-NOTES.md`:

| Vai trò | Hoàn cảnh, thiết bị | Việc cần xong | Lo gì khi bấm | Cần thấy gì để yên tâm | Đường đi | Nguồn |
|---|---|---|---|---|---|---|
| Người mua bàn lần đầu | Tối, điện thoại, đang so ba xưởng | Biết bàn nào vừa phòng và giá bao nhiêu | Mua nhầm cỡ, phí phát sinh | Kích thước, giá gồm gì, thời gian giao | index.html > san-pham.html > ban-an.html > bao-gia.html | brief mục 2 |
| Khách đã mua | Bàn nứt nhẹ, muốn hỏi ngay | Gọi đúng người bảo hành | Bị đổ lỗi, phải kể lại từ đầu | Số gọi, điều kiện bảo hành | index.html > bao-hanh.html | HYPOTHESIS |

- **Đường đi** ghi tên file, cách nhau bằng dấu `>`; mục trong trang ghi `trang.html#id`, màn của app ghi `#id`.
  `role-check` đọc cột này và báo khi trang không có hoặc trang trước không dẫn được sang trang sau.
- **Nguồn**: brief, số liệu, lời khách. Tự suy ra thì ghi `HYPOTHESIS`, không bịa lời trích hay con số.
- Thiếu thông tin thì điền theo giả định rồi làm tiếp; chỉ hỏi khi hai vai trò đòi hai trang chủ khác nhau.
- Vai trò đầu tiên là vai trò chính. Hai vai trò giành cùng một chỗ thì vai trò chính thắng, vai trò kia vẫn phải có đường vào.

## 2. Biến vai trò thành quyết định

Với mỗi vai trò, trả lời bốn câu rồi mới dựng:

1. **Màn đầu tiên** trả lời câu hỏi nào của họ? Câu đó phải đọc được mà không cuộn ở 390 px.
2. **Thứ tự khối** theo thứ tự câu hỏi nảy ra trong đầu họ, không theo khuôn hero, tính năng, đánh giá, CTA.
3. **Điều họ lo** được trả lời ngay cạnh nút sẽ bấm (giá gồm gì, huỷ được không, bao lâu có hồi âm), không để ở FAQ.
4. **Hoàn cảnh đổi giao diện thế nào?** Một tay ngoài đường: nút lớn, số gọi bấm được. So sánh nhiều lựa chọn: cùng một
   thứ tự thông số ở mọi thẻ. Lớn tuổi: chữ to hơn, nhãn chữ thay cho icon. Vội: bỏ trường không cần ngay.

Kiểm ngược: khối nào không giúp vai trò nào đi tiếp thì bỏ, trừ khi brief yêu cầu.

Sai: trang xưởng gỗ mở bằng câu khẩu hiệu và nút "Khám phá ngay"; giá nằm ở trang thứ ba.
Đúng: tên loại bàn, khoảng giá và thời gian giao ở màn đầu; nút "Xem kích thước và giá" mở đúng danh sách bàn.

## 3. Đi thử trong vai

Trước khi giao, mở bản dựng và đi hết đường của **từng** vai trò, bằng đúng thiết bị đã ghi. Ở mỗi bước hỏi:

- Trong năm giây có biết đang ở đâu và bấm gì tiếp không? Chữ trên nút có nói đúng điều sẽ xảy ra không?
- Thứ vừa chọn (sản phẩm, ngày, cỡ) có còn ở bước sau không, hay phải nhập lại?
- Bấm Back, nhập sai, đổi ý thì có mất gì không, có đường quay lại không?
- Đến cuối có biết việc đã xong, tiếp theo là gì, và liên hệ ai nếu có chuyện không?

Kẹt ở đâu thì sửa ở đó rồi đi lại từ đầu. Ghi vào `DESIGN-NOTES.md` mỗi vai trò một dòng: `PASS / FAIL / UNKNOWN`, bước kẹt và
cách sửa. Đây là agent đi thử, không phải nghiên cứu người dùng: đừng ghi "người dùng thấy dễ".

`node scripts/role-check.cjs <thư mục>` kiểm phần đo được (`design-check` cũng chạy lệnh này).
