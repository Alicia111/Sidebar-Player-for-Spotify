# Log in

1. Click **Log in to Spotify**.
2. Paste the Client ID from the previous step. It is saved to the `spotifySidebar.clientId` setting, so you only do this once.
3. Approve access in the browser tab that opens, then come back to VS Code.

Login uses OAuth with PKCE, so there is no client secret to keep. Your refresh token stays in VS Code's encrypted SecretStorage.

**Browser shows "INVALID_CLIENT: Invalid redirect URI"?** The Redirect URI in your Spotify app does not match. Use **Spotify: Copy Login Redirect URI** and paste it into your app's settings exactly.
