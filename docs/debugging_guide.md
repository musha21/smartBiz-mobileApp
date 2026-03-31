# Debugging Guide - Authentication & 403 Forbidden

If you are experiencing a `403 Forbidden` or `401 Unauthorized` error in your React Native app, follow these steps to identify and fix the issue.

## 1. Check Frontend Logs (React Native)
I have added detailed logging to the Axios client. Open your terminal where the React Native packager is running and look for these logs:

- `[API Request] GET /products - Token Attached`: The token was found and sent.
- `[API Request] GET /products - NO TOKEN FOUND`: The request was sent without an Authorization header. This is the most common cause of 403/401 errors.

## 2. Verify Token Presence
If you see `NO TOKEN FOUND`, check your login logic:
- Is `AsyncStorage.setItem('jwt_token', token)` being called with a valid string?
- Is the `setAuthToken(token)` helper being called immediately after login? (I have added this to `AuthContext.js`).

## 3. Validate Token Format
Some backends expect the token in a specific format. Currently, the app sends:
`Authorization: Bearer <your_token>`

If your backend expects a different prefix (like `Token` or no prefix at all), you need to update `src/api/client.js`.

## 4. Check Backend Middleware (Node.js/Express)
If the token is being sent but you still get a 403:
- **Secret Mismatch**: Ensure `process.env.JWT_SECRET` on the server exactly matches the one used to sign the token.
- **Expiration**: Check if the token has expired.
- **Permissions**: Verify that the authenticated user has the necessary "roles" to access the `/products` or `/inventory` routes.

## 5. Network & Base URL
- **Android Emulator**: Use `10.0.2.2` instead of `localhost`.
- **Physical Device**: Use your computer's local IP (e.g., `192.168.x.x`).
- Ensure the port (`8080`) is correct and the server is listening on `0.0.0.0` (all interfaces).

---

### Best Practices to Avoid 403s
1. **Synchronous Updates**: Always update the Axios default headers manually immediately after a successful login/logout.
2. **Persistence Layer**: Always wrap `AsyncStorage` calls in `try/catch` and verify the data exists before use.
3. **Graceful Failures**: Implement a logic to clear local storage and redirect to the Login screen if a 403/401 is received (Auth Interceptor).
