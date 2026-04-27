const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use('/api/attack', (req, res) => {
    console.log('Attack detected: ', req.body);
    res.send('OK')
});

// Block all other routes - "Implicit Deny"
app.get('*path', (req, res) => {
  res.status(404).send('Page not found');
});

app.listen(PORT, ()=> console.log(`Server initialized and listening.`));