import React from 'react';

function AddUser({ onAdd }) {
  const [adding, setAdding] = React.useState(false); 
  const [user, setUser] = React.useState({
    name: "", email: "", phone: "" // Yêu cầu đề bài: Name, Email, Phone
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setUser(prev => ({ ...prev, [id]: value }));
  };

  // Sử dụng Async/Await cho thao tác POST 
  const handleAdd = async () => {
    if (!user.name || !user.email) {
      alert("Vui lòng nhập Name và Email!"); 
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
      setUser({ name: "", email: "", phone: "" });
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
            
            <label> Name: 
              <input id="name" type="text" value={user.name} onChange={handleChange} />
            </label>
            <label> Email: 
              <input id="email" type="text" value={user.email} onChange={handleChange} />
            </label>
            <label> Phone: 
              <input id="phone" type="text" value={user.phone} onChange={handleChange} />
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