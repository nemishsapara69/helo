# Helo Postman collection

1. Start the stack and demo seed using the root README. Import both JSON files into Postman using **Import**. Select the Helo Local environment.
2. Set `baseUrl` to the gateway origin, normally `http://localhost:8080` or your configured WEB_PORT. Run **Auth / Login** using the demo credentials. Its test saves `accessToken`; Postman's cookie jar stores the refresh cookie. Run **Admin / Login** with your configured admin passcode to save `adminToken`.
3. Select a request and press **Send**. Provide `storyId`, `reportId`, `userId`, `sessionId`, `resetToken` and admin passcode where applicable. Signup requires a unique email. Password reset requires a real unexpired reset token. Admin claim succeeds only when unclaimed and changes configuration.
4. Login, signup, and admin login capture tokens. Tests on successful safe reads check status. AI requests need a configured Gemini API key. Guest and admin/user authorization are independent.
5. Delete account, block, create story/report, unsubscribe, consent, admin claim, ban, and resolve change data. Run them deliberately against a disposable demo database. Restore from a verified backup when needed.

The collection covers HTTP routes. Socket.IO is a stateful protocol requiring separate Socket.IO clients and two active users; see `e2e/chat.spec.ts`. WebRTC audio/video needs browser clients and potentially TURN. Swagger UI loads its own external assets. Node's `/health` and `/healthz` exist directly on the Node service but the current gateway only forwards `/health/*`; their collection entries use `nodeBaseUrl` and require direct access.
