const express = require('express');

const mysql = require('mysql2');

const cors = require('cors');

const app = express();

const nodemailer = require('nodemailer');

const moment = require('moment');

 

app.use(cors());

app.use(express.json());

 

const db = mysql.createConnection({

  host: 'localhost',

  user: 'root',  // replace with your MySQL username

  password: '',  // replace with your MySQL password

  database: 'timetracking', // replace with your database name

});

 

db.connect((err) => {

  if (err) {

    console.error('Error connecting to database:', err);

    return;

  }

  console.log('Connected to MySQL database');

});

 

app.get('/report', (req, res) => {

  const query = `SELECT DISTINCT employee_name FROM timetracker`;

  db.execute(query, (err, result) => {

    if (err) {

      console.error('Error fetching data:', err);

      return res.status(500).json({ success: false, message: 'Error fetching data' });

    } else {

      res.json({ success: true, data: result });

    }

  });

});





app.get('/download', (req, res) => {

  const { employee, fromDate, toDate } = req.query;

 

  // Convert fromDate and toDate to UTC strings for consistent database querying

  const fromDateUTC = new Date(fromDate + 'T00:00:00Z').toISOString().split('T')[0];

  const toDateUTC = new Date(toDate + 'T23:59:59Z').toISOString().split('T')[0]; // Set to end of day

 

  // Log dates to check values

  console.log('From Date (UTC):', fromDateUTC);

  console.log('To Date (UTC):', toDateUTC);

 

  // Helper function to generate all dates in the range along with the day of the week

  const getAllDatesInRange = (startDate, endDate) => {

      const dates = [];

      let currentDate = new Date(startDate);

 

      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

 

      while (currentDate <= new Date(endDate)) {

          const formattedDate = new Date(currentDate).toISOString().split('T')[0]; // Format date as 'YYYY-MM-DD'

          const dayName = dayNames[currentDate.getUTCDay()]; // Get the day name

          dates.push({ date: formattedDate, day: dayName }); // Store the date and day name

          currentDate.setDate(currentDate.getDate() + 1);

      }

 

      return dates;

  };

 

  const allDates = getAllDatesInRange(fromDateUTC, toDateUTC);

 

  const query = `SELECT

      day,

      DATE_FORMAT(date, '%Y-%m-%d') AS date,

      clockin,

      clockout,

      break1,

      break2,

      lunch1,

      lunch2,

      total_hours,

      remarks

    FROM timetracker

    WHERE employee_name = ? AND date BETWEEN ? AND ?`;

 

  db.execute(query, [employee, fromDateUTC, toDateUTC], (err, result) => {

    console.log("result", result);

    if (err) {

      return res.json({ success: false, message: 'Error fetching report data' });

    }

 

    // Ensure result is not undefined

    if (!result || result.length === 0) {

      return res.json({ success: true, csvContent: `Employee Name\n${employee}\nDay Off,No data found for the specified date range` });

    }

 

    const existingRecords = {};

    result.forEach(row => {

      const dateKey = new Date(row.date).toISOString().split('T')[0]; // Format date as 'YYYY-MM-DD'

      existingRecords[dateKey] = row; // Store rows with date as the key

      console.log(row,"row");

    });

 

    const csvData = allDates.map(({ date, day }) => {

        if (existingRecords[date]) {

            // If clock-in data exists, return the corresponding row

            const row = existingRecords[date];

           

            return `${day},${date},${row.clockin},${row.clockout},${row.break1},${row.break2},${row.lunch1},${row.lunch2},${row.total_hours},${row.remarks}`;

        } else {

            // If no data exists for the date, mark it as "Day Off" in the Clock In column, but show the correct day

            return `${day},${date},Day Off,,,,,,`;

        }

    }).join('\n');

 

    // Send the CSV response

    res.json({

        success: true,

        csvContent: `Employee Name\n${employee}\nDay,Date,Clock In,Clock Out,Break1,Break2,Lunch1,Lunch2,Total Hours,Remarks\n${csvData}`

    });

  });

});

 

// Helper function to convert time from 'HH:mm:ss' format to seconds

const convertTimeToSeconds1 = (time) => {

  if (!time || time === '00:00:00') return 0;

  const parts = time.split(':');

  const hours = parseInt(parts[0], 10);

  const minutes = parseInt(parts[1], 10);

  const seconds = parts[2] ? parseInt(parts[2], 10) : 0;

  return hours * 3600 + minutes * 60 + seconds;

};

 

// Helper function to convert seconds to 'HH:mm:ss' format

const convertSecondsToTime = (seconds) => {

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const secs = seconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

};

 

// Helper function to generate all dates in the range

const getAllDatesInRange = (startDate, endDate) => {

  const dates = [];

  let currentDate = new Date(startDate);

 

  while (currentDate <= new Date(endDate)) {

    dates.push(new Date(currentDate).toISOString().split('T')[0]); // Format date as 'YYYY-MM-DD'

    currentDate.setDate(currentDate.getDate() + 1);

  }

 

  return dates;

};

 

app.post('/send-email', (req, res) => {

  const { employee, fromDate, toDate } = req.body;

 

  // Hardcoded email ID

  const emailTo = 'shraddhahegde074@gmail.com';

 

  // Get all dates in range for CSV formatting

  const allDates = getAllDatesInRangeemail(fromDate, toDate);

 

  const query = `SELECT

      day,

      DATE_FORMAT(date, '%Y-%m-%d') AS date,

      clockin,

      clockout,

      break1,

      break2,

      lunch1,

      lunch2,

      total_hours,

      remarks

    FROM timetracker

    WHERE employee_name = ? AND date BETWEEN ? AND ?`;

 

  db.execute(query, [employee, fromDate, toDate], (err, result) => {

    if (err) {

      console.error("Database Error:", err); // Log error on server

      return res.status(500).json({ success: false, message: 'Error fetching report data' });

    }

 

    // Initialize total times (in seconds)

    let totalBreak1Seconds = 0;

    let totalBreak2Seconds = 0;

    let totalLunch1Seconds = 0;

    let totalLunch2Seconds = 0;

    let totalHoursInSeconds = 0;

 

    // Store existing records with date as the key

    const existingRecords = {};

    result.forEach(row => {

      const dateKey = new Date(row.date).toISOString().split('T')[0]; // Format date as 'YYYY-MM-DD'

      existingRecords[dateKey] = row;

 

      // Convert times to seconds for accurate summation

      totalBreak1Seconds += convertTimeToSecondsemail(row.break1);

      totalBreak2Seconds += convertTimeToSecondsemail(row.break2);

      totalLunch1Seconds += convertTimeToSecondsemail(row.lunch1);

      totalLunch2Seconds += convertTimeToSecondsemail(row.lunch2);

      totalHoursInSeconds += convertTimeToSecondsemail(row.total_hours);

    });

 

    // Format CSV content

    const csvData = allDates.map(date => {

      if (existingRecords[date]) {

        const row = existingRecords[date];

        return `${employee},${row.day},${date},${row.clockin},${row.clockout},${row.break1},${row.break2},${row.lunch1},${row.lunch2},${row.total_hours},${row.remarks}`;

      } else {

        return `${employee},Day Off,${date},,,,`; // "Day Off" if no data exists for the date

      }

    }).join('\n');

 

    // Calculate totals for breaks, lunch, and total hours in 'HH:mm:ss' format

    const totalRow = `Total, , , , , ${convertSecondsToTimeemail(totalBreak1Seconds)}, ${convertSecondsToTimeemail(totalBreak2Seconds)}, ${convertSecondsToTimeemail(totalLunch1Seconds)}, ${convertSecondsToTimeemail(totalLunch2Seconds)}, ${convertSecondsToTimeemail(totalHoursInSeconds)},`;

 

    // Setup email transporter

    const transporter = nodemailer.createTransport({

      service: 'gmail',

      auth: {

        user: 'shraddhahegde074@gmail.com',

        pass: 'fies drzx kney pyir'

      }

    });

 

    const mailOptions = {

      from: 'sjhegde2001@gmail.com',

      to: emailTo,

      subject: `Report for ${employee} from ${fromDate} to ${toDate}`,

      text: `Please find attached the report for ${employee}.`,

      attachments: [

        {

          filename: `${employee}_report.csv`,

          content: `Employee Name,Day,Date,Clock In,Clock Out,Break1,Break2,Lunch1,Lunch2,Total Hours,Remarks\n${csvData}\n${totalRow}`,

          contentType: 'text/csv'

        }

      ]

    };

 

    // Send the email

    transporter.sendMail(mailOptions, (error, info) => {

      if (error) {

        console.error("Email Sending Error:", error); // Log error on server

        return res.status(500).json({ success: false, message: 'Error sending email' });

      } else {

        console.log('Email sent: ' + info.response); // Log success message

        return res.json({ success: true, message: 'Email sent successfully' });

      }

    });

  });

});

 

// Helper function to convert time from 'HH:mm:ss' format to seconds

const convertTimeToSecondsemail = (time) => {

  if (!time || time === '00:00:00') return 0;

  const parts = time.split(':');

  const hours = parseInt(parts[0], 10);

  const minutes = parseInt(parts[1], 10);

  const seconds = parts[2] ? parseInt(parts[2], 10) : 0;

  return hours * 3600 + minutes * 60 + seconds;

};

 

// Helper function to convert seconds to 'HH:mm:ss' format

const convertSecondsToTimeemail = (seconds) => {

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const secs = seconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

};

 

// Helper function to generate all dates in the range

const getAllDatesInRangeemail = (startDate, endDate) => {

  const dates = [];

  let currentDate = new Date(startDate);

 

  while (currentDate <= new Date(endDate)) {

    dates.push(new Date(currentDate).toISOString().split('T')[0]); // Format date as 'YYYY-MM-DD'

    currentDate.setDate(currentDate.getDate() + 1);

  }

 

  return dates;

};

 
app.post('/sendWeeklyReport', async (req, res) => {
  const daysOfWeek = getDaysOfPreviousWeek(); // All days of the previous week

  try {
    // Query for fetching data of all employees for the previous week
    const query = `SELECT
        employee_name,
        day,
        DATE_FORMAT(date, '%Y-%m-%d') AS date,
        clockin,
        clockout,
        break1,
        break2,
        lunch1,
        lunch2,
        total_hours,
        remarks
      FROM timetracker
      WHERE date BETWEEN ? AND ?
      ORDER BY employee_name, date`;

    const fromDate = daysOfWeek[0].date;
    const toDate = daysOfWeek[6].date;

    // Execute query
    db.execute(query, [fromDate, toDate], (err, result) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Error fetching report data' });
      }

      const csvRows = [];
      let employeeData = {};

      // Group data by employee and date
      result.forEach((row) => {
        if (!employeeData[row.employee_name]) {
          employeeData[row.employee_name] = {};
        }
        employeeData[row.employee_name][row.date] = row; // Store the row data by date
      });

      // Get all unique employees from the database
      const employeeNamesQuery = `SELECT DISTINCT employee_name FROM timetracker`;
      db.execute(employeeNamesQuery, [], (err, employeeResult) => {
        if (err) {
          return res.status(500).json({ success: false, message: 'Error fetching employee names' });
        }

        const allEmployeeNames = employeeResult.map(emp => emp.employee_name);

        // Generate CSV for each employee
        allEmployeeNames.forEach((employeeName) => {
          let hasClockedIn = false; // Track if employee has any clock-in records for the week
          csvRows.push(`Employee Name: ${employeeName}`);
          csvRows.push('Employee Name,Day,Date,Clock In,Clock Out,Break1,Break2,Lunch1,Lunch2,Total Hours,Remarks');

          // Loop through all days of the previous week
          daysOfWeek.forEach((day) => {
            const row = employeeData[employeeName] ? employeeData[employeeName][day.date] : null;

            if (row) {
              hasClockedIn = true; // Employee has data for this day
              const break1Seconds = convertTimeToSeconds(row.break1);
              const break2Seconds = convertTimeToSeconds(row.break2);
              const lunch1Seconds = convertTimeToSeconds(row.lunch1);
              const lunch2Seconds = convertTimeToSeconds(row.lunch2);
              const totalHoursInRowSeconds = convertTimeToSeconds(row.total_hours);

              csvRows.push(`${employeeName},${day.day},${day.date},${row.clockin},${row.clockout},${convertSecondsToTime1(break1Seconds)},${convertSecondsToTime1(break2Seconds)},${convertSecondsToTime1(lunch1Seconds)},${convertSecondsToTime1(lunch2Seconds)},${convertSecondsToTime1(totalHoursInRowSeconds)},${row.remarks}`);
            } else {
              // Only add "Day Off" once per day for employees without data
              csvRows.push(`${employeeName},${day.day},${day.date},Day Off,,,,,,,`);
            }
          });
        });

        const csvContent = csvRows.join('\n');
        
        // Send email with CSV attachment
        sendReportEmail(csvContent, fromDate, toDate, (error, info) => {
          if (error) {
            console.log("Email error:", error);
            return res.status(500).json({ success: false, message: 'Error sending email' });
          }
          return res.json({ success: true, message: 'Email sent successfully' });
        });
      });
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});



 
// Convert HH:mm or HH:mm:ss to total seconds
const convertTimeToSeconds = (time) => {
  if (!time) return 0;  // If time is null or undefined, return 0
  const parts = time.split(':');  // Split time by ':'
  
  // Convert parts to integers
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parts[2] ? parseInt(parts[2], 10) : 0; // If seconds part is missing, assume 0
  
  // Return total time in seconds
  return (hours * 3600) + (minutes * 60) + seconds;
};

// Pad single-digit numbers with a leading zero


const convertSecondsToTime1 = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  const padNumber = (num) => (num < 10 ? `0${num}` : num);
  return `${padNumber(hours)}:${padNumber(minutes)}:${padNumber(secs)}`;

};


 

// Function to send the email with the CSV attachment

const sendReportEmail = (csvContent, fromDate, toDate, callback) => {

  const transporter = nodemailer.createTransport({

    service: 'gmail',

    auth: {

      user: 'shraddhahegde074@gmail.com',

      pass: 'fies drzx kney pyir',

    },

  });

 

  const mailOptions = {

    from: 'shraddhahegde074@gmail.com',

    to: 'shraddhahegde074@gmail.com', // Specify recipient email here

    subject: `Weekly Report for ${fromDate} to ${toDate}`,

    text: 'Please find attached the weekly report.',

    attachments: [

      {

        filename: `weekly_report_${fromDate}_to_${toDate}.csv`,

        content: csvContent,

        contentType: 'text/csv',

      },

    ],

  };

 

  transporter.sendMail(mailOptions, callback);

};




// Updated login endpoint

app.post('/login', (req, res) => {

  const { employeeName, password } = req.body;

 

  const query = 'SELECT * FROM employee WHERE employee_name = ? AND password = ?';

  db.query(query, [employeeName, password], (err, results) => {

    if (err) {

      console.error('Database error:', err);

      return res.status(500).json({ success: false, message: 'Database error' });

    }

 

    if (results.length > 0) {

      const user = results[0]; // Get the first matching user

      const checkClockedInQuery = 'SELECT * FROM timetracker WHERE employee_name = ? AND clockout IS NULL';

      db.query(checkClockedInQuery, [employeeName], (err, clockInResults) => {

        if (err) {

          console.error('Database error:', err);

          return res.status(500).json({ success: false, message: 'Database error' });

        }

 

        const hasClockedIn = clockInResults.length > 0;

        res.json({

          success: true,

          hasClockedIn,

          role: user.role, // Return the user's role

        });

      });

    } else {

      res.status(401).json({ success: false, message: 'Invalid credentials' });

    }

  });

});

 

// Get Weekly Data for an Employee

app.post('/weeklydata', (req, res) => {

  const { employeeName } = req.body;

 

  console.log('Received employeeName:', employeeName); // Log employeeName

 

  const today = new Date();

  // Calculate the previous Monday

  const previousMonday = new Date(today);

  previousMonday.setDate(today.getDate() - (today.getDay() === 0 ? 6 : today.getDay() - 1));

 

  // Current Sunday

  const currentSunday = new Date(today);

  currentSunday.setDate(today.getDate() + (7 - today.getDay()));

 

  const firstDayOfWeek = previousMonday.toISOString().split('T')[0]; // Previous Monday

  const lastDayOfWeek = currentSunday.toISOString().split('T')[0]; // Current Sunday

 

  console.log('First Day of Week:', firstDayOfWeek);

  console.log('Last Day of Week:', lastDayOfWeek);

 

  const getWeeklyDataQuery = `

    SELECT

      day,

      DATE_FORMAT(date, '%d:%m:%Y') AS date,

      clockin,

      clockout,

      break1,

      break2,

      lunch1,

      lunch2,

      total_hours,

      remarks

    FROM timetracker

    WHERE employee_name = ? AND date BETWEEN ? AND ?`;

 

  db.query(getWeeklyDataQuery, [employeeName, firstDayOfWeek, lastDayOfWeek], (err, results) => {

    // console.log(results, "result");

    if (err) {

      console.error('Database error:', err);

      return res.status(500).json({ success: false, message: 'Database error' });

    }

 

    if (results.length === 0) {

      console.log('No results found for the query.');

    }

 

    res.json({ success: true, data: results });

  });

});

 

app.post('/checkBreakLunchStatus', (req, res) => {

  const { employeeName } = req.body;

 

  const query = `

      SELECT break1, break2, lunch1, lunch2

      FROM timetracker

      WHERE employee_name = ?

      ORDER BY id DESC

      LIMIT 1

  `;

 

  db.query(query, [employeeName], (err, result) => {

      if (err) {

          console.error('Failed to fetch break/lunch data:', err);

          return res.status(500).json({ message: 'Internal server error' });

      }

 

      if (result.length > 0) {

        console.log('brks',result)

          const { break1, break2, lunch1, lunch2 } = result[0];

 

          // Send the break and lunch status as response

          res.status(200).json({

              break1: break1 || '00:00',

              break2: break2 || '00:00',

              lunch1: lunch1 || '00:00',

              lunch2: lunch2 || '00:00',

          });

      } else {

          // If no entry found for this employee, assume no breaks or lunch have been taken

          res.status(200).json({

              break1: '00:00',

              break2: '00:00',

              lunch1: '00:00',

              lunch2: '00:00',

          });

      }

  });

});




// Clock In

app.post('/clockin', (req, res) => {

  const { employeeName } = req.body;

  const now = new Date();

  const clockInTime = now.toTimeString().split(' ')[0]; // HH:MM:SS

  const today = now.toISOString().split('T')[0]; // YYYY-MM-DD

 

  const checkClockInQuery = `

    SELECT * FROM timetracker

    WHERE employee_name = ? AND date = ? AND clockin IS NOT NULL`;

 

  db.query(checkClockInQuery, [employeeName, today], (err, results) => {

    if (err) {

      console.error('Database error:', err);

      return res.status(500).json({ success: false, message: 'Database error' });

    }

 

    if (results.length > 0) {

      return res.status(400).json({ success: false, message: 'Employee cannot clock in twice a day.' });

    }

 

    const insertClockInQuery = `

      INSERT INTO timetracker (employee_name, date, clockin, day)

      VALUES (?, ?, ?, ?)`;

 

    const dayOfWeek = now.toLocaleString('en-US', { weekday: 'long' });

 

    db.query(insertClockInQuery, [employeeName, today, clockInTime, dayOfWeek], (err) => {

      if (err) {

        console.error('Database error:', err);

        return res.status(500).json({ success: false, message: 'Database error' });

      }

      res.json({ success: true, message: 'Clocked in successfully!', employeeName, date: today, clockInTime, dayOfWeek });

    });

  });

});

 

// Insert Break
app.post('/break', (req, res) => {
  const { employeeName, breakType, breakDuration } = req.body; // breakDuration comes from frontend
  const query = `UPDATE timetracker SET ${breakType} = ? WHERE employee_name = ? AND clockout IS NULL`;
  // Convert breakDuration from milliseconds to a readable time format if necessary
  const duration = new Date(breakDuration).toISOString().substr(11, 8); // "HH:MM:SS" format
  db.query(query, [duration, employeeName], (err) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: `${breakType} recorded successfully!` });
  });
});



app.post('/lunch', (req, res) => {
  const { employeeName, lunchType, lunchDuration } = req.body; 
  const query = `UPDATE timetracker SET ${lunchType} = ? WHERE employee_name = ? AND clockout IS NULL`;
  const duration = new Date(lunchDuration).toISOString().substr(11, 8);
  db.query(query, [duration, employeeName], (err) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: `${lunchType} recorded successfully!` });
  });

});

 

// Clock Out

app.post('/clockout', (req, res) => {

    const { employeeName, remarks = "no remarks" } = req.body; // Default remarks to 'no remarks' if not provided

    console.log(remarks, "remarks");

 

    const now = new Date();

    const clockOutTime = now.toTimeString().split(' ')[0]; // HH:MM:SS format

 

    const query = `

      SELECT clockin,

             IFNULL(break1, '00:00:00') AS break1,

             IFNULL(break2, '00:00:00') AS break2,

             IFNULL(lunch1, '00:00:00') AS lunch1,

             IFNULL(lunch2, '00:00:00') AS lunch2,

             IFNULL(total_hours, '00:00:00') AS total_hours

           

      FROM timetracker

      WHERE employee_name = ? AND clockout IS NULL`;

 

    db.query(query, [employeeName], (err, results) => {

      if (err) {

        console.error('Database error:', err);

        return res.status(500).json({ success: false, message: 'Database error' });

      }

 

      if (results.length === 0) {

        return res.status(404).json({ success: false, message: 'No active clock-in found.' });

      }

 

      let { clockin, break1, break2, lunch1, lunch2 } = results[0];

 

      // If break or lunch values are NULL or empty, set them to '00:00:00'

      break1 = break1 || '00:00:00';

      break2 = break2 || '00:00:00';

      lunch1 = lunch1 || '00:00:00';

      lunch2 = lunch2 || '00:00:00';

 

      // Calculate total break and lunch durations in seconds

      const totalBreakSeconds = timeToSeconds(break1) + timeToSeconds(break2);

      const totalLunchSeconds = timeToSeconds(lunch1) + timeToSeconds(lunch2);

 

      // Calculate total working hours

      const totalWorkingHours = timeToSeconds(clockOutTime) - timeToSeconds(clockin);

 

      // Check if total break exceeds total working hours

      const totalBreakAndLunch = totalBreakSeconds + totalLunchSeconds;

      if (totalBreakAndLunch > totalWorkingHours) {

        return res.status(400).json({ success: false, message: 'Total break time cannot exceed working hours.' });

      }

 

      // Calculate total hours worked

      const totalHours = secondsToTime(totalWorkingHours - totalBreakAndLunch);

 

      // Proceed to update the clock out time, total hours, breaks, lunches, and remarks

      const totalHoursQuery = `

        UPDATE timetracker

        SET clockout = ?, total_hours = ?,

            break1 = IFNULL(break1, '00:00:00'),

            break2 = IFNULL(break2, '00:00:00'),

            lunch1 = IFNULL(lunch1, '00:00:00'),

            lunch2 = IFNULL(lunch2, '00:00:00'),

            remarks = ?

        WHERE employee_name = ? AND clockout IS NULL`;

 

      db.query(totalHoursQuery, [clockOutTime, totalHours, remarks || "no remarks", employeeName], (err) => {

        if (err) {

          console.error('Database error:', err);

          return res.status(500).json({ success: false, message: 'Database error' });

        }

        res.json({ success: true, message: 'Clocked out successfully!' });

      });

    });

  });

 

 

// Utility function to convert time (HH:MM:SS) to seconds

function timeToSeconds(time) {

  const parts = time.split(':');

  return (parseInt(parts[0]) * 3600) + (parseInt(parts[1]) * 60) + parseInt(parts[2]);

}

 

// Utility function to convert seconds to time (HH:MM:SS)

function secondsToTime(seconds) {

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const secs = seconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

}

app.post('/checkClockIn', (req, res) => {
  const { employeeName, date } = req.body;

  // Validate the date format (yyyy-mm-dd)
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!datePattern.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use yyyy-mm-dd.' });
  }

  // Check if the employee clocked in and out on the given date
  const query = `
      SELECT clockin, clockout, 
             CASE WHEN clockin IS NULL AND clockout IS NULL THEN true ELSE false END AS dayoff
      FROM timetracker
      WHERE employee_name = ? AND date = ?
  `;

  db.query(query, [employeeName, date], (error, results) => {
      if (error) {
          return res.status(500).json({ message: 'Database error', error });
      }

      if (results.length > 0) {
          const { clockin, clockout, dayoff } = results[0];

          if (!clockin && !clockout) {
              // If there's no clock-in or clock-out, mark as day off
              return res.json({ clockedIn: null, clockedOut: null, dayoff: true });
          }

          return res.json({
              clockedIn: clockin,
              clockedOut: clockout,
              dayoff: false
          });
      }

      // No records found, it's a day off
      res.json({ clockedIn: null, clockedOut: null, dayoff: true });
  });
});

 

const getDaysOfPreviousWeek = () => {

  const daysOfWeek = [];

  const previousMonday = moment().startOf('isoWeek').subtract(1, 'weeks');

 

  for (let i = 0; i < 7; i++) {

    const day = previousMonday.clone().add(i, 'days');

    daysOfWeek.push({

      day: day.format('dddd'), // Day name (e.g., Monday)

      date: day.format('YYYY-MM-DD'), // Date in YYYY-MM-DD format

    });

  }

 

  return daysOfWeek;

};

app.get('/employeeData', (req, res) => {
  const currentDate = new Date();
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const query = `
    SELECT employee_name, clockin, date
    FROM timetracker
    WHERE date BETWEEN ? AND ?
  `;

  db.query(query, [startOfMonth.toISOString().split('T')[0], endOfMonth.toISOString().split('T')[0]], (error, results) => {
    if (error) {
      return res.status(500).json({ message: 'Database error', error });
    }
    res.json(results);
  });
});
// Endpoint to get employees with role 'employee'
app.get('/api/employees', (req, res) => {
  const query = 'SELECT * FROM employee WHERE role = "employee"';
  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Error fetching employees' });
    }
    res.json(results);
  });
});


// Endpoint to get the next available ID
app.get('/api/employees/next-id', (req, res) => {
  const query = 'SELECT MAX(id) AS maxId FROM employee';
  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Error fetching next ID' });
    }
    const nextId = results[0].maxId + 1 || 1; // If there are no employees, start at 1
    res.json({ nextId });
  });
});


// Endpoint to add a new employee
app.post('/api/employees', (req, res) => {
  const { id, employee_name, password, role } = req.body;
  const query = 'INSERT INTO employee (id, employee_name, password, role) VALUES (?, ?, ?, ?)';
  db.query(query, [id, employee_name, password, role], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Error adding employee' });
    }
    res.status(201).json({ id, employee_name, password, role });
  });
});

// Endpoint to update an employee
app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const { employee_name, password, role } = req.body;
  const query = 'UPDATE employee SET employee_name = ?, password = ?, role = ? WHERE id = ?';
  db.query(query, [employee_name, password, role, id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Error updating employee' });
    }
    res.json({ id, employee_name, password, role });
  });
});

// Endpoint to delete an employee
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  
  // Start a transaction to ensure data integrity
  db.beginTransaction((err) => {
    if (err) throw err;

    const deleteQuery = 'DELETE FROM employee WHERE id = ?';
    db.query(deleteQuery, [id], (err, results) => {
      if (err) {
        return db.rollback(() => {
          console.error(err);
          res.status(500).json({ success: false, message: 'Error deleting employee' });
        });
      }

      // Update remaining employees' IDs
      const updateQuery = 'UPDATE employee SET id = id - 1 WHERE id > ?';
      db.query(updateQuery, [id], (err, results) => {
        if (err) {
          return db.rollback(() => {
            console.error(err);
            res.status(500).json({ success: false, message: 'Error updating employee IDs' });
          });
        }

        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              console.error(err);
              res.status(500).json({ success: false, message: 'Error committing transaction' });
            });
          }
          res.status(204).send(); // No content
        });
      });
    });
  });
});


// Endpoint to fetch today's employee clock-in/out status
app.get('/api/employee-status', (req, res) => {
  const query = `
    SELECT e.id, e.employee_name, t.clockin, t.clockout
    FROM employee e
    LEFT JOIN timetracker t ON e.employee_name = t.employee_name AND DATE(t.date) = CURDATE()
    WHERE e.role = 'employee'
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Error fetching employee status' });
    }
    res.json(results);
  });
});





const PORT = 5000;

app.listen(PORT, () => {

  console.log(`Server is running on port ${PORT}`);

});