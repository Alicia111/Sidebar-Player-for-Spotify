# Create your Spotify app

Spotify only lets an extension like this control playback through an app that you register yourself. It is free.

1. Open the **Spotify Developer Dashboard** and sign in with your Spotify account.
2. Click **Create app**. Any name and description will do.
3. Under **Redirect URIs**, paste `http://127.0.0.1:8888/callback`. Spotify does not accept `localhost`, so keep the IP form. If you changed `spotifySidebar.redirectPort`, use **Copy Redirect URI** to get the right one.
4. Tick **Web API** and save.
5. Open the app's **Settings** and copy the **Client ID**.

You need **Spotify Premium** to control playback through Spotify's Web API.

Sharing your Client ID with a friend? Add their Spotify account under **User Management**, because apps in Development Mode only work for listed users.
