const express = require('express');
const dotenv = require('dotenv');
const maintenanceRoutes = require('./routes/maintenance.routes');
const authRoutes = require('./routes/auth.routes');
const interactionRoutes = require('./routes/interaction.routes');
const uploadRoutes = require('./routes/upload.routes');
dotenv.config();

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/upload', uploadRoutes);

module.exports = app;