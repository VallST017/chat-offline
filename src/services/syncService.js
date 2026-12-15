/**
 * Simulasi pengiriman pesan ke server jarak jauh.
 * Memberikan jeda singkat agar transisi status Pending -> Sent terlihat jelas saat presentasi.
 */
export async function syncMessageToServer(message, delayMs = 550) {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return {
    ok: true,
    messageId: message.id,
    syncedAt: new Date().toISOString(),
  };
}
