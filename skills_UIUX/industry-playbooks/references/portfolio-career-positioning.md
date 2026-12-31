# Định vị nghề nghiệp bằng portfolio

> Hướng dẫn con của skill `industry-playbooks` (trước đây là skill `portfolio-career-positioning`). Dùng khi soát và dựng lại portfolio thiết kế, sản phẩm để đi xin việc: định vị vai trò, nhất quán danh tính, bằng chứng trong case study, bằng chứng làm việc với AI, dọn CV, liên kết và repo, tuyên bố kỹ thuật và đường lướt của nhà tuyển dụng.

## Mục tiêu

Coi portfolio là một sản phẩm có đối tượng chính (nhà tuyển dụng, quản lý tuyển dụng, người duyệt về thiết kế, sản phẩm, kỹ thuật),
một quyết định cần hỗ trợ (mời, phỏng vấn, vào danh sách ngắn) và bằng chứng kiểm được; không phải một bộ ảnh màn hình.

## Mô hình chính

`vai trò nhắm tới → câu hỏi của nhà tuyển dụng → kiểm kê bằng chứng → thứ bậc câu chuyện → bằng chứng trong case → bằng chứng kỹ thuật, quy trình → soát bản đã dựng → ranh giới tuyên bố`

## 1. Cam kết định vị

Ghi rõ trước khi thiết kế lại trên diện rộng:

- vai trò, chức danh nhắm tới chính;
- vai trò lân cận, chỉ khi không làm loãng câu chuyện chính;
- cấp bậc, giới hạn kinh nghiệm;
- loại sản phẩm, lĩnh vực muốn làm;
- quan điểm thiết kế, nguyên tắc làm việc;
- điểm khác biệt mạnh nhất, kiểm được chứ không chỉ nói.

Tránh danh tính mâu thuẫn, ví dụ tên ghi Business Analyst mà thông điệp là Product Designer, trừ khi tên cũ được giải thích rõ hoặc
đã chuyển đổi.

## 2. Kiểm kê những gì nhà tuyển dụng sẽ xem

Soát chung mọi bề mặt công khai:

- tiêu đề, phần đầu trang, phần giới thiệu ở trang chủ;
- thứ tự dự án chủ lực;
- dự án phụ;
- từng đường dẫn case study;
- file CV và liên kết;
- danh tính tài khoản, repo GitHub;
- tuyên bố về mã nguồn so với framework và thư viện thật;
- liên kết mẫu thử, bản triển khai;
- liên kết Figma, thiết kế khi cần;
- liên kết liên hệ;
- sơ đồ trang, metadata SEO khi cần được tìm thấy;
- ghi chú nháp, nội bộ hay file sinh ra đã cũ đang công khai và làm yếu tín hiệu.

Không nút quan trọng nào với nhà tuyển dụng còn là chỗ giữ chỗ (`#`, đường dẫn chết, PDF cũ, bản triển khai không vào được).

## 3. Mô hình bằng chứng của case study

Một case mạnh cho kiểm được các điều sau, khi áp dụng:

1. **Vấn đề, bối cảnh**: có quyết định hay mâu thuẫn nào giữa người dùng và kinh doanh?
2. **Bằng chứng**: DIRECT_USER / LIVE_BEHAVIOR / PROXY / DESK_EVIDENCE / HYPOTHESIS / UNKNOWN.
3. **Lập luận sản phẩm**: luồng, trạng thái, kiến trúc thông tin, mô hình hệ thống, ràng buộc.
4. **Quyết định và đánh đổi**: chọn gì, loại gì, vì sao?
5. **Đáp ứng bằng thiết kế, hệ thống**: component dùng lại, hành vi, logic thị giác.
6. **Bằng chứng chạy được**: mẫu thử, mã, đường dẫn thật, ảnh chụp.
7. **Kiểm chứng**: bằng chứng thật nếu có; không có thì ghi rõ là dự định hoặc điều đang cản.
8. **Kết quả, đo lường**: chỉ số đã kiểm chứng; không có thì ghi kế hoạch đo hoặc UNKNOWN.

Bài concept tự làm phải luôn hiện rõ là concept tự làm. Không biến độ trau chuốt thành tác động kinh doanh.

## 4. Bằng chứng làm việc với AI

Không lấy danh sách công cụ kiểu "tôi dùng AI" làm bằng chứng chính.

Nên cho xem một quy trình kiểm được, ví dụ:

`nắm sự thật của dự án → tổng hợp, nghiên cứu → khám phá → thiết kế, viết mã → soát bản đã dựng → sửa → người quyết định phát hành`

Cho xem vật thật khi công khai được và an toàn:

- quy tắc cho agent, cho dự án;
- cách chọn skill;
- danh sách prompt, việc;
- quy trình nhánh, pull request;
- cấu hình test, kiểm tra;
- kết quả soát bản đã dựng;
- nhật ký quyết định, ranh giới bằng chứng.

Tách trách nhiệm:

**Người chịu:** vấn đề sản phẩm, sự thật về người dùng, ưu tiên, đánh đổi, quyết định đạo đức và phát hành, lý do cuối cùng.  
**AI hỗ trợ:** soát repo, tổng hợp, tạo phương án, tăng tốc dựng, gỡ lỗi, kiểm tra lặp lại, sắp xếp bằng chứng.

Không bao giờ ngụ ý AI đã nghiên cứu người dùng thật nếu không có buổi làm việc và bằng chứng thật.

## 5. Bằng chứng kỹ thuật

Mỗi tuyên bố kỹ thuật phải có mã nguồn công khai hiện tại hoặc bằng chứng riêng nêu rõ phạm vi.

Ví dụ:

- Chỉ nói React/Next.js khi có bằng chứng ở thư viện, mã, bản build.
- Chỉ nói có soát khả năng tiếp cận khi có test hoặc bản soát.
- Nói từ thiết kế ra mã khi người duyệt xem được thiết kế, mã hoặc bản chạy.
- Không suy ra framework chỉ từ nơi triển khai.

Vai trò lai thì ưu tiên ít nhất một dự án đúng công nghệ mà vai trò đòi hỏi, thay vì đổi nhãn cho mẫu thử tĩnh.

## 6. Dọn CV và danh tính

- Mỗi định vị đang dùng có một CV chính thức, trừ khi các bản khác được quản lý có chủ ý ngoài thư mục công khai.
- Tên file cho biết rõ ứng viên và vai trò nhắm tới.
- Liên kết ở trang chủ, phần CV trỏ đúng file chính thức đó.
- Giải thích hoặc chuyển đổi tên repo, tài khoản cũ dễ gây nhầm.
- README viết cho người ngoài đọc; bỏ ghi chú nháp nội bộ khỏi nhánh công khai, trừ khi chúng cố ý là bằng chứng của case.

## 7. Đường lướt của nhà tuyển dụng

Thiết kế cho ba độ sâu:

- **5 giây:** bạn là ai, thiết kế hay xây gì, khác biệt ở đâu?
- **60 giây:** 2–3 case chủ lực, vai trò, phạm vi, bằng chứng mạnh nhất, bản chạy được.
- **10 phút:** quyết định, đánh đổi, nghiên cứu, bằng chứng kỹ thuật và xem mã nguồn.

Thứ tự dự án chủ lực phục vụ vai trò nhắm tới, không mặc định theo thời gian.

## 8. Cam kết soát

Trước khi xong, kiểm:

- phần đầu trang, tiêu đề, metadata thống nhất về vai trò chính;
- liên kết dự án chủ lực và phụ đều mở được;
- liên kết CV chính thức mở được, bản trùng là có chủ ý hoặc đã bỏ;
- liên kết bản chạy, mã nguồn, Figma, liên hệ không phải chỗ giữ chỗ;
- nhãn bằng chứng trong case không nói quá;
- công nghệ nêu ra khớp mã nguồn;
- đường lướt trên máy tính và điện thoại hiển thị đủ, không tràn, không hỏng ảnh;
- điều hướng, focus bàn phím và khả năng tiếp cận cơ bản chạy đúng;
- mã công khai không lộ đống nháp, phiên bản cũ trái với tuyên bố về tư duy hệ thống;
- sơ đồ trang và các bề mặt tìm kiếm phản ánh đúng case hiện tại khi áp dụng.

## Giao

Với việc portfolio lớn, để lại một bộ thay đổi kiểm được chứ không chỉ lời khuyên: câu chuyện cho nhà tuyển dụng, đường dẫn và nội
dung case, dọn danh tính, CV, liên kết, bằng chứng kỹ thuật và AI, ranh giới tuyên bố và bằng chứng soát.

## Cổng chất lượng

Chỉ PASS khi người duyệt trả lời được **người này là ai, hợp vai trò nào, nghĩ thế nào, thật sự đã làm gì, AI thay đổi cách làm của họ
ra sao, và tuyên bố nào đã kiểm chứng** mà không phải suy đoán.
