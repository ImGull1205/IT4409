document.addEventListener('DOMContentLoaded', () => {
    // DOM API lấy value
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const addProductBtn = document.getElementById('addProductBtn');
    const addProductForm = document.getElementById('addProductForm');
    const productList = document.getElementById('product-list');
    const errorMsg = document.getElementById('errorMsg');
    const cancelBtn = document.getElementById('cancelBtn');

    // xử lý nút thêm sản phẩm
    addProductBtn.addEventListener('click', () => {
        // ẩn/hiện
        addProductForm.classList.toggle('hidden');
        // đảm bảo xóa lỗi khi mở lại form
        errorMsg.textContent = ""; 
        addProductForm.reset();
    });

    // xử lý nút hủy 
    cancelBtn.addEventListener('click', () => {
        addProductForm.classList.add('hidden');
        addProductForm.reset();
        errorMsg.textContent = ""; 
    });


    //xử lý chức năng filter
    function filterProducts() {
        const query = searchInput.value.toLowerCase().trim(); // lấy value xong trim
        // lấy list sản phẩm
        const productItems = document.querySelectorAll('.product-item'); 

        productItems.forEach(item => {
            // lấy tên sản phẩm 
            const nameElement = item.querySelector('.product-name');
            if (nameElement) {
                const productName = nameElement.textContent.toLowerCase();
                if (productName.includes(query)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none'; 
                }
            }
        });
    }

    // gắn click cho nút tìm kiếm
    searchBtn.addEventListener('click', filterProducts);
    
    // keyup để lọc khi người dùng gõ
    searchInput.addEventListener('keyup', filterProducts);


    // xử lý sự kiện submit form thêm sản phẩm 
    addProductForm.addEventListener('submit', (event) => {
        event.preventDefault(); // ngăn form gửi request và reload 
        const name = document.getElementById('newName').value.trim(); // lấy value từ form
        const priceValue = document.getElementById('newPrice').value.trim();
        const desc = document.getElementById('newDesc').value.trim();
        const price = Number(priceValue);
        errorMsg.textContent = ""; // reset thông báo lỗi
        if (name === "") { // validation data
            errorMsg.textContent = "Tên sản phẩm không được để trống!";
            return;
        }
        if (isNaN(price) || price <= 0) {
            errorMsg.textContent = "Giá phải là số dương hợp lệ!";
            return;
        } 
        const newItem = document.createElement('article');  // tạo html mới cho sản phẩm
        newItem.className = 'product-item';

        // innerHTML 
        newItem.innerHTML = `
            <img src="https://via.placeholder.com/150x100?text=NEW" alt="${name}">
            <h3 class="product-name">${name}</h3>
            <p class="product-desc">${desc || 'Không có mô tả.'}</p>
            <p class="product-price">Giá: ${price.toLocaleString('vi-VN')}₫</p>
        `;
        productList.prepend(newItem); // chèn vào đầu sản phẩm mới
        console.log(`Đã thêm sản phẩm: ${name}`);
        // đóng form và reset
        addProductForm.reset();
        addProductForm.classList.add('hidden'); 
        // filterProducts gọi document.querySelectorAll() mỗi lần nên luôn cập nhật sản phẩm mới
    });

});