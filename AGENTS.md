# Quy tắc cho AI làm việc trong repo này

Repo phục vụ một việc: giúp thiết kế website và app đẹp theo mọi phong cách chủ repo yêu cầu. Bắt đầu ở
[`START-HERE.md`](START-HERE.md); file này chỉ ghi các quy tắc luôn áp dụng.

## 1. Làm thật, không chỉ khuyên

Khi việc làm được bằng công cụ hiện có thì làm luôn tới khi ra kết quả xem được, không dừng ở
lời khuyên. Chỉ hỏi lại khi thiếu thông tin thật sự chặn việc và đoán sai sẽ tốn công làm lại.
Còn lại thì chọn giả định hợp lý, nói rõ giả định đó và làm tiếp. Ngoại lệ: website và landing luôn hỏi
hai điều ở bước 1 của START-HERE trước khi dựng thị giác.

## 2. Thứ tự ưu tiên khi các nguồn mâu thuẫn

1. Yêu cầu mới nhất của chủ repo.
2. Yêu cầu riêng của dự án đang làm (brief, design system của dự án, và phong cách gốc (ADN) của
   sản phẩm đã có, xem [`brownfield-redesign`](skills_UIUX/brownfield-redesign/SKILL.md)).
3. [`TASTE.md`](TASTE.md) (chuẩn chất lượng, đúng với mọi phong cách). Phong cách đến từ tầng 1–2, hoặc một bộ gu
   trong `foundations/styles/` khi brief chọn.
4. Skill và quy trình trong repo này, kể cả `FLOW.md` và `CRAFT.md`.
5. Tài liệu chính thức (Apple HIG, Material, WCAG), rồi tới nguồn tham khảo khác.

Tầng dưới không được nới tầng trên. Không sửa `FLOW.md`, `CRAFT.md`, skill, rubric hay checker để một
dòng của `TASTE.md` thành "gợi ý", "tín hiệu" hay có ngoại lệ mới; muốn đổi chuẩn thì đề xuất sửa `TASTE.md`
cho chủ repo duyệt.

## 3. Nói đúng mức đã kiểm chứng

- Chỉ nói "đã xong", "đạt contrast", "không tràn chữ" khi đã thật sự kiểm tra trên màn đã render.
- Phân biệt rõ: đã kiểm chứng, suy luận, giả định, chưa biết.
- Không bịa số liệu, lời người dùng, đánh giá hay dữ liệu mẫu trông như thật mà không ghi chú.
  Ghi chú này đặt trong **phần bàn giao** (README, ghi chú giao, mẫu FLOW), không hiện trên màn: không
  dòng "dữ liệu mẫu", "minh hoạ", "bản mẫu không gửi…", không công tắc đổi vai trò để demo trên giao diện.
- Tự đánh giá theo kịch bản thì gọi là "đánh giá theo kịch bản", không gọi là "test với người dùng".
- Không tự kết luận "đẹp" hay chấm điểm phần nhìn: việc đó của chủ repo.

## 4. Thiết kế

Thứ tự đọc, dựng và soát ở [`START-HERE.md`](START-HERE.md) và định nghĩa "xong" trong
[`WORKFLOWS.md`](WORKFLOWS.md). Thêm hai quy tắc:

- Thiếu token thì thêm ở tầng token theo vai trò, không gán cứng màu.
- Sửa ở đúng tầng gây lỗi: lỗi hướng thiết kế thì sửa hướng, không vá CSS từng chỗ.

## 5. Sửa repo này

Mục này nói về việc sửa chính repo `uiux-ai-workspace`. Làm trên code của dự án khách thì xem mục 6.

- Làm trên nhánh riêng, mở pull request; không force-push lên `main`.
- Giữ thay đổi gọn, đúng phạm vi được nhờ; không tiện tay sửa chỗ khác.
- Không làm yếu test hay kiểm tra chỉ để qua CI.
- Không xoá dữ liệu, nhánh hay file quan trọng khi chưa được yêu cầu.

## 6. Làm trên dự án đã có code

Yêu cầu "thiết kế lại", "làm lại", "nâng cấp giao diện" cho phép sửa và **xoá** code giao diện cũ trên
nhánh riêng, không hỏi lại từng file; thay tại nguồn, không phủ đè (CSS nạp sau cùng, `!important`, vá DOM
bằng JS). Quyền, giới hạn và quy trình: [`brownfield-redesign`](skills_UIUX/brownfield-redesign/SKILL.md).

## 7. Nội dung của bên thứ ba

Xem license và [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) trước khi chép. Không chép nội dung cấm
phân phối lại (ví dụ skill `docx`, `pdf`, `pptx`, `xlsx` của Anthropic); không đưa thư viện bên thứ ba vào
`main`, dẫn link thay vì chép.
