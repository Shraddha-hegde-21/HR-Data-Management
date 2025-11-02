import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './login.css';
import '@fontsource/lora';

const Login = ({ onLogin }) => {
  const [employeeName, setEmployeeName] = useState('');
  const [password, setPassword] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [showWarning, setShowWarning] = useState(false); // Warning message state

  const navigate = useNavigate();

  useEffect(() => {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = today.toLocaleDateString('en-GB', options);
    setCurrentDate(formattedDate);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    // Check if either field is empty
    if (!employeeName || !password) {
      setShowWarning(true); // Show the warning
      return; // Prevent form submission
    }

    // Hide the warning if both fields are filled
    setShowWarning(false);

    // Proceed with the login request
    const response = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ employeeName, password }),
    });

    const data = await response.json();
    if (data.success) {
      // Show success SweetAlert
      Swal.fire({
        title: 'Login Successful!',
        text: `Welcome back, ${employeeName}!`,
        confirmButtonText: 'Continue',
        imageUrl: 'https://cdn.pixabay.com/photo/2013/07/12/15/56/smiley-150601_640.png',
        imageWidth: 150,
        imageHeight: 150,
        imageAlt: 'Success',
      }).then((result) => {
        if (result.isConfirmed) {
          onLogin(employeeName, data.hasClockedIn, data.role);
        }
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: '😢 Invalid Credentials',
        text: data.message,
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png',
        imageWidth: 150,
        imageHeight: 150,
        imageAlt: 'Sad face',
      });
    }
  };

  return (
    <div className="login-body">
      <div className="login-container">
        <div className="login-box">
          <h2 className="login-title">Employee Time Tracker</h2>
          <h2 className="login-subtitle" style={{ fontFamily: 'Lora' }}>( E.T.T. )</h2>
          <p className="login-date">{currentDate}</p>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <input
                type="text"
                className="login-input"
                placeholder="Employee Name"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <input
                type="password"
                className="login-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="input-group login-checkbox">
              <label>
                <input type="checkbox" /> Login as Admin
              </label>
            </div>

            {showWarning && (
              <p className="warning-message">
                ⚠️ Please enter your username and password to log in!
              </p>
            )}

            <button
              type="submit"
              className={`login-btn ${!employeeName || !password ? 'disabled-btn' : 'active-btn'}`}
              onClick={() => {
                if (!employeeName || !password) {
                  setShowWarning(true);
                }
              }}
            >
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
