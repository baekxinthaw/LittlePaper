/** Integration helpers. Secrets must remain server-side in environment variables. */
export async function sendTelegramOrder(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { configured: false };
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: true })
  });
  if (!response.ok) throw new Error('Telegram message could not be sent');
  return { configured: true };
}

export async function appendOrderToGoogleSheet(values: (string | number)[]) {
  // Intentionally reports unconfigured until Google service-account credentials and spreadsheet ID are added.
  // Add googleapis package and use spreadsheets.values.append in production deployment.
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY || !process.env.GOOGLE_SPREADSHEET_ID) return { configured: false };
  return { configured: false, reason: 'Google Sheets API client setup is still required in deployment.' };
}

export async function getLoyverseStatus() {
  const token = process.env.LOYVERSE_ACCESS_TOKEN;
  if (!token) return { configured: false };
  const response = await fetch(`${process.env.LOYVERSE_BASE_URL || 'https://api.loyverse.com/v1.0'}/items`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store'
  });
  return { configured: response.ok, status: response.status };
}
