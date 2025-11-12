# TODO List for Authentication Implementation

## Backend Changes
- [x] Install jsonwebtoken dependency
- [x] Add JWT_SECRET to server.js
- [x] Implement /login POST route with username/password validation and JWT token generation
- [x] Add authenticateToken middleware to protect /upload route

## Frontend Changes
- [x] Add LOGIN tab button and form (username, password)
- [x] Add welcome section with user name and logout button
- [x] Implement atualizarUI() function to show/hide elements based on login state
- [x] Implement fazerLogin() function: send POST to /login, store token and user in localStorage, update UI
- [x] Implement fazerLogout() function: remove token/user from localStorage, update UI
- [x] Modify enviarArquivos() to check for token, include Authorization header, alert if not logged in
- [x] Update CSS for unique visual design (purple gradient background, glassmorphism container)

## Testing
- [ ] Start server: npm start
- [ ] Open frontend.html in browser
- [ ] Test Print 1: Attempt upload without login (should fail with 401)
- [ ] Test Print 2: Register/Login, check UI update and token in localStorage
- [ ] Test Print 3: Upload with login (should succeed with 200)
