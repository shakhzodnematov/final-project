// Notifications of a student or lecturer.

async function loadNotifications() {
  const { notifications } = await api('notifications');
  $('#empty').hidden = notifications.length > 0;
  $('#read-all').hidden = !notifications.some((message) => message.unread);

  fillList($('#notifications'), 'notification-row', notifications, (item, message) => {
    item.classList.toggle('unread', message.unread);
    $('.time', item).textContent = showDate(message.created_at, true);

    const link = $('a', item);
    link.href = ROOT + message.link;
    link.addEventListener('click', async (event) => {
      event.preventDefault();
      await api('notifications', { action: 'open', id: message.id });
      goTo(message.link);
    });
  });
}

startPage(async () => {
  await loadNotifications();
  $('#read-all').addEventListener('click', async () => {
    const { unread } = await api('notifications', { action: 'read_all' });
    showUnread(unread);
    await loadNotifications();
  });
});
