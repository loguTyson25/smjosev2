/* =========================================================
   MJ MECHANICAL — BOOKING.JS
   Handles the Quick Enquiry form (booking.html) and the
   shorter Contact form (contact.html). Both submit to the
   same Google Apps Script Web App, which appends a row to
   the "Enquiries" Google Sheet. Requires config.js (defines
   SHEET_API_URL and WHATSAPP_NUMBER) to be loaded first.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  var sheetReady = typeof SHEET_API_URL !== 'undefined' &&
    SHEET_API_URL.indexOf('PASTE_YOUR') === -1;

  function postToSheet (payload) {
    if (!sheetReady) {
      return Promise.resolve({ skipped: true });
    }
    // Apps Script web apps don't return CORS headers for the response body
    // when called cross-origin, so we fire the request and don't rely on
    // reading the response — the row is written regardless.
    return fetch(SHEET_API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).catch(function (err) {
      console.error('Could not reach Google Sheet:', err);
      return { error: err };
    });
  }

  /* ---------- Quick Enquiry form (booking.html) ---------- */
  var enquiryForm = document.getElementById('enquiryForm');
  var formSuccess = document.getElementById('formSuccess');

  function enquiryPayload () {
    return {
      name: document.getElementById('encName').value.trim(),
      phone: document.getElementById('encPhone').value.trim(),
      email: document.getElementById('encEmail').value.trim(),
      vehicle: document.getElementById('encVehicle').value.trim(),
      service: document.getElementById('encService').value,
      date: document.getElementById('encDate').value,
      message: document.getElementById('encMessage').value.trim()
    };
  }

  function whatsappTextFromPayload (p) {
    return 'Hi MJ Mechanical, I would like to book a service.\n' +
      'Name: ' + p.name + '\nPhone: ' + p.phone + '\nEmail: ' + p.email +
      '\nVehicle: ' + p.vehicle + '\nService: ' + p.service +
      '\nPreferred Date: ' + p.date + (p.message ? '\nMessage: ' + p.message : '');
  }

  function showSuccess (el, msg) {
    el.textContent = msg;
    setTimeout(function () { el.textContent = ''; }, 7000);
  }

  if (enquiryForm) {
    var submitBtn = enquiryForm.querySelector('button[type="submit"]');

    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!enquiryForm.checkValidity()) {
        e.stopPropagation();
        enquiryForm.classList.add('was-validated');
        return;
      }
      enquiryForm.classList.add('was-validated');

      var payload = enquiryPayload();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

      postToSheet(payload).then(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-regular fa-paper-plane"></i> Submit Enquiry';
        var msg = sheetReady
          ? 'Thanks! Your enquiry has been received and saved — we will contact you shortly.'
          : 'Thanks! Your enquiry has been received — we will contact you shortly. (Connect Google Sheets in config.js to also save enquiries automatically.)';
        showSuccess(formSuccess, msg);
        enquiryForm.reset();
        enquiryForm.classList.remove('was-validated');
      });
    });

    var waBtn = document.getElementById('waEnquiryBtn');
    if (waBtn) {
      waBtn.addEventListener('click', function () {
        if (!enquiryForm.checkValidity()) {
          enquiryForm.classList.add('was-validated');
          return;
        }
        var payload = enquiryPayload();
        postToSheet(payload); // also save to sheet
        var text = encodeURIComponent(whatsappTextFromPayload(payload));
        var number = (typeof WHATSAPP_NUMBER !== 'undefined') ? WHATSAPP_NUMBER : '';
        window.open('https://wa.me/' + number + '?text=' + text, '_blank');
      });
    }
  }

  /* ---------- Short Contact form (contact.html) ---------- */
  var contactForm = document.getElementById('contactForm');
  var contactSuccess = document.getElementById('contactFormSuccess');

  if (contactForm) {
    var cSubmitBtn = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        e.stopPropagation();
        contactForm.classList.add('was-validated');
        return;
      }
      contactForm.classList.add('was-validated');

      var payload = {
        name: document.getElementById('ctName').value.trim(),
        phone: document.getElementById('ctPhone').value.trim(),
        email: document.getElementById('ctEmail').value.trim(),
        vehicle: '',
        service: 'General Enquiry (Contact Page)',
        date: '',
        message: document.getElementById('ctMessage').value.trim()
      };

      cSubmitBtn.disabled = true;
      cSubmitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

      postToSheet(payload).then(function () {
        cSubmitBtn.disabled = false;
        cSubmitBtn.innerHTML = '<i class="fa-regular fa-paper-plane"></i> Send Message';
        var msg = sheetReady
          ? 'Thanks for reaching out — your message has been saved and we will reply soon.'
          : 'Thanks for reaching out — we will reply soon. (Connect Google Sheets in config.js to also save messages automatically.)';
        showSuccess(contactSuccess, msg);
        contactForm.reset();
        contactForm.classList.remove('was-validated');
      });
    });
  }

});
