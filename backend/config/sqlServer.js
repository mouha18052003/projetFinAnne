import sql from 'mssql';

const config = {
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

const connectSQL = async () => {
    try {
        await sql.connect(config);
        console.log("✅ Connecté à SQL Server — DW_BANK");
    } catch (err) {
        console.error("❌ Erreur connexion SQL Server:", err.message);
    }
};

export { sql, connectSQL };