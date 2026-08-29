const express = require('express');
const dotenv = require('dotenv');
const maintenanceRoutes = require('./routes/maintenance.routes');
const authRoutes = require('./routes/auth.routes');
const interactionRoutes = require('./routes/interaction.routes');

dotenv.config();

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/interactions', interactionRoutes);

module.exports = app;