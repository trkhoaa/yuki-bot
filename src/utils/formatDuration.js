function formatDuration(milliseconds) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  if (days) parts.push(days + " ngày");
  if (hours || days) parts.push(hours + " giờ");
  if (minutes || hours || days) parts.push(minutes + " phút");
  parts.push(seconds + " giây");

  return parts.join(" ");
}

module.exports = { formatDuration };
