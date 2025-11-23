 // Helper function to check if the date is in the future
 function isFutureDate(dateString) {
    const currentDate = new Date();
    const appointmentDate = new Date(dateString);
    return appointmentDate > currentDate;
}

function isPastDate(dateString) {
    const currentDate = new Date();
    const appointmentDate = new Date(dateString);
    return appointmentDate < currentDate;
}


function confirmCancel(appointmentId) {
    return confirm('Are you sure you want to cancel this appointment?');
}

// Function to cancel an appointment
function cancelAppointment(appointmentId) {
    const confirmCancel = confirm('Are you sure you want to cancel this appointment?');
    if (confirmCancel) {
        fetch('/cancelAppointment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ appointmentId }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.message) {
                    alert(data.message);
                    // Update the UI as needed, e.g., hide the cancel button or mark as canceled
                    // You can use JavaScript to manipulate the DOM here
                }
            })
            .catch(error => {
                console.error('Error canceling appointment:', error);
                alert('Error canceling appointment. Please try again.');
            });
    }
}