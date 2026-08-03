export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications.');
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  
  return false;
}

export function scheduleLocalReminder(hour: number = 20) {
  // This is a simplistic local reminder that checks the time periodically
  // since true offline push requires FCM and a backend server.
  
  setInterval(() => {
    const now = new Date();
    
    // Check if it's currently the target hour (e.g. 8 PM) and we haven't already reminded them
    if (now.getHours() === hour && now.getMinutes() === 0) {
      const lastReminded = localStorage.getItem('lastReminderDate');
      const todayStr = now.toISOString().split('T')[0];
      
      if (lastReminded !== todayStr && Notification.permission === 'granted') {
        new Notification('Tracker Reminder', {
          body: 'Don\'t forget to log your habits before midnight!',
          icon: '/pwa-192x192.png'
        });
        localStorage.setItem('lastReminderDate', todayStr);
      }
    }
  }, 60000); // Check every minute
}
