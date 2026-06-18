/* =========================================================
   MJ MECHANICAL — ADMIN.JS
   Handles the admin login form (admin-login.html) and the
   protected dashboard (admin-dashboard.html): fetching
   enquiry data from the Google Sheet, rendering Chart.js
   charts, and a recent-enquiries table.

   SECURITY NOTE: This login is a CLIENT-SIDE demo gate only
   (credentials live in config.js and the check runs in the
   browser). It stops casual visitors from seeing the
   dashboard link, but it is NOT secure authentication —
   anyone who reads config.js can see the password. For a
   real production site, replace this with proper server-side
   authentication (e.g. Firebase Auth, a backend login API, or
   Google Sheet access restricted via OAuth).
   ========================================================= */

var AUTH_KEY = 'mjAdminAuthenticated';

document.addEventListener('DOMContentLoaded', function () {

  /* ===================== LOGIN PAGE ===================== */
  var loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    var loginError = document.getElementById('loginError');

    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var user = document.getElementById('adminUser').value.trim();
      var pass = document.getElementById('adminPass').value;

      var validUser = (typeof ADMIN_USERNAME !== 'undefined') ? ADMIN_USERNAME : 'admin';
      var validPass = (typeof ADMIN_PASSWORD !== 'undefined') ? ADMIN_PASSWORD : 'admin';

      if (user === validUser && pass === validPass) {
        sessionStorage.setItem(AUTH_KEY, 'true');
        window.location.href = 'admin-dashboard.html';
      } else {
        loginError.textContent = 'Incorrect username or password. Please try again.';
        loginForm.classList.add('shake');
        setTimeout(function () { loginForm.classList.remove('shake'); }, 500);
      }
    });
  }

  /* ===================== DASHBOARD PAGE ===================== */
  var dashboardRoot = document.getElementById('adminDashboard');
  if (!dashboardRoot) return;

  // Guard: redirect to login if not authenticated
  if (sessionStorage.getItem(AUTH_KEY) !== 'true') {
    window.location.href = 'admin-login.html';
    return;
  }

  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      sessionStorage.removeItem(AUTH_KEY);
      window.location.href = 'admin-login.html';
    });
  }

  var sheetReady = typeof SHEET_API_URL !== 'undefined' &&
    SHEET_API_URL.indexOf('PASTE_YOUR') === -1;

  var banner = document.getElementById('dashboardBanner');
  var refreshBtn = document.getElementById('refreshBtn');

  function sampleData () {
    var services = ['Logbook Service', 'Brake Repairs', 'Battery Replacement', 'Roadworthy Inspection', 'Engine Diagnostics', 'Major Service'];
    var names = ['James White', 'Sarah Mitchell', 'David Connor', 'Priya Nair', 'Tom Baxter', 'Emma Clarke', 'Liam Foster', 'Ava Thompson'];
    var records = [];
    var now = new Date();
    for (var i = 0; i < 18; i++) {
      var d = new Date(now);
      d.setDate(now.getDate() - Math.floor(Math.random() * 14));
      records.push({
        'Timestamp': d.toISOString(),
        'Name': names[i % names.length],
        'Phone': '04' + (10000000 + Math.floor(Math.random() * 89999999)),
        'Email': names[i % names.length].split(' ')[0].toLowerCase() + '@example.com',
        'Vehicle': ['Toyota Corolla', 'Mazda 3', 'Ford Ranger', 'Hyundai i30', 'Subaru Outback'][i % 5],
        'Service': services[i % services.length],
        'Preferred Date': '',
        'Message': ''
      });
    }
    return records;
  }

  function fetchRecords () {
    if (!sheetReady) {
      banner.classList.remove('d-none');
      banner.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Showing sample demo data. Paste your Google Apps Script Web App URL into <code>SHEET_API_URL</code> in <code>config.js</code> to see live enquiries here.';
      return Promise.resolve(sampleData());
    }
    return fetch(SHEET_API_URL)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.result === 'success') {
          banner.classList.add('d-none');
          return data.records || [];
        }
        throw new Error('Unexpected response');
      })
      .catch(function (err) {
        console.error('Could not load sheet data:', err);
        banner.classList.remove('d-none');
        banner.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Could not load live data from Google Sheets (showing sample data instead). Check that the Web App is deployed with "Anyone" access.';
        return sampleData();
      });
  }

  var charts = {};

  function renderDashboard (records) {
    // ---- Stat cards ----
    var total = records.length;
    var todayStr = new Date().toDateString();
    var todayCount = records.filter(function (r) {
      return r['Timestamp'] && new Date(r['Timestamp']).toDateString() === todayStr;
    }).length;

    var serviceCounts = {};
    records.forEach(function (r) {
      var s = r['Service'] || 'Other';
      serviceCounts[s] = (serviceCounts[s] || 0) + 1;
    });
    var topService = Object.keys(serviceCounts).sort(function (a, b) {
      return serviceCounts[b] - serviceCounts[a];
    })[0] || '—';

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statToday').textContent = todayCount;
    document.getElementById('statTopService').textContent = topService;
    document.getElementById('statUnique').textContent = new Set(records.map(function (r) { return r['Email']; })).size;

    // ---- Bar chart: enquiries by service ----
    var serviceLabels = Object.keys(serviceCounts);
    var serviceValues = serviceLabels.map(function (s) { return serviceCounts[s]; });

    var barCtx = document.getElementById('serviceChart');
    if (charts.bar) charts.bar.destroy();
    charts.bar = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: serviceLabels,
        datasets: [{
          label: 'Enquiries',
          data: serviceValues,
          backgroundColor: '#d9a321',
          borderRadius: 8,
          maxBarThickness: 46
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7785', autoSkip: false, maxRotation: 30, minRotation: 0 }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: '#6b7785', precision: 0 }, grid: { color: '#eef0f3' } }
        }
      }
    });

    // ---- Line chart: enquiries over last 14 days ----
    var days = [];
    var dayCounts = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      var dStr = d.toDateString();
      days.push(label);
      dayCounts.push(records.filter(function (r) {
        return r['Timestamp'] && new Date(r['Timestamp']).toDateString() === dStr;
      }).length);
    }

    var lineCtx = document.getElementById('trendChart');
    if (charts.line) charts.line.destroy();
    charts.line = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Enquiries',
          data: dayCounts,
          borderColor: '#081627',
          backgroundColor: 'rgba(217,163,33,0.18)',
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#d9a321',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7785' }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: '#6b7785', precision: 0 }, grid: { color: '#eef0f3' } }
        }
      }
    });

    // ---- Table: most recent enquiries first ----
    var tbody = document.getElementById('enquiryTableBody');
    tbody.innerHTML = '';
    records.slice().reverse().slice(0, 25).forEach(function (r) {
      var tr = document.createElement('tr');
      var dt = r['Timestamp'] ? new Date(r['Timestamp']).toLocaleString() : '—';
      tr.innerHTML =
        '<td>' + dt + '</td>' +
        '<td>' + (r['Name'] || '—') + '</td>' +
        '<td>' + (r['Phone'] || '—') + '</td>' +
        '<td>' + (r['Email'] || '—') + '</td>' +
        '<td>' + (r['Vehicle'] || '—') + '</td>' +
        '<td><span class="badge-service">' + (r['Service'] || '—') + '</span></td>' +
        '<td>' + (r['Preferred Date'] || '—') + '</td>';
      tbody.appendChild(tr);
    });

    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No enquiries yet.</td></tr>';
    }
  }

  function loadAndRender () {
    refreshBtn.classList.add('spinning');
    fetchRecords().then(function (records) {
      renderDashboard(records);
      refreshBtn.classList.remove('spinning');
    });
  }

  refreshBtn.addEventListener('click', loadAndRender);
  loadAndRender();

});
