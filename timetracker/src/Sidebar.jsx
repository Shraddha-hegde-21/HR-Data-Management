import React, { useState } from 'react';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false); // State for the dropdown

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen); // Toggle the dropdown open/close
  };

  const sidebarStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100%',
    width: isOpen ? '200px' : '50px', // Width when open vs closed
    backgroundColor: '#000', // Black background
    transition: 'width 0.3s ease',
    overflowX: 'hidden',
    boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
    zIndex: 1000,
    color: '#fff', // White text color for the sidebar items
    margin: '0px 0px',
  };

  const buttonStyle = {
    backgroundColor: '#000',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    padding: '10px',
    textAlign: 'center',
    display: 'block',
    width: '100%',
    position: 'relative', // Positioning for the close button
  };

  const linesStyle = {
    width: '30px',
    height: '4px',
    backgroundColor: '#fff',
    margin: '6px 0',
  };

  const navStyle = {
    display: 'block',
    padding: '50px 20px',
  };

  const linkStyle = {
    textDecoration: 'none',
    color: '#fff',
    display: 'block',
    padding: '10px 0',
  };

 
  // Cross icon style
  const crossStyle = {
    position: 'absolute',
    top: '10px',
    right: '20px',
    fontSize: '52px', // Increased size of the cross icon here
    cursor: 'pointer',
    display: isOpen ? 'block' : 'none', // Show only when sidebar is open
    color: '#fff',
  };

  return (
    <div style={sidebarStyle}>
      <button onClick={toggleSidebar} style={buttonStyle}>
        {!isOpen ? (
          <div>
            <div style={linesStyle}></div>
            <div style={linesStyle}></div>
            <div style={linesStyle}></div>
          </div>
        ) : (
          <span style={crossStyle} onClick={toggleSidebar}>×</span> // Cross symbol
        )}
      </button>
      {isOpen && (
        <nav style={navStyle}>
          <a href="/" style={linkStyle}>Home</a>
          <a href="/employee-dashboard" style={linkStyle}>Employee Dashboard</a>

          {/* Manage Employee Dropdown */}
          <div>
            
          
            
                <a href="/manage-employee" style={linkStyle}>Manage Employee</a>
              </div>
         
        </nav>
      )}
    </div>
  );
};

export default Sidebar;
