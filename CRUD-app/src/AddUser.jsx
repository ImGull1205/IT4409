import React from 'react';

function AddUser({ onAdd }) {
  const [adding, setAdding] = React.useState(false); 
  const [user, setUser] = React.useState({
    name: "", email: "", phone: "",
    mssv: "", nhom: "", diemNhom: "", dongGop: "", diemCong: "0"
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setUser(prev => ({ ...prev, [id]: value }));
  };

  // Sử dụng Async/Await cho thao tác POST 
  const handleAdd = async () => {
    if (!user.name || !user.mssv) {
      alert("Vui lòng nhập Họ tên và MSSV!"); 
      return;
    }

    try {
      // 1. Gọi API POST
      const response = await fetch("https://jsonplaceholder.typicode.com/users", {
        method: "POST",
        body: JSON.stringify(user),
        headers: {
          "Content-type": "application/json; charset=UTF-8"
        }
      });

      // 2. Kiểm tra lỗi 
      if (!response.ok) throw new Error("Lỗi khi thêm người dùng");

      // 3. Lấy dữ liệu trả về (có ID mới) 
      const data = await response.json();
      
      // 4. Cập nhật UI (truyền lên cha)
      onAdd(data); 
      alert("Thêm thành công! (ID giả lập: " + data.id + ")");

      // Reset form
      setUser({ name: "", email: "", phone: "", mssv: "", nhom: "", diemNhom: "", dongGop: "", diemCong: "0" });
      setAdding(false);

    } catch (error) {
      console.error("Error:", error); 
      alert("Có lỗi xảy ra: " + error.message);
    }
  };

  return (
    <div className="add-user">
      <button onClick={() => setAdding(true)}>Thêm người dùng mới</button>
      
      {adding && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Thêm người dùng</h4>
            
            <label> # Nhóm: 
              <input id="nhom" type="text" value={user.nhom} onChange={handleChange} />
            </label>
            <label> MSSV: 
              <input id="mssv" type="text" value={user.mssv} onChange={handleChange} />
            </label>
            <label> Họ tên: 
              <input id="name" type="text" value={user.name} onChange={handleChange} />
            </label>
            <label> Điểm nhóm (/20): 
              <input id="diemNhom" type="number" step="0.5" min="0" max="20" value={user.diemNhom} onChange={handleChange} />
            </label>
            <label> Đóng góp (%): 
              <input id="dongGop" type="number" step="0.5" min="0" max="100" value={user.dongGop} onChange={handleChange} />
            </label>
            <label> Điểm cộng: 
              <input id="diemCong" type="number" step="0.5" min="0" value={user.diemCong} onChange={handleChange} />
            </label>
            
            <div style={{marginTop: '10px'}}>
                <button onClick={handleAdd}>Lưu (POST)</button>
                <button onClick={() => setAdding(false)} style={{marginLeft: '5px'}}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddUser;