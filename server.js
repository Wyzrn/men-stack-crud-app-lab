const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Blog = require('./models/Blog');
require('dotenv').config();

const app = express();

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 20000,
  socketTimeoutMS: 45000
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err.message, err.stack));

// Root route 
app.get('/', (req, res) => {
  res.redirect('/blogs');
});

// Index route
app.get('/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.render('index', { title: 'Blog List', blogs });
  } catch (err) {
    console.error('Error fetching blogs:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// New blog form
app.get('/blogs/new', (req, res) => {
  res.render('new', { title: 'New Blog Post' });
});

// Create blog
app.post('/blogs', async (req, res) => {
  try {
    const { title, content, author } = req.body;
    const blog = new Blog({ title, content, author });
    await blog.save();
    res.redirect('/blogs');
  } catch (err) {
    console.error('Error creating blog:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// Show blog
app.get('/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).send('Blog not found');
    res.render('show', { title: blog.title, blog });
  } catch (err) {
    console.error('Error fetching blog:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// Edit blog form
app.get('/blogs/:id/edit', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).send('Blog not found');
    res.render('edit', { title: 'Edit Blog Post', blog });
  } catch (err) {
    console.error('Error fetching blog for edit:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// Update blog
app.post('/blogs/:id', async (req, res) => {
  try {
    const { title, content, author } = req.body;
    await Blog.findByIdAndUpdate(req.params.id, { title, content, author });
    res.redirect(`/blogs/${req.params.id}`);
  } catch (err) {
    console.error('Error updating blog:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// Delete blog
app.post('/blogs/:id/delete', async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.redirect('/blogs');
  } catch (err) {
    console.error('Error deleting blog:', err.message, err.stack);
    res.status(500).send('Server Error');
  }
});

// Test route
app.get('/test', (req, res) => {
  res.render('landing', { title: 'Blog Test Page', message: 'Welcome to the Blog Application!' });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});