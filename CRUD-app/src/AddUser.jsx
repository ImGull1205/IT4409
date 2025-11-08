import React from 'react';

function AddUser({ onAdd }) {
  const [adding, setAdding] = React.useState(false); 
  const [user, setUser] = React.useState({
    name: "", username: "", email: "",
    address: { street: "", suite: "", city: "" },
    phone: "", website: ""
  });

  const handleChange = (e) => {
    const { id, value } = e.target;

    if (["street", "suite", "city"].includes(id)) {
      setUser(prevUser => ({
        ...prevUser, 
        address: {
          ...prevUser.address, 
          [id]: value 
        }
      }));
    } else {
      setUser(prevUser => ({
        ...prevUser,
        [id]: value
      }));
    }
  };

  const handleAdd = () => {
    if (user.name === "" || user.username === "") {
      alert("Vui lòng nhập Name và Username!"); 
      return;
    }
    
    onAdd(user); 
    
    setUser({ 
        name: "", username: "", email: "", 
        address: { street: "", suite: "", city: "" }, 
        phone: "", website: "" 
    });
    setAdding(false); 
  };

  return (
    <div className="add-user">
      <button onClick={() => setAdding(true)}>Thêm</button>
      
      {adding && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Thêm người dùng</h4>
            
            <label htmlFor="name"> Name: 
              <input 
                id="name" 
                type="text"
                value={user.name} 
                onChange={handleChange}
              />
            </label>
            <label htmlFor="username"> Username: 
              <input 
                id="username" 
                type="text"
                value={user.username} 
                onChange={handleChange}
              />
            </label>
            <label htmlFor="email"> Email: 
              <input 
                id="email" 
                type="text"
                value={user.email} 
                onChange={handleChange}
              />
            </label>
            <label htmlFor="city"> City: 
              <input 
                id="city" 
                type="text"
                value={user.address.city} 
                onChange={handleChange}
              />
            </label>
            
            <button onClick={handleAdd}>Lưu</button>
            <button onClick={() => setAdding(false)}>Hủy</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddUser;