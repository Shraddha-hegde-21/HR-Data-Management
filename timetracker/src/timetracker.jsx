import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import './Timetracker.css';
import clockin from  './images/clockin.jpeg'
import  clockout from './images/clockout.jpeg'
import  lunch from './images/lunch.jpeg'
import break1 from './images/break.jpeg'

const TimeTracker = ({ employeeName, hasClockedIn }) => {
    const [clockedIn, setClockedIn] = useState(hasClockedIn);
    const [weeklyData, setWeeklyData] = useState([]);
    const [currentDay, setCurrentDay] = useState('');
    const [currentDate, setCurrentDate] = useState('');
    const [clockInData, setClockInData] = useState(null);
    const [clockInMessage, setClockInMessage] = useState('');
    const [isClockInButtonDisabled, setIsClockInButtonDisabled] = useState(false);
    const [isBreakDisabled, setIsBreakDisabled] = useState({ break1: false, break2: false });
    const [isLunchDisabled, setIsLunchDisabled] = useState({ lunch1: false, lunch2: false });
    const [remarks, setRemarks] = useState('');
    const [dateStatus, setDateStatus] = useState({});

    useEffect(() => {
        const fetchWeeklyData = async () => {
            console.log("Fetching weekly data for:", employeeName);
           const response = await fetch('http://localhost:5000/weeklydata', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ employeeName }),
            });

           const data = await response.json();
            console.log("Response:", data);
            if (response.ok) {
                setWeeklyData(data.data);
            } else {
                Swal.fire({
                    icon: 'error',
                    
                    text: 'failed to fetch weekly data',
                    confirmButtonText: 'Try Again',
                    imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                    imageWidth: 150, // Set the width of the GIF
                    imageHeight: 150, // Set the height of the GIF
                    imageAlt: 'Sad face', // Alternate text for the image
                })
            }
        };

       fetchWeeklyData();
       // Set the current day and date
        const today = new Date().toLocaleString('en-US', { weekday: 'long' });
       setCurrentDay(today);
        setCurrentDate(new Date().toLocaleDateString());
        // Fetch the break/lunch values to determine button states
        const checkBreakAndLunchStatus = async () => {
            const response = await fetch('http://localhost:5000/checkBreakLunchStatus', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ employeeName }),
            });

            const breakLunchData = await response.json();
            if (response.ok) {
                const { break1, break2, lunch1, lunch2 } = breakLunchData;
                console.log('Break and Lunch Status:', breakLunchData);
                // Disable buttons if break/lunch has been taken (value is not zero)
                setIsBreakDisabled({
                    break1: break1 !== '00:00:00',
                    break2: break2 !== '00:00:00',
                });
                console.log(break1 !== '00:00:00', "brk1")
                setIsLunchDisabled({
                    lunch1: lunch1 !== '00:00:00',
                    lunch2: lunch2 !== '00:00:00',
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    
                    text: 'failed to fetch weekly data',
                    confirmButtonText: 'Try Again',
                    imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                    imageWidth: 150, // Set the width of the GIF
                    imageHeight: 150, // Set the height of the GIF
                    imageAlt: 'Sad face', // Alternate text for the image
                })
            }
        };


       // Run the check on component load
        checkBreakAndLunchStatus();
        checkClockInStatusForDates();
    }, [employeeName]);

    const updateWeeklyData = async () => {
        const response = await fetch('http://localhost:5000/weeklydata', {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
            },
           body: JSON.stringify({ employeeName }),
        });
        const data = await response.json();
        console.log("Updated Weekly Data Response:", data);
        if (response.ok) {
           setWeeklyData(data.data);
        } else {
            Swal.fire({
                icon: 'error',
                text: 'failed to fetch weekly data',
                confirmButtonText: 'Try Again',
                imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                imageWidth: 150, // Set the width of the GIF
                imageHeight: 150, // Set the height of the GIF
                imageAlt: 'Sad face', // Alternate text for the image
            })
        }

    };



    const handleClockIn = async () => {
        const response = await fetch('http://localhost:5000/clockin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
           body: JSON.stringify({ employeeName }),
        });
        const data = await response.json();

        if (response.ok) {
            setClockInMessage(`${data.employeeName} has clocked in!`);
            setClockedIn(true);
            setIsClockInButtonDisabled(true);
            setClockInData({
                 employeeName: data.employeeName,
                date: data.date,
                clockInTime: data.clockInTime,
                 dayOfWeek: data.dayOfWeek,
            });
           setWeeklyData((prevData) => [

                ...prevData,
               {
                   day: data.dayOfWeek,
                   date: data.date,
                    clockin: data.clockInTime,
                   clockout: '00:00',
                   break1: '00:00',
                    break2: '00:00',
                    lunch1: '00:00',
                    lunch2: '00:00',
               },
            ]);



            Swal.fire({
                icon: 'success',
                title: 'Clcoked In Sucessfully',
                confirmButtonText: 'Continue',
                html: `<img src="${clockin}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                imageAlt: 'Success',
            })

            setTimeout(() => {
                window.location.href = '/'; 
            }, 5000);

        } else {
            Swal.fire({
                icon: 'error',
                // title: '😢 Invalid Credentials',
                text: data.message,
                confirmButtonText: 'Try Again',
                imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                imageWidth: 150, // Set the width of the GIF
                imageHeight: 150, // Set the height of the GIF
                imageAlt: 'Sad face', // Alternate text for the image
            })
        }
    };



    const handleBreak = async (breakType) => {
        if (!localStorage.getItem(`${breakType}_startTime`)) {
            // Store the break start time
            localStorage.setItem(`${breakType}_startTime`, new Date().toISOString());
            Swal.fire({
                icon: 'success',
                title: 'Break Started',
                text: 'Your break has started. Click again to end it.',
                confirmButtonText: 'Continue',
                html: `<img src="${break1}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                imageAlt: 'Success',
            });
            setTimeout(() => {
                window.location.href = '/'; // Redirect to login page after 5 seconds
            }, 5000);
        } else {
            // Break end logic
            const startTime = new Date(localStorage.getItem(`${breakType}_startTime`));
            const endTime = new Date();
            const breakDuration = Math.abs(endTime - startTime); // Time difference in milliseconds
    
            // Send the break duration to the backend
            const response = await fetch('http://localhost:5000/break', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ employeeName, breakType, breakDuration }),
            });
    
            const data = await response.json();
            if (response.ok) {
                Swal.fire({
                    icon: 'success',
                    title: 'Break Ended',
                    text: 'Your break time has been recorded.',
                    html: `<img src="${break1}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                    imageAlt: 'Success',
                });
                localStorage.removeItem(`${breakType}_startTime`); // Clear start time
                setIsBreakDisabled((prevState) => ({
                    ...prevState,
                    [breakType]: true,
                })); // Disable the specific break button
                await updateWeeklyData();
                setTimeout(() => {
                    window.location.href = '/'; // Redirect to login page after 5 seconds
                }, 5000);
            } else {
                Swal.fire({
                    icon: 'error',
                    text: data.message,
                });
            }
        }
    };
    


    const handleLunch = async (lunchType) => {
        if (!localStorage.getItem(`${lunchType}_startTime`)) {
            // Store the break start time
            localStorage.setItem(`${lunchType}_startTime`, new Date().toISOString());
            Swal.fire({
                icon: 'success',
                title: 'Lunch Started',
                text: 'Your Lunch has started. Click again to end it.',
                confirmButtonText: 'Continue',
                html: `<img src="${lunch}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                imageAlt: 'Success',
            
            });
            setTimeout(() => {
                window.location.href = '/'; // Redirect to login page after 5 seconds
            }, 5000);
        }
        else {
            // Break end logic
            const startTime = new Date(localStorage.getItem(`${lunchType}_startTime`));
            const endTime = new Date();
            const lunchDuration = Math.abs(endTime - startTime); // Time difference in milliseconds
    
            // Send the break duration to the backend
            const response = await fetch('http://localhost:5000/lunch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ employeeName, lunchType, lunchDuration }),
            });
    
            const data = await response.json();
            if (response.ok) {
                Swal.fire({
                    icon: 'success',
                    title: 'Lunch Ended',
                    text: 'Your break time has been recorded.',
                    html: `<img src="${lunch}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                imageAlt: 'Success',
                });
                localStorage.removeItem(`${lunchType}_startTime`); // Clear start time
                setIsBreakDisabled((prevState) => ({
                    ...prevState,
                    [lunchType]: true,
                })); // Disable the specific break button
                await updateWeeklyData();
                setTimeout(() => {
                    window.location.href = '/'; // Redirect to login page after 5 seconds
                }, 5000);
            } else {
                Swal.fire({
                    icon: 'error',
                    text: data.message,
                });
            }
        }


       const response = await fetch('http://localhost:5000/lunch', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ employeeName, lunchType }),
        });
       const data = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Lunch Taken Successfully',
                confirmButtonText: 'Continue',
                html: `<img src="${lunch}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`,        
                imageAlt: 'Success',
            })
            setIsLunchDisabled((prevState) => ({
                ...prevState,
                [lunchType]: true,
            })); // Disable the specific lunch button
           await updateWeeklyData();

            setTimeout(() => {
                window.location.href = '/'; 
            }, 5000);

        } else {
            Swal.fire({
                icon: 'error',
               
                text: data.message,
                confirmButtonText: 'Try Again',
                imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                imageWidth: 150, // Set the width of the GIF
                imageHeight: 150, // Set the height of the GIF
                imageAlt: 'Sad face', // Alternate text for the image
            })
        }



    };



    const handleClockOut = async () => {

        // Check if break and lunch were taken, set to 00:00 if not

        const updatedBreak1 = isBreakDisabled.break1 ? '00:00' : '00:00';

        const updatedBreak2 = isBreakDisabled.break2 ? '00:00' : '00:00';

        const updatedLunch1 = isLunchDisabled.lunch1 ? '00:00' : '00:00';

        const updatedLunch2 = isLunchDisabled.lunch2 ? '00:00' : '00:00';



        // Send clock out request to backend with default break/lunch values if not taken

        const response = await fetch('http://localhost:5000/clockout', {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json',

            },

            body: JSON.stringify({

                employeeName,

                remarks,

                break1: updatedBreak1,

                break2: updatedBreak2,

                lunch1: updatedLunch1,

                lunch2: updatedLunch2,

            }),

        });



        const data = await response.json();



        if (response.ok) {

            Swal.fire({

                icon: 'success',
  
                title: 'Clcoked Out Sucessfully',
 
                confirmButtonText: 'Continue',
  
                html: `<img src="${clockout}" alt="My Image" style="width:200px;  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); border-radius:30%"/>`, 
          
  
                imageAlt: 'Success',
  
            })

            setClockedIn(false);



            // Reset break and lunch statuses after clocking out

            setIsBreakDisabled({ break1: false, break2: false });

            setIsLunchDisabled({ lunch1: false, lunch2: false });



            await updateWeeklyData();



            setTimeout(() => {

                window.location.href = '/';

            }, 5000);

        } else {

            Swal.fire({
                icon: 'error',
                
                text: data.message,
                confirmButtonText: 'Try Again',
                imageUrl: 'https://cdn.pixabay.com/photo/2016/05/14/18/23/emoticon-1392275_1280.png', // Add your GIF URL here
                imageWidth: 150, // Set the width of the GIF
                imageHeight: 150, // Set the height of the GIF
                imageAlt: 'Sad face', // Alternate text for the image
            })

        }

    };

    const goBack = async () => {
        window.location.href = '/';
    };



    const renderDayOff = (day) => {
        const dayData = weeklyData.find((entry) => entry.day === day);
        console.log("data", dayData)

        if (dayData && dayData.date) {
            // Assuming dayData.date is in dd:mm:yyyy format
            const formattedDate = dayData.date.replace(/:/g, '/'); // Replace colon with slash
            dayData.formattedDate = formattedDate; // Save the formatted date
        }
       
       // console.log("Dayyyyy data", dayData.remarks)
        if (!dayData) {
            const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            const todayIndex = daysOfWeek.indexOf(currentDay);
            const dayIndex = daysOfWeek.indexOf(day);
            if (dayIndex < todayIndex) {
                return (
                    <tr key={day}>
                        <td>{day}</td>
                        <td>Day Off</td>
                        <td></td>
                        <td></td>
                       <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                );

            } else if (dayIndex == todayIndex) {



                return (
            <tr key={day}>
                        <td>{day}</td>
                        <td>
                        </td>
                        <td>
                            {!clockedIn ? (
                                <button onClick={handleClockIn} className="clock-in-button">🕒 Clock In</button>
                            ) : ''}
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                       <td></td>
                        <td></td>
                    </tr>
               );
            }

           else {
                return (

                   <tr key={day}>
                        <td>{day}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
               );
            }

        } else {
            return (
               
                <tr key={day}>
                    <td>{dayData.day}</td>
                    <td>{dayData.formattedDate}</td>
                   
                    <td>{dayData.clockin || '00:00'}</td>
                    <td>
                        {dayData.clockout ||
                            (!dayData.clockin ? (
                                <>
                                    {/* No action when not clocked in */}
                                </>
                            ) : (
                                <div>
                                {/* Display button only if break1 is not set */}
                                    {!dayData.clockout && (
                                        <button
                                            onClick={() => {
                                                handleClockOut();
                                                // console.log("Break 1 button clicked for day: ", dayData.date);
                                            }}
                                       >
                                           Clock Out
                                        </button>
                                    )}
                                </div>
                            )

                            )}</td>

                    <td>

                        {dayData.break1 ||
                            (!dayData.clockin ? (
                                <>
                                    {/* No action when not clocked in */}
                                </>
                            ) : (
                                <div>
                                    {/* Display button only if break1 is not set */}
                                    {!dayData.break1 && (
                                       <button
                                        onClick={() => {
                                               handleBreak('break1');
                                              console.log("Break 1 button clicked for day: ", dayData.date);
                                            }}
                                        >
                                            Break 1
                                        </button>
                                    )}
                                </div>
                           )
                            )}
                    </td>

                    <td>
                        {dayData.break2 ||
                          (!dayData.clockin ? (
                                <>
                                  {/* No action when not clocked in */}
                               </>
                            ) : (
                                <div>
                                    {/* Display button only if break1 is not set */}
                                    {!dayData.break2 && (
                                       <button
                                            onClick={() => {
                                                handleBreak('break2');
                                                console.log("Break 1 button clicked for day: ", dayData.remarks);
                                           }}
                                       >
                                           Break 2
                                        </button>
                                    )}
                                </div>
                            )
                            )}
                    </td>

                    <td>
                        {dayData.lunch1 ||
                            (!dayData.clockin ? (
                                <>
                                    {/* No action when not clocked in */}
                                </>
                            ) : (
                                <div>
                                    {/* Display button only if break1 is not set */}
                                   {!dayData.lunch1 && (
                                       <button
                                            onClick={() => {
                                                handleLunch('lunch1');
                                                // console.log("Break 1 button clicked for day: ", dayData.date);
                                            }}
                                       >
                                            Lunch 1

                                        </button>

                                    )}

                                </div>

                            )

                            )}</td>

                    <td>

                        {dayData.lunch2 ||

                            (!dayData.clockin ? (

                                <>

                                    {/* No action when not clocked in */}

                                </>

                            ) : (

                                <div>

                                    { }

                                    {!dayData.lunch2 && (

                                        <button

                                            onClick={() => {

                                                handleLunch('lunch2');

                                                // console.log("Break 1 button clicked for day: ", dayData.date);



                                            }}



                                        >

                                            Lunch 2

                                        </button>

                                    )}

                                </div>

                            )

                            )}</td>

                    <td>{dayData.total_hours || '00:00'}</td>



                    <td>    {dayData.remarks ||

                        (

                            <div>

                                { }

                                {!dayData.remarks && (
                                    <textarea
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        placeholder="Enter remarks (optional)"
                                        rows="3"
                                        cols="30"
                                        id='remarks'
                                       style={{ display: 'block', marginBottom: '10px' }}
                                    />

                                )}

                            </div>

                        )

                    }</td>

                </tr>



            );



        }



    };

    const checkClockInStatusForDates = async () => {
        const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
        const statuses = {};
    
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), i));
            const formattedDate = date.toISOString().split('T')[0];
    
            const response = await fetch('http://localhost:5000/checkClockIn', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ employeeName, date: formattedDate }),
            });
    
            const data = await response.json();
    
            statuses[i] = {
                clockedIn: data.clockedIn ? true : false, // True if clocked in
                clockInTime: data.clockedIn || '00:00',   // Actual clock-in time, default to '00:00'
                clockOutTime: data.clockedOut || '00:00', // Actual clock-out time, default to '00:00'
                isDayOff: data.dayoff                     // Handle day-off status
            };
        }
    
        setDateStatus(statuses); // Update the state with the new statuses
    };
    
    const renderDateRow = () => {
        const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
        const currentDate = new Date().getDate();  // Get the current day of the month
        const dateRow = [];
    
        for (let i = 1; i <= daysInMonth; i++) {
            // Destructure clockedIn, clockInTime, clockOutTime, and isDayOff
            const { clockedIn, clockInTime, clockOutTime, isDayOff } = dateStatus[i] || { clockedIn: null, clockInTime: '00:00', clockOutTime: '00:00', isDayOff: false };
    
            // Determine the background color based on the conditions
            let backgroundColor;
            if (i >= currentDate) {
                backgroundColor = '#f9e066';  // Yellow for future days
            } else if (isDayOff) {
                backgroundColor = 'red';  // Red for day off
            } else if (clockedIn && clockOutTime !== '00:00') {
                backgroundColor = '#3f9a14';  // Green if clocked in and clocked out
            } else {
                backgroundColor = '#f9f23143';  // Default color for not clocked in
            }
    
            // Push the table cell with dynamic styling and title
            dateRow.push(
                <td
                    key={i}
                    style={{ backgroundColor: backgroundColor }}
                    title={
                        clockedIn
                            ? `Clock In: ${clockInTime}\nClock Out: ${clockOutTime}`
                            : isDayOff
                                ? 'Day Off'
                                : ''
                    }
                >
                    {i}
                </td>
            );
        }
    
        return <tr>{dateRow}</tr>;
    };
    


    return (
        <div id='container'>
            <h1 id='timetracker-title'>Time Tracker</h1>
            <table id="date-row-table">
                <thead>
                    <tr>
                        <th colSpan={31}>Days in Current Month</th>
                    </tr>
                </thead>
                <tbody>{renderDateRow()}</tbody>
            </table>
            <h2 id="welcome-message">Welcome, {employeeName}</h2>
            {clockInMessage && <div id="clockin-message">{clockInMessage}</div>}
            <h3 id="current-day-date">{currentDay}, {currentDate}</h3>
            <button id="back-button" onClick={goBack}>Back</button>
            <table id="time-tracker-table" border="1" cellPadding="10">
                <thead>
                    <tr>
                        <th>Day</th>
                        <th>Date</th>
                        <th>Clock In</th>
                        <th>Clock Out</th>
                        <th>Break 1</th>
                        <th>Break 2</th>
                        <th>Lunch 1</th>
                        <th>Lunch 2</th>
                        <th>Total Hours</th>
                        <th>Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(renderDayOff)}
                </tbody>
            </table>
        </div>
    );
}    

export default TimeTracker;

