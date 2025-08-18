import mineflayer from 'mineflayer';

// '5.83.168.253:10600'
const [host, port] = (process.env.MC_SERVER || "localhost:25565").split(":");

export const bot = mineflayer.createBot({
  host,
  port,
  username: 'Bot', // username to join as if auth is `offline`, else a unique identifier for this account. Switch if you want to change accounts
  auth: 'offline' // for offline mode servers, you can set this to 'offline'
  // password: '12345678'      // set if you want to use password-based auth (may be unreliable). If specified, the `username` must be an email
})
