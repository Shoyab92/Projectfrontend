const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const con = require('./DB_Conn.js'); // Your database connection module

const app = express();
const publicpath = path.join(__dirname, 'public');

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(publicpath)); // Serve static files (CSS, JS, images, etc.)

// Routes
app.get('/Home', (req, res) => {
    res.sendFile(path.join(publicpath, 'home.html'));
});

app.get('/Login', (req, res) => {
    res.sendFile(path.join(publicpath, 'Login.html'));
});

app.get('/Registration', (req, res) => {
    res.sendFile(path.join(publicpath, 'Registration.html'));
});

app.post('/RegistrationValidation', (req, res) => {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.psw;
    const cpass = req.body.cpass;
    const address = req.body.address;
   // const gender = req.body.gender;
    // const hobbies = Array.isArray(req.body.hobbies) ? req.body.hobbies.join(',') : req.body.hobbies;

    // Check if password and confirm password match
    if (password !== cpass) {
        return res.status(400).send('Passwords do not match');
    }

    // Hash the password
    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            console.error('Hashing error:', err);
            return res.status(500).send('Encryption error');
        }

        // Insert data into the database
        const sql = "INSERT INTO user (name, email, password, address) VALUES (?, ?, ?, ?)";
        const values = [name, email, hashedPassword, address];

        con.query(sql, values, (err, result) => {
            if (err) {
                console.error("Error executing query:", err);
                return res.status(500).send('Database error');
            }
            console.log("Data inserted successfully:", result);
            res.redirect('/Home'); // Redirect to the home page after successful registration
        });
    });
});

app.post('/LoginValidation', (req, res) => {
    const uname = req.body.username;
    const pass = req.body.password;

    const sql = 'SELECT * FROM user WHERE email = ?';
    con.query(sql, [uname], function (err, result) {
        if (err) {
            console.error('Login error:', err);
            return res.status(500).send('Database error');
        }

        if (result.length === 0) {
            return res.status(401).send('Invalid email or password');
        }

        const storedHash = result[0].password;
        bcrypt.compare(pass, storedHash, function (err, isMatch) {
            if (err) {
                console.error('Compare error:', err);
                return res.status(500).send('Encryption error');
            }

            if (isMatch) {
                res.redirect('/mobiles'); // Redirect to mobiles page after successful login
            } else {
                res.status(401).send('Invalid email or password');
            }
        });
    });
});

// Demo mobile products (in-memory array)
const mobiles = [
    {
        id: 1,
        name: 'Samsung Galaxy S24',
        desc: '6.1-inch, 8GB RAM, 128GB Storage, 50MP Camera',
        price: 69999,
        image: 's24.jpg' // Samsung official
    },
    {
        id: 2,
        name: 'iPhone 15',
        desc: '6.1-inch, 6GB RAM, 128GB Storage, 48MP Camera',
        price: 79999,
        image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg'
    },
    {
        id: 3,
        name: 'OnePlus 12R',
        desc: '6.7-inch, 8GB RAM, 256GB Storage, 50MP Camera',
        price: 39999,
        image: 'https://fdn2.gsmarena.com/vv/pics/oneplus/oneplus-12r-1.jpg'
    },
    {
        id: 4,
        name: 'Realme Narzo 70 Pro',
        desc: '6.67-inch, 8GB RAM, 128GB Storage, 50MP Camera',
        price: 18999,
        image: 'https://fdn2.gsmarena.com/vv/pics/realme/realme-narzo-70-pro-1.jpg'
    },
    {
        id: 5,
        name: 'Redmi Note 13 Pro',
        desc: '6.67-inch, 8GB RAM, 256GB Storage, 200MP Camera',
        price: 25999,
        image: 'note13.webp' // Xiaomi official
    },
    {
        id: 6,
        name: 'Google Pixel 8',
        desc: '6.2-inch, 8GB RAM, 128GB Storage, 50MP Camera',
        price: 75999,
        image: 'https://fdn2.gsmarena.com/vv/pics/google/google-pixel-8-1.jpg'
    }
];

// Serve mobiles page
app.get('/mobiles', (req, res) => {
    res.sendFile(path.join(publicpath, 'mobiles.html'));
});

// API to get mobiles data
app.get('/api/mobiles', (req, res) => {
    res.json(mobiles);
});

// Simulate buying a mobile (no authentication/session yet)
app.post('/buy/:id', (req, res) => {
    const mobile = mobiles.find(m => m.id === parseInt(req.params.id));
    if (!mobile) {
        return res.status(404).json({ message: 'Mobile not found.' });
    }
    // In a real app, check if user is logged in and process order
    res.json({ message: `Thank you for buying ${mobile.name}! (Demo)` });
});

// Place order route
app.post('/place-order', express.json(), (req, res) => {
    const { cart, payMethod } = req.body;
    if (!Array.isArray(cart) || !cart.length) {
        return res.json({ success: false, message: 'Cart is empty!' });
    }
    // In a real app, process payment and save order to DB
    let methodMsg = '';
    if (payMethod === 'Card') methodMsg = 'Paid by Card.';
    else if (payMethod === 'COD') methodMsg = 'Order placed with Cash on Delivery.';
    else if (payMethod === 'PayPal') methodMsg = 'Paid via PayPal.';
    else methodMsg = 'Payment method not recognized.';
    res.json({ success: true, message: 'Order placed successfully! ' + methodMsg });
});

// Fallback route for unmatched paths
app.get('*', (req, res) => {
    res.sendFile(path.join(publicpath, 'home.html'));
});

// Start the server
app.listen(6600, () => {
    console.log('Server is running on port 6600');
    console.log('http://localhost:6600');
    // console.log('Home:           http://localhost:6600/Home');
    // console.log('Login:          http://localhost:6600/Login');
    // console.log('Register:       http://localhost:6600/Registration');
    // console.log('Mobiles Store:  http://localhost:6600/mobiles');
});
