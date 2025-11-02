import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const ManageEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch employees from the database
  const fetchEmployees = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/employees');
      if (!response.ok) {
        throw new Error('Failed to fetch employees');
      }
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees(); // Call fetchEmployees on component mount
  }, []);

  const addEmployee = async (nextId) => {
    const { value: formValues } = await Swal.fire({
      title: 'Add Employee',
      html: `
        <input id="id" value="${nextId}" class="swal2-input" readonly>
        <input id="employee_name" placeholder="Employee Name" class="swal2-input" required>
        <input id="password" type="password" placeholder="Password" class="swal2-input" required>
        <select id="role" class="swal2-select">
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>
      `,
      focusConfirm: false,
      preConfirm: () => {
        const id = document.getElementById('id').value;
        const employee_name = document.getElementById('employee_name').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value; // Correctly access the role value
  
        // Check if employee name and password are provided
        if (!employee_name || !password) {
          Swal.showValidationMessage('Please enter both employee name and password');
          return false; // Prevent form submission
        }
        
        return { id, employee_name, password, role }; // Include role in the return
      }
    });
  
    if (formValues) {
      const { id, employee_name, password, role } = formValues;
      const response = await fetch('http://localhost:5000/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, employee_name, password, role }), // Send role from form
      });
      if (response.ok) {
        Swal.fire('Success', 'Employee added successfully!', 'success');
        fetchEmployees(); // Refresh employee list after adding
      } else {
        Swal.fire('Error', 'Failed to add employee', 'error');
      }
    }
  };

  const editEmployee = async (employee) => {
    const { value: formValues } = await Swal.fire({
      title: 'Edit Employee',
      html: `
        <input id="id" value="${employee.id}" class="swal2-input" readonly>
        <input id="employee_name" value="${employee.employee_name}" class="swal2-input">
        <input id="password" value="${employee.password}" type="password" class="swal2-input">
        <input id="role" value="${employee.role}" class="swal2-input" readonly>
      `,
      focusConfirm: false,
      preConfirm: async () => {
        const id = document.getElementById('id').value;
        const employee_name = document.getElementById('employee_name').value;
        const password = document.getElementById('password').value;
        return { id, employee_name, password, role: employee.role };
      }
    });

    if (formValues) {
      const { id, employee_name, password } = formValues;
      const response = await fetch(`http://localhost:5000/api/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ employee_name, password, role: employee.role }),
      });
      if (response.ok) {
        Swal.fire('Success', 'Employee updated successfully!', 'success');
        fetchEmployees(); // Refresh employee list after editing
      } else {
        Swal.fire('Error', 'Failed to update employee', 'error');
      }
    }
  };

  const deleteEmployee = async (id) => {
    const confirmed = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this employee!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
    });

    if (confirmed.isConfirmed) {
      const response = await fetch(`http://localhost:5000/api/employees/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        Swal.fire('Deleted!', 'The employee has been deleted.', 'success');
        fetchEmployees(); // Refresh employee list after deletion
      } else {
        Swal.fire('Error', 'Failed to delete employee', 'error');
      }
    }
  };

  const handleAddEmployeeClick = async () => {
    const response = await fetch('http://localhost:5000/api/employees/next-id');
    const { nextId } = await response.json();
    addEmployee(nextId); // Pass the nextId directly to the addEmployee function
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  const goBack = () => {
    navigate('/report'); // Update this line to navigate to the report page
  };


  return (
    <div>
      <h1>Manage Employees</h1>
      <button style={{marginRight:'2vmin'}} onClick={handleAddEmployeeClick}>Add Employee</button>
      <button onClick={goBack}>Back</button>

      {employees.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee Name</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>{employee.employee_name}</td>
                <td>{employee.role}</td>
                <td>
                  <button onClick={() => editEmployee(employee)}>Edit</button>
                  <button onClick={() => deleteEmployee(employee.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No employees found.</p>
      )}
    </div>
  );
};

export default ManageEmployee;
