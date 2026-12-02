
const mysql = require("mysql2/promise");

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "ck"
    });

    console.log('Connected successfully!');

    const [rows] = await conn.query(
        'SELECT * FROM listings'
    );

    console.log(rows);

    await conn.end();
}

main();
