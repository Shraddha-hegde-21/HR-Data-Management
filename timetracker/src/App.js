import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './login';
import TimeTracker from './timetracker';
import Report from './Report'; 
import EmployeeDashboard from './EmployeeDashboard'; 
import ManageEmployee from './manageEmployee';
import EmployeeStatus from './EmployeeStatus';

const App = () => {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [hasClockedIn, setHasClockedIn] = useState(false);
  const [role, setRole] = useState(null); // State to hold user role

  const handleLogin = (user, clockedIn, userRole) => {
    setLoggedInUser(user);
    setHasClockedIn(clockedIn);
    setRole(userRole); // Set the user's role
  };

  return (
    <Router>
      <div>
        <Routes>
        <Route path="/" element={<EmployeeStatus />} />
          {/* Route to login */}
          <Route path="/login" element={!loggedInUser ? <Login onLogin={handleLogin} /> : <Navigate to={role === 'employee' ? "/timetracker" : "/report"} />} />

          {/* Route for Time Tracker */}
          <Route path="/timetracker" element={loggedInUser && role === 'employee' ? <TimeTracker employeeName={loggedInUser} hasClockedIn={hasClockedIn} /> : <Navigate to="/" />} />

          {/* Route for Report */}
          <Route path="/report" element={loggedInUser && role !== 'employee' ? <Report /> : <Report />} />

          {/* Route for Employee Dashboard */}
          <Route path="/employee-dashboard" element={loggedInUser ? <EmployeeDashboard /> : <EmployeeDashboard />} />
          <Route path="/manage-employee" element={<ManageEmployee />} />

        </Routes>
      </div>
    </Router>
  );
};

export default App;
