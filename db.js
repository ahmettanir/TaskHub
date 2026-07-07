const mysql = require('mysql2');

// Veritabanı bağlantı havuzunu (Pool) oluşturuyoruz. 
// Havuz kullanmak, her istekte sıfırdan bağlantı açıp kapatmak yerine hazır bağlantıları arkada tutarak performansı uçurur.
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',      // XAMPP varsayılan kullanıcı adı
    password: '',      // XAMPP varsayılan şifresi boştur
    database: 'taskhub_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Kodlarımızı asenkron (async/await) yapıyla rahatça kullanabilmek için promise tabanlı sürümünü dışa aktarıyoruz
const promisePool = pool.promise();

console.log('Veritabanı bağlantı havuzu hazırlandı.');

module.exports = promisePool;