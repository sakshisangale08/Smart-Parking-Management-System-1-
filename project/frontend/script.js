document.addEventListener('DOMContentLoaded', () => {
    'use strict';
    
    const API_URL = 'http://localhost:3001/api';

    const elements = {
        pages: { login: document.getElementById('login-page'), register: document.getElementById('register-page'), dashboard: document.getElementById('dashboard-page') },
        links: { showRegister: document.getElementById('show-register-link'), showLogin: document.getElementById('show-login-link') },
        buttons: { login: document.getElementById('login-btn'), register: document.getElementById('register-btn'), logout: document.getElementById('logout-btn'), proceedToPayment: document.getElementById('proceed-to-payment-btn'), confirmPayment: document.getElementById('confirm-payment-btn') },
       inputs: { 
    loginEmail: document.getElementById('login-email'),
    loginPassword: document.getElementById('login-password'),
    registerName: document.getElementById('register-name'),
    registerEmail: document.getElementById('register-email'),
    registerVehicle: document.getElementById('register-vehicle'),
    registerPassword: document.getElementById('register-password')
},dashboard: {
            bookingView: document.getElementById('booking-view'),
            profileView: document.getElementById('profile-view'),
            myBookingsView: document.getElementById('my-bookings-view'),
            nav: {
                bookSlot: document.getElementById('book-slot-link'),
                profile: document.getElementById('profile-link'),
                myBookings: document.getElementById('my-bookings-link')
            },
            slotContainer: document.getElementById('slot-container'),
            bookingSection: document.getElementById('booking-section'),
            selectedSlotText: document.getElementById('selected-slot-text'),
            totalChargeText: document.getElementById('total-charge-text'),
            userNameDisplay: document.getElementById('user-name-display'),
            pricingOptions: document.querySelectorAll('input[name="charge-type"]'),
            bookingsListContainer: document.getElementById('bookings-list-container'),
            paymentStatus: document.getElementById('payment-status')
        },
        profile: { name: document.getElementById('profile-name'), email: document.getElementById('profile-email'), vehicle: document.getElementById('profile-vehicle') },
        modals: { payment: document.getElementById('payment-modal'), receipt: document.getElementById('receipt-modal') }
    };

    let state = { currentUser: null, selectedSlotElement: null, rates: { daily: 100, monthly: 2500 } };
    
    function switchPage(pageName) { Object.values(elements.pages).forEach(page => page.classList.remove('active')); elements.pages[pageName].classList.add('active'); }
    
    function switchDashboardView(viewName) {
        Object.values(elements.dashboard.nav).forEach(link => link.classList.remove('active-link'));
        [elements.dashboard.bookingView, elements.dashboard.profileView, elements.dashboard.myBookingsView].forEach(view => view.classList.add('hidden'));

        if (viewName === 'booking') {
            elements.dashboard.bookingView.classList.remove('hidden');
            elements.dashboard.nav.bookSlot.classList.add('active-link');
        } else if (viewName === 'profile') {
            elements.dashboard.profileView.classList.remove('hidden');
            elements.dashboard.nav.profile.classList.add('active-link');
        } else if (viewName === 'myBookings') {
            elements.dashboard.myBookingsView.classList.remove('hidden');
            elements.dashboard.nav.myBookings.classList.add('active-link');
            fetchAndRenderMyBookings();
        }
    }

    async function getAndRenderSlots() { try { const response = await fetch(`${API_URL}/slots`); const slots = await response.json(); elements.dashboard.slotContainer.innerHTML = ''; slots.forEach(slotData => { const slotEl = document.createElement('div'); slotEl.className = 'slot'; slotEl.dataset.slotId = slotData.id; slotEl.textContent = slotData.id; if (slotData.isOccupied) slotEl.classList.add('occupied'); elements.dashboard.slotContainer.appendChild(slotEl); }); } catch (error) { console.error('Failed to fetch slots:', error); alert('Could not connect to the server to get parking slots.'); } }
    
    function updateUserDashboard() { if (!state.currentUser) return; elements.dashboard.userNameDisplay.textContent = state.currentUser.name; elements.profile.name.textContent = state.currentUser.name; elements.profile.email.textContent = state.currentUser.email; elements.profile.vehicle.textContent = state.currentUser.vehicle; }
    
    function updatePrice() { if (state.selectedSlotElement) { const chargeType = document.querySelector('input[name="charge-type"]:checked').value; const price = state.rates[chargeType]; elements.dashboard.totalChargeText.textContent = `₹${price}`; } }
    
    function generateQRCode() {
        const qrContainer = document.getElementById('qrcode-container');
        qrContainer.innerHTML = '';
        const chargeType = document.querySelector('input[name="charge-type"]:checked').value;
        const amount = state.rates[chargeType];
        const upiId = '9322334349@ybl';      // <-- CORRECTED: Removed "your-upi-"
        const upiName = 'Rushikesh Bhabad';   // <-- This is correct
        const upiString = `upi://pay?pa=${upiId}&pn=${upiName}&am=${amount}&tid=SPARK${Date.now()}&cu=INR`;
        new QRCode(qrContainer, { text: upiString, width: 200, height: 200 });
    }

    function generateReceipt() { const chargeType = document.querySelector('input[name="charge-type"]:checked').value; const amount = state.rates[chargeType]; document.getElementById('receipt-slot').textContent = state.selectedSlotElement.dataset.slotId; document.getElementById('receipt-vehicle').textContent = state.currentUser.vehicle; document.getElementById('receipt-duration').textContent = chargeType === 'daily' ? '1 Day' : '1 Month'; document.getElementById('receipt-amount').textContent = `₹${amount}`; document.getElementById('receipt-tid').textContent = `T${Date.now()}`; document.getElementById('receipt-date').textContent = new Date().toLocaleString(); }
    
    async function fetchAndRenderMyBookings() {
        if (!state.currentUser) return;
        try {
            const response = await fetch(`${API_URL}/bookings/${state.currentUser.email}`);
            const bookings = await response.json();
            const container = elements.dashboard.bookingsListContainer;
            container.innerHTML = '';

            if (bookings.length === 0) {
                container.innerHTML = '<p class="no-bookings">You have no bookings yet.</p>';
            } else {
                bookings.sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));
                const ul = document.createElement('ul');
                ul.className = 'bookings-list';
                bookings.forEach((booking, index) => {
                    const li = document.createElement('li');
                    li.className = 'booking-item';
                    const bookingDate = new Date(booking.bookingDate).toLocaleString();
                    const isLatest = index === 0;
                    li.innerHTML = `<p>You booked Slot <strong>${booking.id}</strong>${isLatest ? '<span class="latest">(Latest)</span>' : ''}</p><span class="date">On: ${bookingDate}</span>`;
                    ul.appendChild(li);
                });
                container.appendChild(ul);
            }
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            elements.dashboard.bookingsListContainer.innerHTML = '<p class="no-bookings">Could not load bookings.</p>';
        }
    }

    elements.links.showRegister.addEventListener('click', (e) => { e.preventDefault(); switchPage('register'); });
    elements.links.showLogin.addEventListener('click', (e) => { e.preventDefault(); switchPage('login'); });
    elements.dashboard.nav.bookSlot.addEventListener('click', () => switchDashboardView('booking'));
    elements.dashboard.nav.profile.addEventListener('click', () => switchDashboardView('profile'));
    elements.dashboard.nav.myBookings.addEventListener('click', () => switchDashboardView('myBookings'));

   elements.buttons.register.addEventListener('click', async () => {
    const name = elements.inputs.registerName.value.trim();
    const email = elements.inputs.registerEmail.value.trim();
    const vehicle = elements.inputs.registerVehicle.value.trim();
    const password = elements.inputs.registerPassword.value.trim();

    if (!name || !email || !vehicle || !password) {
        alert('Please fill all fields.');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, vehicle, password })
        });

        const data = await response.json();
        alert(data.message);

        if (response.ok) {
            switchPage('login');
        }
    } catch (error) {
        console.error('Registration failed:', error);
        alert('Could not connect to server.');
    }
});

   elements.buttons.login.addEventListener('click', async () => {
    const email = elements.inputs.loginEmail.value.trim();
    const password = elements.inputs.loginPassword.value.trim();

    if (!email || !password) {
        return alert('Please enter email and password.');
    }

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            state.currentUser = data.user;
            updateUserDashboard();
            await getAndRenderSlots();
            switchDashboardView('booking');
            switchPage('dashboard');
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Login failed:', error);
        alert('Could not connect to server.');
    }
});
    
    elements.buttons.logout.addEventListener('click', (e) => { e.preventDefault(); switchPage('login'); });
    elements.dashboard.slotContainer.addEventListener('click', (e) => { const clickedEl = e.target; if (clickedEl.classList.contains('slot') && !clickedEl.classList.contains('occupied')) { if (state.selectedSlotElement) { state.selectedSlotElement.classList.remove('selected'); } clickedEl.classList.add('selected'); state.selectedSlotElement = clickedEl; elements.dashboard.bookingSection.classList.remove('hidden'); updatePrice(); } });
    elements.dashboard.pricingOptions.forEach(radio => radio.addEventListener('change', updatePrice));
    elements.buttons.proceedToPayment.addEventListener('click', () => { if (state.selectedSlotElement) { generateQRCode(); elements.modals.payment.classList.remove('hidden'); } else { alert("Please select a parking slot first."); } });
    
    elements.buttons.confirmPayment.addEventListener('click', async () => {
        const paymentStatusEl = elements.dashboard.paymentStatus;
        const confirmBtn = elements.buttons.confirmPayment;
        if (!state.selectedSlotElement || !state.currentUser) { alert('Error: No slot selected or user not logged in.'); return; }
        paymentStatusEl.textContent = 'Verifying payment...';
        paymentStatusEl.className = 'success';
        paymentStatusEl.classList.remove('hidden');
        confirmBtn.disabled = true;
        try { const statusResponse = await fetch(`${API_URL}/payment/status`, { method: 'POST' }); const statusData = await statusResponse.json(); if (!statusResponse.ok) { throw new Error(statusData.message); }
            paymentStatusEl.textContent = 'Payment successful! Booking slot...';
            const slotId = state.selectedSlotElement.dataset.slotId;
            const email = state.currentUser.email;
            const bookResponse = await fetch(`${API_URL}/book`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slotId, email }) });
            const bookData = await bookResponse.json(); if (!bookResponse.ok) { throw new Error(bookData.message); }
            elements.modals.payment.classList.add('hidden'); generateReceipt(); elements.modals.receipt.classList.remove('hidden'); await getAndRenderSlots();
        } catch (error) { paymentStatusEl.textContent = error.message || 'An unknown error occurred.'; paymentStatusEl.className = 'error';
        } finally { setTimeout(() => { confirmBtn.disabled = false; paymentStatusEl.classList.add('hidden'); }, 3000); }
    });

    elements.modals.payment.querySelector('.close-btn').addEventListener('click', () => elements.modals.payment.classList.add('hidden'));
    elements.modals.receipt.querySelector('.close-btn-receipt').addEventListener('click', () => elements.modals.receipt.classList.add('hidden'));

    switchPage('login');
});