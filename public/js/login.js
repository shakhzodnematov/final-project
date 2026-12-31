// Login page.

startPage((session) => {
  if (session.user) goTo(`${session.user.role}/index.html`);
  $('#support-link').href = `mailto:${session.support_email}`;

  onSubmit($('#login-form'), async (data) => {
    const { role } = await api('login', data);
    goTo(`${role}/index.html`);
  });
});
