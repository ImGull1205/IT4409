import React from 'react';

function ResultTable({ keyword, user, onAdded }) {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [editing, setEditing] = React.useState(null);
  const [originalUser, setOriginalUser] = React.useState(null);

  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 5;

  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        const dataWithFields = data.map(u => ({
          ...u,
          mssv: u.mssv || "",
          nhom: u.nhom || "",
          diemNhom: u.diemNhom || "",
          dongGop: u.dongGop || "",
          diemCong: u.diemCong || "0",
          diemBTL: u.diemBTL || ""
        }));
        setUsers(dataWithFields);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  React.useEffect(() => {
    if (user) {
      setUsers((prev) => {
        const localId = prev.reduce(
          (minId, existingUser) => Math.min(minId, Number(existingUser.id) || 0),
          0
        ) - 1;

        return [{
          ...user,
          id: localId,
          isLocalOnly: true,
          mssv: user.mssv || "",
          nhom: user.nhom || "",
          diemNhom: user.diemNhom || "",
          dongGop: user.dongGop || "",
          diemCong: user.diemCong || "0"
        }, ...prev];
      });
      onAdded();
    }
  }, [user, onAdded]);

  const handleScoreChange = (id, field, value) => {
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, [field]: value } : u
    ));
  };

  const removeUser = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa?")) return;

    try {
      const userToRemove = users.find((u) => u.id === id);
      if (!userToRemove) throw new Error("Không tìm thấy người dùng");

      if (!userToRemove.isLocalOnly) {
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error("Không thể xóa");
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      alert("Đã xóa thành công!");
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  function editUser(userToEdit) {
    setEditing({ ...userToEdit });
    setOriginalUser({ ...userToEdit });
  }

  function handleEditChange(id, value) {
    setEditing(prev => ({ ...prev, [id]: value }));
  }

  const saveUser = async () => {
    if (!originalUser) {
      alert("Không thể lấy dữ liệu gốc để so sánh. Vui lòng thử lại!");
      setEditing(null);
      setOriginalUser(null);
      return;
    }

    if (!editing || !editing.id) {
      alert("Không thể cập nhật: thiếu ID người dùng!");
      setEditing(null);
      setOriginalUser(null);
      return;
    }

    const fields = ['name', 'mssv', 'nhom', 'diemNhom', 'dongGop', 'diemCong'];
    const hasChanges = fields.some(f => editing[f] !== originalUser[f]);
    if (!hasChanges) {
      alert("Không có thay đổi nào để lưu!");
      setEditing(null);
      setOriginalUser(null);
      return;
    }
    try {
      let updatedData = editing;
      if (!editing.isLocalOnly) {
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
          headers: {
            "Content-type": "application/json; charset=UTF-8"
          }
        });

        if (!res.ok) throw new Error(`Lỗi khi cập nhật (status: ${res.status})`);

        updatedData = await res.json();
      }

      setUsers(prev => prev.map((u) => u.id === editing.id ? {
        ...updatedData,
        mssv: editing.mssv,
        nhom: editing.nhom,
        diemNhom: editing.diemNhom,
        dongGop: editing.dongGop,
        diemCong: editing.diemCong
      } : u));

      setEditing(null);
      setOriginalUser(null);
      alert(editing.isLocalOnly
        ? "Cập nhật thành công (dữ liệu chỉ lưu trong phiên hiện tại do API giả lập không lưu dữ liệu)."
        : "Cập nhật thành công!");
    } catch (err) {
      setEditing(null);
      setOriginalUser(null);
      alert("Lỗi: " + err.message);
    }
  };

  const filteredUsers = React.useMemo(() => users.filter(
    (u) =>
      u.name.toLowerCase().includes(keyword.toLowerCase()) ||
      (u.mssv && u.mssv.toLowerCase().includes(keyword.toLowerCase()))
  ), [users, keyword]);

  const btlResults = React.useMemo(() => {
    const groups = {};
    filteredUsers.forEach(u => {
      const key = u.nhom || '';
      if (!groups[key]) groups[key] = [];
      groups[key].push(u);
    });

    const btlResults = {};

    for (const members of Object.values(groups)) {
      const allFilled = members.every(m =>
        m.diemNhom !== '' && m.diemNhom !== null && m.diemNhom !== undefined &&
        m.dongGop !== '' && m.dongGop !== null && m.dongGop !== undefined &&
        m.diemCong !== '' && m.diemCong !== null && m.diemCong !== undefined
      );

      if (!allFilled) {
        members.forEach(m => { btlResults[m.id] = null; });
        continue;
      }

      const diemNhomVals = members.map(m => parseFloat(m.diemNhom));
      const dongGopVals = members.map(m => parseFloat(m.dongGop));

      const validDiemNhom = diemNhomVals.every(v => !isNaN(v) && v >= 0 && v <= 20);
      const validDongGop = dongGopVals.every(v => !isNaN(v) && v >= 0 && v <= 100);

      if (!validDiemNhom || !validDongGop) {
        members.forEach(m => { btlResults[m.id] = null; });
        continue;
      }

      const sumDongGop = dongGopVals.reduce((sum, v) => sum + v, 0);
      if (Math.abs(sumDongGop - 100) > 0.01) {
        members.forEach(m => { btlResults[m.id] = null; });
        continue;
      }

      const n = members.length;
      const x = 100 / n;

      const congMembers = members.filter(m => parseFloat(m.dongGop) > x);
      const truMembers = members.filter(m => parseFloat(m.dongGop) < x);

      let totalZ = 0;
      const zValues = {};
      truMembers.forEach(m => {
        const y = parseFloat(m.dongGop);
        const z = Math.abs(y - x) * 10 / x;
        zValues[m.id] = z;
        totalZ += z;
      });

      const M = congMembers.length;
      const T = M > 0 ? totalZ / M : 0;

      members.forEach(m => {
        const diemCong = parseFloat(m.diemCong || 0);
        const baseScore = (parseFloat(m.diemNhom) / 20) * 10;
        let diemBTL;

        if (congMembers.includes(m)) {
          diemBTL = baseScore + T + diemCong;
        } else if (truMembers.includes(m)) {
          diemBTL = baseScore - zValues[m.id] + diemCong;
        } else {
          diemBTL = baseScore + diemCong;
        }

        if (diemBTL > 10) diemBTL = 10;
        if (diemBTL < 0) diemBTL = 0;

        btlResults[m.id] = diemBTL;
      });
    }

    return btlResults;
  }, [filteredUsers]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  if (loading) return <h2>Đang tải dữ liệu...</h2>;
  if (error) return <h2 style={{ color: 'red' }}>Lỗi: {error}</h2>;

  return (
    <div className="result-table">
      <h2>Điểm BTL ({filteredUsers.length})</h2>

      <table>
        <thead>
          <tr>
            <th># Nhóm</th>
            <th>MSSV</th>
            <th>Họ tên</th>
            <th>Điểm nhóm (/20)</th>
            <th>Đóng góp (%)</th>
            <th>Điểm cộng</th>
            <th>Điểm BTL</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.map((u) => {
            const diemBTL = btlResults[u.id];
            const showBTL = diemBTL !== null && diemBTL !== undefined;
            return (
              <tr key={u.id}>
                <td>
                  <input
                    type="text"
                    value={u.nhom || ''}
                    onChange={(e) => handleScoreChange(u.id, 'nhom', e.target.value)}
                  />
                </td>
                <td>{u.mssv || '-'}</td>
                <td>{u.name}</td>
                <td>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="20"
                    value={u.diemNhom || ''}
                    onChange={(e) => handleScoreChange(u.id, 'diemNhom', e.target.value)}
                  /> /20
                </td>
                <td>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="100"
                    value={u.dongGop || ''}
                    onChange={(e) => handleScoreChange(u.id, 'dongGop', e.target.value)}
                  /> %
                </td>
                <td>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={u.diemCong || '0'}
                    onChange={(e) => handleScoreChange(u.id, 'diemCong', e.target.value)}
                  />
                </td>
                <td>
                  {showBTL ? diemBTL.toFixed(2) : '--'}
                </td>
                <td>
                  <button onClick={() => editUser(u)} style={{ marginRight: '5px' }}>Sửa</button>
                  <button onClick={() => removeUser(u.id)} style={{ backgroundColor: '#ff4d4f', color: 'white' }}>Xóa</button>
                </td>
              </tr>
            );
          })}
          {currentItems.length === 0 && <tr><td colSpan="8">Không tìm thấy kết quả</td></tr>}
        </tbody>
      </table>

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

      {editing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Sửa người dùng: {editing.name}</h4>
            <label> # Nhóm: </label>
            <input
              type="text"
              value={editing.nhom || ''}
              onChange={(e) => handleEditChange("nhom", e.target.value)}
            />
            <label> MSSV: </label>
            <input
              type="text"
              value={editing.mssv || ''}
              onChange={(e) => handleEditChange("mssv", e.target.value)}
            />
            <label> Họ tên: </label>
            <input
              type="text"
              value={editing.name || ''}
              onChange={(e) => handleEditChange("name", e.target.value)}
            />
            <label> Điểm nhóm (/20): </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="20"
              value={editing.diemNhom || ''}
              onChange={(e) => handleEditChange("diemNhom", e.target.value)}
            />
            <label> Đóng góp (%): </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={editing.dongGop || ''}
              onChange={(e) => handleEditChange("dongGop", e.target.value)}
            />
            <label> Điểm cộng: </label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={editing.diemCong || '0'}
              onChange={(e) => handleEditChange("diemCong", e.target.value)}
            />

            <div className="action-group">
              <button onClick={saveUser}>Lưu Thay Đổi (PUT)</button>
              <button onClick={() => setEditing(null)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultTable;