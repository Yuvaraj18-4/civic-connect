const { PORT } = require('./config/env');
const sequelize = require('./config/database');
const app = require('./app');

if (require.main === module) {
    sequelize
        .sync()
        .then(() => {
            console.log('Database synced');
            app.listen(PORT, () => {
                console.log(`Server running on http://localhost:${PORT}`);
            });
        })
        .catch((err) => {
            console.error('Failed to sync database:', err);
        });
}

module.exports = { app, sequelize };

