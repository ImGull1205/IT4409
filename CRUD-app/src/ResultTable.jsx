import React from 'react';

function ResultTable({ keyword, user, onAdded }) {
  const [users, setUsers] = React.useState([]); 
  const [loading, setLoading] = React.useState(true); 
  const [error, setError] = React.useState(null);
  const [editing, setEditing] = React.useState(null); 

  // Pagination State
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 5; // Số lượng hiển thị mỗi trang

  // 1. READ: Tải dữ liệu với Async/Await 
  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`); 
        const data = await res.json(); 
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []); 

  // Xử lý khi có user mới được thêm từ component AddUser
  React.useEffect(() => {
    if (user) {
      // Manual UI Update: Thêm vào đầu danh sách
      setUsers((prev) => [user, ...prev]); 
      onAdded(); // Reset trạng thái ở App
    }
  }, [user, onAdded]);

  // 2. DELETE: Xóa người dùng 
  const removeUser = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa?")) return;

    try {
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
            method: 'DELETE',
        });

        if (res.ok) {
            // Manual UI Update: Lọc bỏ user đã xóa khỏi state
            setUsers((prev) => prev.filter((u) => u.id !== id));
            alert("Đã xóa thành công (Giả lập)!");
        } else {
            throw new Error("Không thể xóa");
        }
    } catch (err) {
        alert("Lỗi: " + err.message);
    }
  };

  // Chuẩn bị form Sửa
  function editUser(userToEdit) {
    setEditing({ ...userToEdit });
  }
  
  function handleEditChange(id, value) {
    setEditing(prev => ({ ...prev, [id]: value }));
  }

  // 3. UPDATE: Lưu chỉnh sửa 
  const saveUser = async () => {
    try {
        // Gọi API PUT
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(editing),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
        });

        if (!res.ok) throw new Error("Lỗi khi cập nhật");

        const updatedData = await res.json();

        // Manual UI Update: Tìm và thay thế user cũ bằng user mới trong state
        setUsers(prev => prev.map((u) => u.id === editing.id ? updatedData : u));
        
        setEditing(null); 
        alert("Cập nhật thành công!");
    } catch (err) {
        alert("Lỗi: " + err.message);
    }
  };

  // 4. SEARCH: Lọc danh sách trước khi phân trang
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(keyword.toLowerCase())
  );

  // 5. PAGINATION Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handlePageChange = (newPage) => {
      setCurrentPage(newPage);
  };

  if (loading) return <h2>Đang tải dữ liệu...</h2>;
  if (error) return <h2 style={{color: 'red'}}>Lỗi: {error}</h2>;

  return (
    <div className="result-table">
      <h2>Danh sách người dùng ({filteredUsers.length})</h2>
      
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>
                <button onClick={() => editUser(u)} style={{marginRight: '5px'}}>Sửa</button>
                <button onClick={() => removeUser(u.id)} style={{backgroundColor: '#ff4d4f', color: 'white'}}>Xóa</button>
              </td>
            </tr>
          ))}
          {currentItems.length === 0 && <tr><td colSpan="5">Không tìm thấy kết quả</td></tr>}
        </tbody>
      </table>

      {/* Pagination Controls */}
      {totalPages > 1 && (
          <div style={{ marginTop: '20px', display: 'flex', gap: '5px', justifyContent: 'center' }}>
              <button 
                onClick={() => handlePageChange(currentPage - 1)} 
                disabled={currentPage === 1}
              >
                  Prev
              </button>
              {[...Array(totalPages)].map((_, index) => (
                  <button
                      key={index + 1}
                      onClick={() => handlePageChange(index + 1)}
                      style={{ 
                          backgroundColor: currentPage === index + 1 ? '#646cff' : '#1a1a1a',
                          color: currentPage === index + 1 ? 'white' : 'inherit'
                      }}
                  >
                      {index + 1}
                  </button>
              ))}
              <button 
                onClick={() => handlePageChange(currentPage + 1)} 
                disabled={currentPage === totalPages}
              >
                  Next
              </button>
          </div>
      )}

      {/* Modal Sửa người dùng */}
      {editing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Sửa người dùng: {editing.name}</h4>
            <label> Name: </label>
            <input 
              type="text" 
              value={editing.name}
              onChange={(e) => handleEditChange("name", e.target.value)} 
            />
            <label> Email: </label>
            <input 
              type="text" 
              value={editing.email}
              onChange={(e) => handleEditChange("email", e.target.value)} 
            />
            <label> Phone: </label>
             <input 
              type="text" 
              value={editing.phone}
              onChange={(e) => handleEditChange("phone", e.target.value)} 
            />
            
            <div style={{marginTop: '10px'}}>
                <button onClick={saveUser}>Lưu Thay Đổi (PUT)</button>
                <button onClick={() => setEditing(null)} style={{marginLeft: '5px'}}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultTable;