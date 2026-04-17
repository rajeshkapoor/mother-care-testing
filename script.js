// LocalStorage Key for appointments
const APPOINTMENTS_KEY = 'mcc_appointments';

// Initialize appointments if not present
if (!localStorage.getItem(APPOINTMENTS_KEY)) {
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify([
        {
            id: 'APT001',
            name: 'Jane Doe',
            age: 28,
            symptoms: 'Routine Checkup',
            date: '2023-11-20',
            time: '10:00 AM',
            status: 'Confirmed'
        }
    ]));
}

// ------ Toast Notification System ------
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = type === 'success' ? '<i class="fa-solid fa-circle-check" style="color: var(--secondary); font-size: 1.5rem;"></i>' 
                                  : '<i class="fa-solid fa-circle-info" style="color: var(--primary); font-size: 1.5rem;"></i>';
    
    toast.innerHTML = `${icon} <div><h4 style="margin:0">${type === 'success' ? 'Success' : 'Notification'}</h4><p style="margin:0; font-size:0.9rem; color:var(--text-light)">${message}</p></div>`;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ------ Auth Modal Logic ------
const modal = document.getElementById('authModal');

function openAuthModal() {
    modal.classList.add('active');
}

function closeAuthModal() {
    modal.classList.remove('active');
    // Reset form state
    document.getElementById('otpGroup').style.display = 'none';
    document.getElementById('otpSubmitBtn').innerText = 'Send OTP';
}

// Close modal on outside click
window.addEventListener('click', (e) => {
    if (e.target === modal) closeAuthModal();
});

// Mock OAuth
function mockOAuthLogin() {
    showToast('Redirecting to Google Login...', 'info');
    setTimeout(() => {
        showToast('Successfully logged in with Google!', 'success');
        closeAuthModal();
    }, 1500);
}

// Mock OTP
let otpSent = false;
function mockOTPLogin(e) {
    e.preventDefault();
    if (!otpSent) {
        // Step 1: Send OTP
        const phone = document.getElementById('loginPhone').value;
        if(phone.length < 10) return alert('Enter a valid phone number.');
        
        showToast(`OTP sent successfully to ${phone}`, 'success');
        document.getElementById('otpGroup').style.display = 'block';
        document.getElementById('otpSubmitBtn').innerText = 'Verify & Login';
        otpSent = true;
    } else {
        // Step 2: Verify OTP
        const otp = document.getElementById('loginOTP').value;
        if(otp.length < 4) return alert('Enter a valid OTP.');
        
        showToast('Phone number verified. Logged in successfully!', 'success');
        closeAuthModal();
        otpSent = false; // reset
    }
}

// ------ Appointment Booking Logic ------
function handleBooking(e) {
    e.preventDefault();

    const name = document.getElementById('p-name').value;
    const age = document.getElementById('p-age').value;
    const phone = document.getElementById('p-phone').value;
    const symptoms = document.getElementById('p-symptoms').value;
    const date = document.getElementById('p-date').value;
    const time = document.getElementById('p-time').value;

    const newAppointment = {
        id: 'APT' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
        name,
        age,
        phone,
        symptoms,
        date,
        time,
        status: 'Pending' // Initial state
    };

    // Save to local storage for Admin Dashboard
    const appointments = JSON.parse(localStorage.getItem(APPOINTMENTS_KEY)) || [];
    appointments.push(newAppointment);
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));

    // Show alerts (Simulated Notifications)
    showToast('Your appointment is saved! Redirecting to WhatsApp...', 'success');
    
    // Redirect to WhatsApp so patient can notify the clinic
    const waText = `Hello Clinic! I have booked an appointment.
Name: ${name}
Date: ${date}
Time: ${time}
Symptoms: ${symptoms}`;
    const waLink = `https://wa.me/919876543210?text=${encodeURIComponent(waText)}`;
    
    setTimeout(() => {
        window.open(waLink, '_blank');
    }, 1000);
    
    // Simulate Doctor Notification via a second toast shortly after
    setTimeout(() => {
        showToast(`Dr. Sapna Gupta has received a notification for your booking on ${date} at ${time}.`, 'info');
    }, 1500);

    // Reset Form
    document.getElementById('bookingForm').reset();
}

// ------ Theme Toggle Logic ------
function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('mcc_theme', isDark ? 'dark' : 'light');
    
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
}

// Check saved theme on load
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('mcc_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        const icon = document.querySelector('#themeToggle i');
        if (icon) icon.className = 'fa-solid fa-sun';
    }
});
