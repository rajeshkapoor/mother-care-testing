const APPOINTMENTS_KEY = 'mcc_appointments';

// ------ Toast Notification System ------
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return; // Might be absent if not included in DOM properly

    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = type === 'success' ? '<i class="fa-solid fa-circle-check" style="color: var(--secondary); font-size: 1.5rem;"></i>' 
                                  : '<i class="fa-solid fa-circle-info" style="color: var(--primary); font-size: 1.5rem;"></i>';
    
    toast.innerHTML = `${icon} <div><h4 style="margin:0">${type === 'success' ? 'Success' : 'Alert'}</h4><p style="margin:0; font-size:0.9rem; color:var(--text-light)">${message}</p></div>`;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ------ Dashboard Logic ------
function loadAppointments() {
    const listEl = document.getElementById('appointmentsList');
    listEl.innerHTML = ''; // Clear existing
    
    let appointments = JSON.parse(localStorage.getItem(APPOINTMENTS_KEY)) || [];

    if (appointments.length === 0) {
        listEl.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-light);">No appointments found.</td></tr>`;
        return;
    }

    // Newest first
    appointments.reverse().forEach((apt, idx) => {
        const row = document.createElement('tr');
        row.className = 'appointment-row fade-in';
        row.style.animationDelay = `${idx * 0.1}s`;

        const badgeClass = apt.status === 'Confirmed' ? 'status-confirmed' : 
                           apt.status === 'Rejected' ? 'status-pending' : 'status-pending';

        row.innerHTML = `
            <td style="font-weight:600; color:var(--text-dark);">${apt.id}</td>
            <td>
                <div style="font-weight:500;">${apt.name}</div>
                <div style="font-size:0.85rem; color:var(--text-light);">${apt.age} yrs</div>
            </td>
            <td>
                <div><i class="fa-regular fa-calendar" style="color:var(--text-light); margin-right:4px;"></i> ${apt.date}</div>
                <div style="font-size:0.85rem; color:var(--text-light);"><i class="fa-regular fa-clock" style="margin-right:4px;"></i> ${apt.time}</div>
            </td>
            <td><span style="display:inline-block; max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${apt.symptoms}">${apt.symptoms}</span></td>
            <td><span class="status-badge ${badgeClass}" style="${apt.status === 'Rejected' ? 'background: #fee2e2; color: #ef4444;' : ''}">${apt.status}</span></td>
            <td>
                ${apt.status === 'Pending' ? `
                    <button class="action-btn accept" onclick="updateStatus('${apt.id}', 'Confirmed')" title="Confirm">
                        <i class="fa-solid fa-check"></i>
                    </button>
                    <button class="action-btn reject" onclick="updateStatus('${apt.id}', 'Rejected')" title="Reject/Reschedule">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                ` : `
                    <button class="action-btn" disabled style="opacity: 0.5;"><i class="fa-solid fa-lock"></i></button>
                `}
            </td>
        `;
        listEl.appendChild(row);
    });
}

function updateStatus(id, newStatus) {
    let appointments = JSON.parse(localStorage.getItem(APPOINTMENTS_KEY)) || [];
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
        appointments[index].status = newStatus;
        localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
        
        showToast(`Appointment ${id} has been ${newStatus.toLowerCase()}.`, 'success');
        
        const apt = appointments[index];
        // Trigger WhatsApp to Patient
        if (apt.phone) {
            const msg = `Hello ${apt.name},\nYour appointment at Mother Care Clinic on ${apt.date} at ${apt.time} has been ${newStatus}.`;
            const waLink = `https://wa.me/91${apt.phone}?text=${encodeURIComponent(msg)}`;
            setTimeout(() => {
                showToast(`Opening WhatsApp to notify patient...`, 'info');
                window.open(waLink, '_blank');
            }, 1000);
        } else {
            setTimeout(() => {
                showToast(`No phone number found for this patient.`, 'info');
            }, 1200);
        }

        loadAppointments();
    }
}

// Initial load
document.addEventListener('DOMContentLoaded', loadAppointments);

// Listen for storage changes from other tabs to update real-time
window.addEventListener('storage', (e) => {
    if (e.key === APPOINTMENTS_KEY) {
        showToast('New appointment booking received!', 'info');
        loadAppointments();
    }
});
