import React, { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Sidebar from './Sidebar';
import './Report.css'; 
import Swal from 'sweetalert2';

const Report = () => {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toDate, setToDate] = useState(null);
  const [fromDates, setFromDates] = useState({});
  const [selectedEmployee, setSelectedEmployee] = useState('');

  // Fetch initial report data
  const fetchInitialReportData = async () => {
    try {
      const response = await fetch('http://localhost:5000/report');
      const data = await response.json();
      if (data.success) {
        setReportData(data.data);
        const initialFromDates = {};
        data.data.forEach((record) => {
          initialFromDates[record.employee_name] = null;
        });
        setFromDates(initialFromDates);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFromDateChange = (employeeName, date) => {
    setFromDates((prevDates) => ({
      ...prevDates,
      [employeeName]: date,
    }));
  };

  const handleSendEmail = async (employeeName) => {
    const fromDate = fromDates[employeeName];
    let toDateFormatted = null;
  
    if (toDate) {
      const toDateEndOfDay = new Date(toDate);
      toDateEndOfDay.setHours(23, 59, 59, 999);
      toDateFormatted = toDateEndOfDay.toISOString().split('T')[0];
    }
  
    if (!fromDate || !toDateFormatted) {
      Swal.fire({
        icon: 'error',
        title: 'Please select from and to date for '+employeeName,
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
        imageWidth: 150, // Set the width of the GIF
        imageHeight: 150, // Set the height of the GIF
        imageAlt: 'Sad face', // Alternate text for the image

    });
      return;
    }
  
    try {
      const response = await fetch('http://localhost:5000/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employee: employeeName,
          fromDate: fromDate.toISOString().split('T')[0],
          toDate: toDateFormatted,
        }),
      });
  
      const data = await response.json();
  
      if (data.success) {
        Swal.fire({
          // icon:'success'
          text: 'Email sent successfully',
          confirmButtonText: 'Continue',
          imageUrl: 'https://cdn.pixabay.com/photo/2013/07/12/15/56/smiley-150601_640.png', // Success image
          imageWidth: 150,
          imageHeight: 150,
          imageAlt: 'Success',
        })
      } else {
        Swal.fire({
          icon: 'error',
          text: data.message,
          confirmButtonText: 'Try Again',
          imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
          imageWidth: 150, // Set the width of the GIF
          imageHeight: 150, // Set the height of the GIF
          imageAlt: 'Sad face', // Alternate text for the image

      });
      }
    } catch (error) {
      console.error('Error sending email:', error);
      Swal.fire({
        icon: 'error',
        text: 'Failed to send email',
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
        imageWidth: 150, // Set the width of the GIF
        imageHeight: 150, // Set the height of the GIF
        imageAlt: 'Sad face', // Alternate text for the image

    });
    }
  };


  
  const goBack = async () => {
    window.location.href = '/';
};


  const handleSendWeeklyReport = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/sendWeeklyReport', {
        method: 'POST',
      });
      const data = await response.json();
      console.log("dataaaa",data)

      if (data.success) {
        Swal.fire({
          // icon:'success',
          title: 'Login Successful!',
          text: 'Weekly report sent successfully',
          confirmButtonText: 'Continue',
          imageUrl: 'https://cdn.pixabay.com/photo/2013/07/12/15/56/smiley-150601_640.png', // Success image
          imageWidth: 150,
          imageHeight: 150,
          imageAlt: 'Success',
        })
      } else {
        Swal.fire({
          icon: 'error',
          text: data.message,
          confirmButtonText: 'Try Again',
          imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
          imageWidth: 150, // Set the width of the GIF
          imageHeight: 150, // Set the height of the GIF
          imageAlt: 'Sad face', // Alternate text for the image

      });
      }
    } catch (error) {
      console.error('Error sending weekly report:', error);
      Swal.fire({
        icon: 'error',
        text: 'error sending weekly email',
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
        imageWidth: 150, // Set the width of the GIF
        imageHeight: 150, // Set the height of the GIF
        imageAlt: 'Sad face', // Alternate text for the image

    });
    } finally {
      setLoading(false);
    }
  };
  
  const handleDownload = async (employeeName) => {
    const fromDate = fromDates[employeeName];
    let toDateFormatted = null;

    if (toDate) {
        const toDateEndOfDay = new Date(toDate);
        toDateEndOfDay.setHours(23, 59, 59, 999); // Set to end of the day
        toDateFormatted = toDateEndOfDay.toISOString().split('T')[0];
    }

    if (!fromDate || !toDateFormatted) {
      Swal.fire({
        icon: 'error',
        title: 'Please select from and to date for '+employeeName,
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
        imageWidth: 150, // Set the width of the GIF
        imageHeight: 150, // Set the height of the GIF
        imageAlt: 'Sad face', // Alternate text for the image

    });
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/download?employee=${employeeName}&fromDate=${fromDate.toISOString().split('T')[0]}&toDate=${toDateFormatted}`
        );
        const data = await response.json();

        if (data.success) {
            const blob = new Blob([data.csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${employeeName}_report.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert(data.message);
        }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error downloading report',
        confirmButtonText: 'Try Again',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
        imageWidth: 150, // Set the width of the GIF
        imageHeight: 150, // Set the height of the GIF
        imageAlt: 'Sad face', // Alternate text for the image

    });
    }
  };

  useEffect(() => {
    fetchInitialReportData();
  }, []);

  // Function to convert a selected date to UTC before storing it
  const convertToUTC = (date) => {
    if (!date) return null;
    const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    return utcDate;
  };

  return (
    <div>
       <Sidebar />
      <h1>Employee Report</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>From Date</th>
                <th>To Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map((record) => (
                <tr key={record.employee_name}>
                  <td>{record.employee_name}</td>
                  <td>
                    <DatePicker
                    className='datepick'
                      selected={fromDates[record.employee_name]}
                      placeholderText='Selece from date'
                      onChange={(date) => handleFromDateChange(record.employee_name, convertToUTC(date))}
                      dateFormat="yyyy-MM-dd"
                      utcOffset={0} // Ensure UTC offset is considered
                    />
                  </td>
                  <td>
                    <DatePicker
                    className='datepick'
                      selected={toDate}
                      placeholderText='Selece to date'
                      onChange={(date) => setToDate(convertToUTC(date))}
                      dateFormat="yyyy-MM-dd"
                      utcOffset={0} // Ensure UTC offset is considered
                    />
                  </td>
                  <td>
                    <button onClick={() => handleDownload(record.employee_name)}>Download</button>
                    <button onClick={() => handleSendEmail(record.employee_name)}>Send Email</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* New Weekly Report Button */}
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSendWeeklyReport} disabled={loading}>
              {loading ? 'Sending Weekly Report...' : 'Send Weekly Report'}
            </button>

            <button style={{marginLeft:'2vmin'}} onClick={goBack}> Back</button>
          </div>
        </>
      )}
    </div>
  );
};

export default Report;
