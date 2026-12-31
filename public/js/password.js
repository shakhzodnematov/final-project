// Forgot password page (ID and new password) and Change password page
// (current and new password). The hidden field "action" tells the server which one it is.

startPage((session) => {
  onSubmit($('#password-form'), async (data) => {
    const { message } = await api('password', data);
    goTo(session.user ? `${session.user.role}/index.html` : 'login.html', message);
  });
});
