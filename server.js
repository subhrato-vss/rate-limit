require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const enquiryRoutes = require('./routes/enquiryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Trust Proxy (Essential for rate limiting behind Nginx/Heroku/Render)
app.set('trust proxy', 1);

// 2. Configure EJS
app.set('view engine', 'ejs');

// 3. Middlewares
app.use(express.json()); // Body limit for security
// app.use(express.json({ limit: '10kb' })); // Body limit for security
// app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cors()); // Enable CORS
app.use(morgan('dev')); // HTTP Log logger
app.use(compression()); // Compress responses

// 4. API Endpoints
app.use('/', enquiryRoutes);

// 5. Global 404 handler
app.use((req, res, next) => {
    res.json({ success: false, message: "Route not found" });
    // res.status(404).json({ success: false, message: "Route not found" });
});

// 6. Centralized Error Handler
// app.use((err, req, res, next) => {
//     console.error(`ERROR 💥: ${err.stack}`);
//     res.status(err.statusCode || 500).json({
//         success: false,
//         message: err.message || "Internal Server Error"
//     });
// });

// 7. Start Server
app.listen(PORT, () => {
    console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
});
