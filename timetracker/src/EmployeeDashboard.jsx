import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Pie } from 'react-chartjs-2';
import { Scatter } from 'react-chartjs-2';
import Chart from 'chart.js/auto';
import { useNavigate } from 'react-router-dom'; // Import the useNavigate hook
import './Dashboard.css'; // Import the CSS file
import back from './images/back.png'

const EmployeeDashboard = () => {
  const [chartData, setChartData] = useState({});
  const navigate = useNavigate(); // Initialize the navigate function

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:5000/employeeData');
        const data = await response.json();
        console.log('Fetched Data:', data); // Log the fetched data

        const employees = {};
        const currentDate = new Date();
        const totalDaysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
        const currentDay = currentDate.getDate();

        // Initialize employee data
        data.forEach(record => {
          const { employee_name, clockin, date } = record;
          const day = new Date(date).getDate();

          if (!employees[employee_name]) {
            employees[employee_name] = {
              daysPresent: 0,
              dayOff: 0,
              totalDays: totalDaysInMonth,
              presence: Array(totalDaysInMonth).fill('day off'), // Fill with 'day off' initially
            };
          }

          // Increment the count of days present and mark presence
          if (clockin) {
            employees[employee_name].daysPresent += 1;
            employees[employee_name].presence[day - 1] = 'present';
          }
        });

        // Calculate day-offs
        for (const employee_name in employees) {
          const { presence } = employees[employee_name];
          const dayOffCount = presence.filter((status, index) => status === 'day off' && index < currentDay).length;
          employees[employee_name].dayOff = dayOffCount;
        }

        const employeeChartData = {};

        // Prepare chart data for each employee
        for (const employee_name in employees) {
          const { daysPresent, dayOff, presence } = employees[employee_name];

          // Remaining Days Calculation
          const remainingDaysCount = totalDaysInMonth - daysPresent - dayOff;

          // Prepare Bar Chart Data
          employeeChartData[employee_name] = {
            bar: {
              labels: [employee_name],
              datasets: [
                { label: 'Days Present', data: [daysPresent], backgroundColor: 'rgba(75, 192, 192, 0.6)' },
                { label: 'Days Off', data: [dayOff], backgroundColor: 'rgba(255, 99, 132, 0.6)' },
                { label: 'Remaining Days', data: [remainingDaysCount], backgroundColor: 'rgba(153, 102, 255, 0.6)' },
              ],
            },
            pie: {
              labels: ['Days Present', 'Days Off', 'Remaining Days'],
              datasets: [
                {
                  data: [
                    daysPresent,
                    dayOff,
                    remainingDaysCount,
                  ],
                  backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)', 'rgba(153, 102, 255, 0.6)'],
                },
              ],
            },
            scatter: {
              labels: Array.from({ length: totalDaysInMonth }, (_, i) => i + 1), // Days of the Month
              datasets: [
                {
                  label: employee_name,
                  data: presence.map((status, index) => ({
                    x: index + 1, // Day of the month
                    y: status === 'present' ? 1 : (index < currentDay ? 0 : -1), // 1 for present, 0 for day off, -1 for remaining
                  })),
                  backgroundColor: 'rgba(75, 192, 192, 0.6)',
                },
              ],
            },
          };
        }

        console.log('Employee Chart Data:', employeeChartData); // Log the employee chart data
        setChartData(employeeChartData);
      } catch (error) {
        console.error('Error fetching employee data:', error);
      }
    };

    fetchData();
  }, []);

  const totalDaysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const currentDay = new Date().getDate();

  const goBackToReport = () => {
    navigate('/report'); // Update this line to navigate to the report page
  };

  return (
    <>
      <img src={back} alt="Back" id='back' onClick={goBackToReport} style={{ height: '5vmin',width:'5vmin' }} />
      
      <div className="dashboard-container">
        <h2 className="dashboard-title">Employee Attendance Dashboard</h2>
        {Object.keys(chartData).length > 0 ? (
          Object.keys(chartData).map(employee_name => (
            <div key={employee_name} className="employee-section">
              <h3 className="employee-title">{employee_name}'s Attendance Overview</h3>
              <div className="chart-grid">
                {/* Bar Chart */}
                {chartData[employee_name].bar.labels.length > 0 && (
                  <div className="chart-container">
                    <h4 className="chart-title">Attendance Overview (Bar Chart)</h4>
                    <Bar
                      data={{
                        ...chartData[employee_name].bar,
                        datasets: chartData[employee_name].bar.datasets.map((dataset, index) => ({
                          ...dataset,
                          backgroundColor: index === 0
                            ? 'rgba(50, 205, 50, 1)' // green for Days Present
                            : index === 1
                            ? 'rgba(255, 69, 0, 1)' // Red-Orange for Days Off
                            : 'rgba(251, 255, 2,1)', // remaining days
                          borderColor: index === 0
                            ? 'rgba(50, 205, 50, 1)' // Solid green border for Days Present
                            : index === 1
                            ? 'rgba(255, 69, 0, 1)' // Solid Red-Orange border for Days Off
                            : 'rgba(251, 255, 2,1)', // yellow border for Remaining Days
                          borderWidth: 2, // Thicker border for better distinction
                        })),
                      }}
                      options={{
                        responsive: true,
                        scales: {
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Number of Days',
                              color: 'black',
                            },
                            ticks: {
                              color: 'black',
                            },
                          },
                          x: {
                            ticks: {
                              color: 'black',
                            },
                          },
                        },
                      }}
                    />
                  </div>
                )}

                {/* Pie Chart */}
                {chartData[employee_name].pie.labels.length > 0 && (
                  <div className="pie-chart-container">
                    <h4 className="chart-title">Attendance Distribution (Pie Chart)</h4>
                    <Pie
                      data={{
                        labels: chartData[employee_name].pie.labels,
                        datasets: [{
                          data: chartData[employee_name].pie.datasets[0].data,
                          backgroundColor: [
                            'rgba(50, 205, 50, 1)',  // LimeGreen for Present Day
                            'rgba(255, 69, 0, 1)',   // Red-Orange for Day Off
                            'rgba(251, 255, 2, 0.8)',  // Orange for Remaining Days
                          ],
                          borderColor: [
                            'rgba(50, 205, 50, 1)',    // Solid LimeGreen border
                            'rgba(255, 69, 0, 1)',     // Solid Red-Orange border
                            'rgba(251, 255, 2, 0.8)',    // Solid Orange border
                          ],
                          borderWidth: 2,
                        }],
                      }}
                      options={{
                        responsive: true,
                      }}
                    />
                  </div>
                )}

                {/* Scatter Chart */}
                {chartData[employee_name].scatter.datasets.length > 0 && (
                  <div className="scatter-chart-container">
                    <h4 className="chart-title">Daily Attendance (Scatter Chart)</h4>
                    <Scatter
                      data={{
                        datasets: [{
                          label: employee_name,
                          data: chartData[employee_name].scatter.datasets[0].data,
                          backgroundColor: 'rgba(50, 205, 50, 1)',
                        }],
                      }}
                      options={{
                        responsive: true,
                        scales: {
                          x: {
                            title: {
                              display: true,
                              text: 'Days of the Month',
                              color: 'black',
                            },
                            ticks: {
                              color: 'black',
                            },
                          },
                          y: {
                            title: {
                              display: true,
                              text: 'Attendance Status',
                              color: 'black',
                            },
                            ticks: {
                              callback: function (value) {
                                return value === 1 ? 'Present' : value === 0 ? 'Day Off' : 'Remaining';
                              },
                              color: 'black',
                            },
                          },
                        },
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>Loading employee data...</p>
        )}
      </div>
    </>
  );
};

export default EmployeeDashboard;
