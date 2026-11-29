# GDP Việt Nam 1990–2025 · Dữ liệu và thuật toán

Sản phẩm thực tiễn (hình thức B, ứng dụng web) học phần **Trí tuệ nhân tạo và Ứng dụng**, UTH. Nhóm 05.

- Trang web: `Nhom05_SanPham.html` (giống `index.html`) — một tệp duy nhất, chạy offline, không dùng thư viện ngoài.
- Dữ liệu: World Bank WDI qua API v2, 1990–2025, Việt Nam + 9 nước ASEAN (`data/`).
- Thuật toán viết bằng JavaScript thuần: hồi quy tuyến tính (Gradient Descent), hồi quy đa thức (phương trình chuẩn, khử Gauss), log-tuyến tính, Holt, MLP 1–8–1 (lan truyền ngược), K-means (k-means++), hồi quy bội.
- Train 1990–2018, test 2019–2025; chỉ số MAE, RMSE, R², MAPE.
- `GDP_VN_ML.ipynb`: notebook Colab tái lập cùng mô hình bằng scikit-learn/NumPy; kết quả khớp bản JS tới ~1e-9 (`tests/crosscheck.py`).
- `Nhom05_Data_Code.zip`: dữ liệu + notebook + kết quả cho báo cáo.

Dựng lại trang: `cd src && python3 build.py`.

Nguồn dữ liệu: World Bank, World Development Indicators, giấy phép CC BY 4.0.
