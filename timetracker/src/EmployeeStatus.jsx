import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for navigation
import './EmployeeStatus.css'; // External CSS for better customization

const EmployeeStatus = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); // Initialize useNavigate hook

  useEffect(() => {
    const fetchEmployeeStatus = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/employee-status');
        if (!response.ok) {
          throw new Error('Failed to fetch employee status');
        }
        const data = await response.json();
        setEmployees(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeStatus();
  }, []);

  const handleLoginNavigation = () => {
    navigate('/login'); // Navigate to /login page when button is clicked
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="employee-status-page">
      <button className="login-button" onClick={handleLoginNavigation}>
        Go to Login
      </button>

      <div className="employee-card-container">
        {employees.map((employee) => (
          <div key={employee.id} className={`employee-card ${getStatusClass(employee)}`}>
            <div className="status-icon">
              {employee.clockin ? (employee.clockout ? '✔️' : '✔️') : '❌'}
            </div>
            <div className="employee-name">{employee.employee_name}</div>
            <div className="employee-status-text">
              <div>{employee.clockin ? 'Clocked In' : 'Not Clocked In'}</div>
              <div>{employee.clockout ? 'Clocked Out' : 'Not Clocked Out'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const getStatusClass = (employee) => {
  if (!employee.clockin && !employee.clockout) {
    return 'not-clocked-in'; // Red
  } else if (employee.clockin && !employee.clockout) {
    return 'clocked-in'; // Yellow
  } else if (employee.clockin && employee.clockout) {
    return 'clocked-out'; // Green
  }
};

export default EmployeeStatus;
