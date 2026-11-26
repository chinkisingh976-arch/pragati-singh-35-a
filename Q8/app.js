const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const services = [
  { name: 'Web Development', price: 5000 },
  { name: 'App Development', price: 8000 },
  { name: 'UI/UX Design', price: 3000 }
];
const messages = [];

app.get('/', (req, res) => {
  res.render('index', { title: 'Home', greeting: null });
});

app.post('/greet', (req, res) => {
  const name = typeof req.body.name === 'string' && req.body.name.trim()
    ? req.body.name.trim()
    : 'Guest';

  res.render('index', {
    title: 'Home',
    greeting: `Hello, ${name}! Welcome to our website.`
  });
});

app.get('/about', (req, res) => {
  res.render('about', { title: 'About Us' });
});

app.get('/services', (req, res) => {
  res.render('services', { title: 'Services', services });
});

app.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us' });
});

app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' || !email.trim() ||
    typeof message !== 'string' || !message.trim()
  ) {
    return res.status(400).send('Name, email, and message are required.');
  }

  const senderName = name.trim();
  messages.push({
    name: senderName,
    email: email.trim(),
    message: message.trim()
  });

  res.render('success', { title: 'Thank You', name: senderName });
});

app.get('/messages', (req, res) => {
  res.render('messages', { title: 'Messages', messages });
});

app.use((req, res) => {
  res.status(404).send('<h2>404 - Page Not Found</h2><a href="/">Go Home</a>');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
