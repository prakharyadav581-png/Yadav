# YouTube AI Studio — Native Android project

This is a standalone Android app project (Java + Android WebView) containing the app's HTML/CSS/JS locally. It can launch and use its offline templates and local draft storage without a browser or internet connection. Online AI generation is optional and connects to a separately hosted Node backend.

## Build an APK without installing Android Studio locally
1. Create a private GitHub repository and upload the contents of this project.
2. In GitHub, open **Actions**. Enable workflows if prompted.
3. Run **Build Android APK** (or push to the `main` branch).
4. Open the completed workflow run and download the `youtube-ai-studio-debug-apk` artifact.
5. Extract the artifact ZIP. Install `app-debug.apk` on your Android phone. If prompted, allow Chrome/Files to install unknown apps.

The debug APK is installable for testing. A production Play Store release should be built as a signed release APK/AAB using a private signing key that you control.

## Online AI setup
1. Deploy `backend-server.js` with `backend-package.json` renamed to `package.json` on a Node.js host that supports Node 18+ and HTTPS.
2. Configure `OPENAI_API_KEY` as a secret environment variable on the server. Never put the key in the Android app.
3. Set the app's **Online AI connection settings** to the backend's HTTPS base URL, without a trailing slash.
4. Use **Generate with AI**. Offline helper works without this configuration.

The backend must be reachable from the Android device. This backend has basic CORS allowlisting for the app's WebView origin. Add authentication and rate limiting before public production use.

## Offline behavior
The app's interface, offline template generators, and drafts are bundled locally. Drafts are stored on-device in WebView local storage. AI model generation requires internet plus the separately hosted backend.
