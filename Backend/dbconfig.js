
const sql = require('mssql');

const dbConfig = {
user: '',
password: '',
  server: '', 
  database: 'TrainingProject_mihir',
  options: {
    //trustedConnection: true,
    encrypt: false, 
    trustServerCertificate: false
  },
};

const connectToDB = async () => {
  try {
    await sql.connect(dbConfig);
    //console.log('Connected to MSSQL Database');
  } catch (err) {
    console.error('Database Connection Failed: ', err.message);
  }
};


const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL Database');
    return pool;
  })
  .catch(err => {
    console.error('Database Connection Failed: ', err.message);
    throw err;
  });

module.exports = { sql, connectToDB, poolPromise };
