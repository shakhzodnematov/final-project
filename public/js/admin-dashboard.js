// Admin dashboard: totals, password requests and the admin password.

async function loadDashboard() {
  const { totals, requests } = await api('admin-dashboard');
  fill($('#areas'), totals);

  $('#requests').hidden = requests.length === 0;
  fillList($('#request-list'), 'request-row', requests, (row, request) => {
    $('.date', row).textContent = `Sent ${showDate(request.requested_at)}`;
    $('.approve', row).addEventListener('click', () => answer('approve', request));
    $('.reject', row).addEventListener('click', () => answer('reject', request));
  });
}

async function answer(action, request) {
  try {
    const { message } = await api('admin-dashboard', { action, request_id: request.request_id });
    await loadDashboard();
    showMessage(message);
  } catch (error) {
    showMessage(error.message, true);
  }
}

startPage(async () => {
  await loadDashboard();
  onSubmit($('#password-form'), async (data) => {
    const { message } = await api('admin-dashboard', data);
    clearForm($('#password-form'));
    showMessage(message);
  });
});
