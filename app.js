const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const { engine } = require('express-handlebars');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const COOKIE_SECRET = process.env.COOKIE_SECRET ;
const SESSION_SECRET = process.env.SESSION_SECRET ;

//Predefined users
const users = {
    "admin": {
        username: "admin",
        password: "password123",
        fullName: "System Administrator",
        email: "admin@university.edu",
        bio: "Managing the campus network infrastructure."
    },
    "student_dev": {
        username: "student_dev",
        password: "dev_password",
        fullName: "Jane Developer",
        email: "jane.d@student.edu",
        bio: "Full-stack enthusiast and coffee drinker."
    }
};

//Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser(COOKIE_SECRET));
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        httpOnly: true
    }
}));
app.use(express.static(path.join(__dirname, 'public')));

//View engine
app.engine('handlebars', engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    helpers: {
        firstLetter: (str) => {
            if (!str) return '?';
            return str.charAt(0).toUpperCase();
        }
    }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

//Auth Middleware
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    } else {
        res.redirect('/login');
    }
}

//Themes Helper
function getTheme(req) {
    return req.signedCookies.theme || 'light';
}

//Routes
app.get('/login', (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect('/profile');
    }
    res.render('login', { 
        theme: getTheme(req),
        error: req.session.loginError || null,
        layout: 'main'
    });

    //clear flash error after rendering
    delete req.session.loginError;
});

//Get /login
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users[username];

    if (user && user.password === password) {
        req.session.user = {
            username: user.username,
            fullName: user.fullName,
            email: user.email,
            bio: user.bio
        };
        return res.redirect('/profile');
    }

    req.session.loginError = 'Invalid username or password';
    return res.redirect('/login');
});

// GET /logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) console.error('Session destroy error:', err);
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});
 
// GET /profile  
app.get('/profile', isAuthenticated, (req, res) => {
    res.render('profile', {
        theme: getTheme(req),
        user: req.session.user,
        layout: 'main'
    });
});
 
// GET /toggle-theme
app.get('/toggle-theme', (req, res) => {
    const current = req.signedCookies.theme || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
 
    res.cookie('theme', next, {
        httpOnly: true,
        signed: true,
        maxAge: 1000 * 60 * 60 * 24 * 365  // 1 year
    });
 
    // Go back to wherever the user came from
    const referer = req.headers.referer || '/';
    res.redirect(referer);
});
 
// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
 
module.exports = app;
