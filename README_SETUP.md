# Paws & Play - Database Setup Guide

## Prerequisites

- XAMPP, WAMP, or MAMP (for local development)
- MySQL/MariaDB
- PHP 7.4 or higher
- Web server (Apache/Nginx)

## Setup Instructions

### 1. Database Setup

1. Start your MySQL server (via XAMPP/WAMP control panel)
2. Open phpMyAdmin or MySQL command line
3. Run the SQL script from `database.sql` to create the database and tables
4. The script will create:
   - `paws_play` database
   - `users` table for authentication
   - `user_sessions` table for session management
   - `password_reset_tokens` table
   - `email_verification_tokens` table
   - `shopping_cart` table
   - `user_preferences` table

### 2. Configuration

1. Update database credentials in `config/database.php`:
   ```php
   private $host = 'localhost';
   private $db_name = 'paws_play';
   private $username = 'root';  // Your MySQL username
   private $password = '';      // Your MySQL password
   ```

### 3. File Structure

Make sure your project structure looks like this:

```
paws-play/
├── api/
│   ├── login.php
│   ├── register.php
│   ├── logout.php
│   └── check_session.php
├── classes/
│   └── User.php
├── config/
│   └── database.php
├── index.html
├── register.html
├── auth.js
├── script.js
├── styles.css
└── database.sql
```

### 4. Testing the Authentication

#### Registration Test:

1. Open `register.html` in your browser
2. Fill out the registration form
3. Submit - you should be automatically logged in and redirected to index.html

#### Login Test:

1. Open `index.html`
2. Click the "Login" button
3. Use the credentials you registered with
4. You should see your name in the login button after successful login

#### Default Admin Account:

- Email: `admin@pawsplay.com`
- Password: `admin123`

### 5. Features Included

#### Authentication System:

- ✅ User registration with validation
- ✅ Secure login with password hashing
- ✅ Session management with tokens
- ✅ Automatic logout after 30 days
- ✅ User menu dropdown when logged in
- ✅ Password confirmation validation
- ✅ Email and username uniqueness checks

#### Security Features:

- ✅ Password hashing with PHP's `password_hash()`
- ✅ SQL injection protection with prepared statements
- ✅ Input sanitization
- ✅ Session token validation
- ✅ CSRF protection ready
- ✅ Secure cookie settings

#### User Experience:

- ✅ Responsive design
- ✅ Loading states for forms
- ✅ Error and success notifications
- ✅ Auto-login after registration
- ✅ User menu with profile/orders/cart/logout options

### 6. API Endpoints

#### POST `/api/login.php`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST `/api/register.php`

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "confirm_password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "1234567890"
}
```

#### POST `/api/logout.php`

No body required - uses session cookie

#### GET `/api/check_session.php`

No parameters - returns current user if logged in

### 7. Troubleshooting

#### Common Issues:

1. **Database connection error**: Check MySQL is running and credentials are correct
2. **404 on API calls**: Ensure your web server is serving PHP files
3. **CORS errors**: Make sure you're accessing via `http://localhost` not `file://`
4. **Session not persisting**: Check that cookies are enabled in your browser

#### Development Tips:

- Use browser developer tools to check network requests
- Check PHP error logs for server-side issues
- Ensure all files have proper read permissions
- Test with different browsers to ensure compatibility

### 8. Next Steps

- Add email verification functionality
- Implement password reset feature
- Add user profile management
- Integrate with shopping cart
- Add order history
- Implement admin panel

## Security Notes

- Change default admin password in production
- Use HTTPS in production
- Set secure cookie flags in production
- Implement rate limiting for login attempts
- Add CAPTCHA for registration if needed
- Regular security updates and patches

## Currency Configuration

The website now uses Indian Rupee (₹) as the default currency:

- All prices are displayed in INR format
- JavaScript includes currency formatting functions (`formatCurrency()`)
- Database stores prices in INR with currency field
- Shopping cart calculates GST (18%) for Indian market
- Free shipping available for orders above ₹1000
- Conversion rate used: 1 USD ≈ ₹80 (approximate)

### Currency Features:

- ✅ Proper INR symbol (₹) display
- ✅ Indian number formatting (e.g., ₹1,999)
- ✅ GST calculation (18%)
- ✅ Free shipping threshold in INR
- ✅ Database currency field support
- ✅ Responsive price display
