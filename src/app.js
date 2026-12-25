const express = require('express');
const dotenv = require('dotenv');
const maintenanceRoutes = require('./routes/maintenance.routes');
const authRoutes = require('./routes/auth.routes');
const interactionRoutes = require('./routes/interaction.routes');
const uploadRoutes = require('./routes/upload.routes');
const newsFeedRoutes = require('./routes/newsFeed.routes');
const errorHandler = require('./middlewares/error.middleware');
dotenv.config();

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/newsfeed', newsFeedRoutes);
app.use(errorHandler);
module.exports = app;