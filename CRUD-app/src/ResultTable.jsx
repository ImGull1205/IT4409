import React from 'react';

function ResultTable({ keyword, user, onAdded }) {
  const [users, setUsers] = React.useState([]); 
  const [loading, setLoading] = React.useState(true); 
  const [editing, setEditing] = React.useState(null); 

  // Tải dữ liệu
  React.useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then(res => res.json())
      .then(data => { 
        setUsers(data); 
        setLoading(false); 
      });
  }, []); 

  // Thêm người dùng mới
  React.useEffect(() => {
    if (user) {
      setUsers((prev) => [{...user, id: Date.now()}, ...prev]); 
      onAdded(); 
    }
  }, [user]);

  // Lọc danh sách
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(keyword.toLowerCase()) || 
      u.username.toLowerCase().includes(keyword.toLowerCase()) 
  );

  // Xóa người dùng
  function removeUser(id) {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }

  // Kích hoạt form Sửa (Deep Copy)
  function editUser(userToEdit) {
    setEditing({ 
      ...userToEdit, 
      address: { ...userToEdit.address } 
    });
  }
  
  // Xử lý thay đổi trong form Sửa
  function handleEditChange(id, value) {
    if (["street", "suite", "city"].includes(id)) {
      setEditing(prev => ({
        ...prev,
        address: { ...prev.address, [id]: value }
      }));
    } else {
      setEditing(prev => ({
        ...prev,
        [id]: value
      }));
    }
  }

  // Lưu sau khi chỉnh sửa
  function saveUser() {
    setUsers(prev => prev.map((u) => u.id === editing.id ? editing : u));
    setEditing(null); 
  }

  if (loading) {
    return <h2>Đang tải dữ liệu...</h2>;
  }

  return (
    <div className="result-table">
      <h2>Danh sách người dùng</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Username</th>
            <th>Email</th>
            <th>City</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.address.city}</td>
              <td>
                <button onClick={() => editUser(u)}>Sửa</button>
                <button onClick={() => removeUser(u.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal Sửa người dùng */}
      {editing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Sửa người dùng: {editing.name}</h4>
            <label htmlFor="name"> Name </label>
            <input 
              id="name" 
              type="text" 
              value={editing.name}
              onChange={(e) => handleEditChange("name", e.target.value)} 
            />
            <label htmlFor="email"> Email </label>
            <input 
              id="email" 
              type="text" 
              value={editing.email}
              onChange={(e) => handleEditChange("email", e.target.value)} 
            />
            <label htmlFor="city"> City </label>
            <input 
              id="city" 
              type="text" 
              value={editing.address.city}
              onChange={(e) => handleEditChange("city", e.target.value)}
            />
            
            <button onClick={saveUser}>Lưu Thay Đổi</button>
            <button onClick={() => setEditing(null)}>Hủy</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultTable;