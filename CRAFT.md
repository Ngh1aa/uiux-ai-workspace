# Chuẩn tay nghề

Đọc ở mọi việc từ cỡ S trở lên, sau `TASTE.md` và trước khi dựng. Chi tiết đầy đủ ở
[craft standards](skills_UIUX/ui-craft-and-visual-qa/references/craft-standards.md).

**Phong cách thắng mặc định.** Repo có hai loại hướng dẫn. *Chuẩn cứng* là `TASTE.md` (luồng, chữ đọc được,
tương phản, vùng chạm): luôn giữ. *Mặc định* là mọi thứ còn lại về phần nhìn trong file này, `foundations/`,
starter và thư viện pattern (số font, tỉ lệ màu, bo góc, mật độ, số chuyển động, kiểu card): chỉ là điểm xuất
phát khi phong cách chưa nói gì. Brief, mẫu tham khảo hay bộ gu nói khác thì làm theo đó, không cần xin ngoại
lệ; phong cách rực rỡ, nhiều màu, nhiều minh hoạ, nhiều chuyển động đều hợp lệ như phong cách tối giản.

## 1. Lên kế hoạch thị giác trước khi viết code

Viết ra khối dưới đây trong câu trả lời (hoặc ghi chú giao) trước khi dựng. Khi phong cách đến từ mẫu hay
brief thì điền theo đó; khi tự đề xuất thì đối chiếu mục 2 để không rơi vào mặc định vô thức.

```text
Ngành và vật gốc:      <ngành>; vật gốc <...> (SIGNATURE.md bước 1)
Một câu cảm giác:      <ví dụ: "ấm, chậm, thủ công, như tờ phiếu hẹn viết tay">
Chữ:                   tiêu đề <font, cỡ, độ đậm>; thân <font, cỡ, line-height>; có tiếng Việt: có
Màu theo vai trò:      nền <hex>, bề mặt <hex>, chữ <hex>, thương hiệu <hex>, nhấn <hex>, (tuỳ) <hex>
Hình khối:             bo góc <px>; viền hay bóng; độ dày nét
Bố cục màn chính:      <phác ASCII 5–10 dòng: khối nào ở đâu, thứ tự đọc>
Lưới và mật độ:        <số cột ở 390/1280; mật độ thoáng|vừa|gọn; khối nào lấp phần còn lại của khung>
Nguồn phong cách:      <brief | mẫu tham khảo (link, ảnh) | bộ gu <tên> | tự đề xuất>
Điểm nhấn:             <thứ người xem nhớ: con số lớn, hình minh hoạ, màu, chuyển động; một hay nhiều tuỳ phong cách>
Ảnh và minh hoạ:       <ảnh thật | minh hoạ | 3D | chỉ chữ; nguồn; khung giữ chỗ ở đâu>
Chuyển động:           <không | phản hồi thao tác | kể chuyện theo cuộn | vui nhộn; bản tĩnh khi giảm chuyển động>
```

## 2. Mặc định vô thức cần tránh khi tự đề xuất phong cách

Áp khi **chưa có phong cách**: brief, mẫu tham khảo hay design system của khách không nói gì về phần nhìn.
Đó là lúc agent dễ rơi vào các mặc định dưới đây. Khi brief hoặc mẫu chọn đúng một trong số này (gradient, hero
căn giữa, ba thẻ icon...), làm theo brief hoặc mẫu: đó là phong cách, không phải lỗi. Ghi lựa chọn trong phần
bàn giao. Chuẩn chất lượng trong `TASTE.md` vẫn luôn áp.

**Chữ**
- Inter, Roboto, Arial, Open Sans, Lato hay font hệ thống làm font duy nhất của trang, chọn vì quen tay.
- Một font, một độ đậm cho mọi thứ; phân cấp chỉ bằng cỡ chữ.
- Font không có bộ chữ tiếng Việt cho nội dung tiếng Việt (DM Sans, Outfit, Instrument Sans...), hoặc
  thiếu ký tự ₫ mà vẫn dùng cho giá tiền.

**Màu**
- Nền kem với điểm nhấn đất nung cho ngành không liên quan tới đất; nền gần đen với xanh chuối axit: hai bảng màu
  "có gu" chọn theo quán tính. Ngành làm từ đất (gốm, gạch, nhà đất nung) thì be, nâu, vàng đất là màu đúng ngành,
  không đổi sang màu ngành không có để tránh luật này ([SIGNATURE](design-system/starter/SIGNATURE.md)).
- Màu dùng không theo vai trò: cùng một màu vừa là nút, vừa là trạng thái, vừa là trang trí.
- Chấm trạng thái xanh/đỏ không gắn với trạng thái thật.

**Bố cục**
- Hero căn giữa: tiêu đề, một dòng mô tả, hai nút, ảnh minh hoạ trừu tượng.
- Ba card tính năng giống hệt nhau, mỗi card một icon trong vòng tròn.
- Section nào cũng "tiêu đề + 3 card"; mọi khối đều là card bo tròn; card lồng card.
- Mọi thứ căn giữa; mọi section cùng chiều cao và khoảng cách.
- Màn desktop chỉ dùng một cột hẹp, nửa phải bỏ trống; mảng trống lớn ở đáy màn hoặc đáy card.
- Card nổi bật chỉ có một con số trên nền màu; card nào cũng chỉ một tiêu đề và một dòng phụ.
- Kéo giãn khoảng cách hoặc chiều cao khung để "lấp" màn thay vì sắp lại bố cục.

**Chi tiết**
- Mũi tên "→" sau mọi liên kết.
- Số liệu, lời chứng thực, logo khách hàng bịa trông như thật mà không ghi chú "minh hoạ" trong phần bàn giao.
- "Lorem ipsum", "John Doe", "Acme Inc".

Checker chỉ bắt một phần danh sách này và chỉ khi chạy với một bộ gu (`--style`); phần còn lại phải nhìn ảnh.

## 3. Số liệu cốt lõi

Ba dòng **Tương phản, Vùng chạm, Trạng thái** là chuẩn cứng. Các dòng còn lại là mặc định: dùng khi phong cách
chưa nói, đổi theo phong cách khi có.

| Hạng mục | Chuẩn |
|---|---|
| Khoảng cách | Bội số của 4, nhịp 8. Trong nhóm nhỏ hơn giữa nhóm ít nhất 1,5 lần. Tối đa 4–5 giá trị khoảng cách mỗi màn |
| Lề màn | Điện thoại 16–20, tablet 24, desktop 32–40; nội dung tối đa 1200–1280, chữ dài 640–720 |
| Lưới và mật độ | Desktop 12 cột, gutter 24; mật độ theo loại màn trong [layout-and-density](foundations/layout-and-density.md). Khoảng trống dọc liền mạch tối đa ~160 px trong một màn app |
| Thang chữ | App 1,125–1,2, thân 15–17. Marketing 1,25–1,333, thân 17–20. Tiêu đề lớn tracking âm 1–2,5%. Chi tiết tiếng Việt: [typography-vietnamese](foundations/typography-vietnamese.md) |
| Line-height | Thân 1,5–1,6 (tiếng Việt ≥ 1,5), tiêu đề 1,2–1,3, display ~1,1 |
| Font | Mặc định 1–2 họ, 2–3 độ đậm; phong cách biểu cảm có thể thêm họ chữ trang trí cho tiêu đề. Số trong bảng và giá: `tabular-nums` |
| Màu | Mặc định 70–80% trung tính, 15–25% cấu trúc, 5–10% thương hiệu; phong cách rực rỡ có thể đảo tỉ lệ, miễn mỗi màu có vai trò và chữ đủ tương phản. Một hành động chính rõ nhất mỗi vùng. Dựng thang: [color-oklch](foundations/color-oklch.md) |
| Tương phản | Chữ 4,5:1, chữ lớn 3:1, viền điều khiển và focus 3:1, cả sáng và tối |
| Vùng chạm | iOS 44 pt, Android 48 dp, web tối thiểu 24 px (chạm: 44), cách nhau ≥ 8 |
| Breakpoint web | 600, 840, 1200, 1600; soát ở 390, 768, 1280, 1440 |
| Bo góc | Nhất quán theo loại bề mặt (cùng loại cùng bán kính); giá trị theo phong cách, từ 0 tới viên tròn; bo trong = bo ngoài − padding |
| Chuyển động | Mặc định cho thao tác: 100–150 ms hover và bật tắt, 200–250 ms mở rộng, 300–400 ms sheet và modal. Chuyển động kể chuyện, vui nhộn theo phong cách; luôn có bản tĩnh khi giảm chuyển động. Xem [motion](foundations/motion.md) |
| Trạng thái | Mặc định, hover/nhấn, focus, tắt, đang tải, rỗng, lỗi, nội dung dài, chữ phóng 200% |

Các con số về tỷ lệ màu, số bước spacing, thang chữ và breakpoint là điểm xuất phát cho màn
chưa có hệ thống riêng. Dashboard mật độ cao, nội dung dài và control nền tảng có thể cần nhịp
khác. Giữ ngưỡng tương phản, vùng chạm và khả năng phóng chữ; không thu nhỏ chữ hay giấu dữ liệu
quan trọng để đạt tỷ lệ thẩm mỹ. Với font, kiểm tra đúng file font được dùng, dấu tiếng Việt và ₫
trên render; tên họ font không đủ để kết luận có hoặc thiếu glyph.

## 4. Ảnh và icon

Ảnh: của khách trước, rồi stock có giấy phép, rồi khung giữ chỗ có ghi chú; luôn có `alt`, `width`, `height`.
Icon: một bộ cùng nét cho cả sản phẩm (của design system, của khách, hoặc Lucide, Phosphor); không trộn bộ. Emoji, icon 3D hay icon minh hoạ dùng được khi phong cách chọn, và dùng nhất quán.
Thứ tự ưu tiên, giấy phép và cỡ: [ảnh và icon](foundations/images-and-icons.md).
