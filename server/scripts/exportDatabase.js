const fs = require('fs');
const path = require('path');
const sequelize = require('../src/config/database');

async function exportDatabase() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();

        const [tables] = await sequelize.query(
            "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
        );

        const jsonExport = {};
        let sqlDump = `-- CivicConnect Database SQL Dump\n-- Generated on: ${new Date().toISOString()}\n-- Source: database.sqlite\n\nPRAGMA foreign_keys=OFF;\nBEGIN TRANSACTION;\n\n`;

        for (const t of tables) {
            const tableName = t.name;
            const createSql = t.sql;

            // Fetch table rows
            const [rows] = await sequelize.query(`SELECT * FROM "${tableName}";`);
            jsonExport[tableName] = rows;

            // Add CREATE TABLE to SQL dump
            sqlDump += `-- --------------------------------------------------------\n`;
            sqlDump += `-- Table structure for table \`${tableName}\` (${rows.length} rows)\n`;
            sqlDump += `-- --------------------------------------------------------\n\n`;
            sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            sqlDump += `${createSql};\n\n`;

            if (rows.length > 0) {
                sqlDump += `-- Dumping data for table \`${tableName}\`\n`;
                for (const row of rows) {
                    const keys = Object.keys(row);
                    const values = keys.map(k => {
                        const val = row[k];
                        if (val === null || val === undefined) return 'NULL';
                        if (typeof val === 'number') return val;
                        // Escape single quotes for SQL
                        const strVal = String(val).replace(/'/g, "''");
                        return `'${strVal}'`;
                    });

                    sqlDump += `INSERT INTO \`${tableName}\` (\`${keys.join('`, `')}\`) VALUES (${values.join(', ')});\n`;
                }
                sqlDump += `\n`;
            }
        }

        sqlDump += `COMMIT;\n`;

        // Output file paths
        const jsonPath = path.resolve(__dirname, '../database/database_export.json');
        const sqlPath = path.resolve(__dirname, '../database/database_dump.sql');

        fs.writeFileSync(jsonPath, JSON.stringify(jsonExport, null, 2), 'utf8');
        fs.writeFileSync(sqlPath, sqlDump, 'utf8');

        console.log('Export successful!');
        console.log(`JSON Export: ${jsonPath}`);
        console.log(`SQL Dump:    ${sqlPath}`);
    } catch (error) {
        console.error('Error exporting database:', error);
    } finally {
        await sequelize.close();
    }
}

exportDatabase();
