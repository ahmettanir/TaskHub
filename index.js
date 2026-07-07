const bcrypt = require('bcryptjs');
const express = require('express');
const app = express();
app.use(express.json());
// Az önce oluşturduğumuz db.js dosyasını içeri çağırıyoruz (Veritabanı bağlantımız)
const db = require('./db'); 
app.use(express.static('public'));

const PORT = 3000;

// Tarayıcıdan ana sayfaya (localhost:3000) girildiğinde çalışacak kısım
app.get('/', async (req, res) => {
    try {
        // Veritabanına basit bir test sorgusu gönderiyoruz (Şu an tablolar boş ama bağlantıyı test etmek için ideal)
        const [rows] = await db.query('SELECT * FROM users');
        
        // Eğer bağlantı başarılıysa ekrana hem mesajı hem de veritabanından gelen boş diziyi ([]) basacağız
        res.json({
            mesaj: "TaskHub Sunucusu ve Veritabanı Bağlantısı Başarılı!",
            veritabanindaki_kullanicilar: rows
        });
    } catch (error) {
        // Eğer veritabanı bağlantısında bir hata olursa terminale ve ekrana hatayı basacak
        console.error("Veritabanı hatası:", error);
        res.status(500).send("Veritabanına bağlanırken bir hata oluştu!");
    }
});

// Kullanıcı Kayıt Olma Rotası (POST isteği alacak)
app.post('/api/register', async (req, res) => {
    try {
        // 1. Dışarıdan gelen verileri (body içinden) ayrıştırıyoruz
        const { name, email, password } = req.body;

        // Basit bir kontrol: Bilgilerden biri eksikse işlemi durdur ve hata dön
        if (!name || !email || !password) {
            return res.status(400).json({ hata: "Lütfen tüm alanları doldurun!" });
        }

        // 2. Bu e-posta adresi daha önce veritabanında kullanılmış mı kontrol ediyoruz
        const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ hata: "Bu e-posta adresi zaten kayıtlı!" });
        }

        // 3. Şifreyi güvenli hale getiriyoruz (Salt: 10 derece karmaşıklıkta hash'leme)
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Veritabanına yeni kullanıcıyı güvenli şifresiyle ekliyoruz
        const [result] = await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        // 5. Her şey başarılıysa kullanıcıya olumlu geri dönüş yapıyoruz
        res.status(201).json({
            mesaj: "Kullanıcı başarıyla kaydoldu!",
            kullanici_id: result.insertId
        });

    } catch (error) {
        console.error("Kayıt hatası:", error);
        res.status(500).json({ hata: "Sunucu hatası, kayıt yapılamadı!" });
    }
});

// Kullanıcı Giriş Yapma Rotası (POST isteği alacak)
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Gelen veriler eksik mi kontrol et
        if (!email || !password) {
            return res.status(400).json({ hata: "Lütfen e-posta ve şifrenizi girin!" });
        }

        // 2. Bu e-postaya ait kullanıcı veritabanında var mı?
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(400).json({ hata: "E-posta veya şifre hatalı!" });
        }

        // Veritabanından gelen kullanıcıyı bir değişkene alıyoruz
        const user = users[0];

        // 3. Gönderilen şifre ile veritabanındaki hash'li şifreyi karşılaştırıyoruz
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ hata: "E-posta veya şifre hatalı!" });
        }

        // 4. Şifre doğruysa kullanıcıya yeşil ışık yakıyoruz
        res.json({
            mesaj: "Giriş başarıyla yapıldı!",
            kullanici: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Giriş hatası:", error);
        res.status(500).json({ hata: "Sunucu hatası, giriş yapılamadı!" });
    }
});

// ==========================================================
// GÖREV OLUŞTURMA ROTASI (40. ADIM: PRIORITY DESTEKLİ POST)
// ==========================================================
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, description, user_id, priority } = req.body;
        const taskPriority = priority || 'medium'; // Seçilmediyse varsayılan 'medium'

        // Mühendislik Kontrolü: Başlık ve görevin kime ait olduğu (user_id) boş olamaz
        if (!title || !user_id) {
            return res.status(400).json({ hata: "Görev başlığı ve kullanıcı bilgisi zorunlu!" });
        }

        // Güvenli SQL Sorgusu (priority alanı eklenerek SQL Injection korumalı yapıldı)
        const [result] = await db.query(
            'INSERT INTO tasks (title, description, user_id, status, priority) VALUES (?, ?, ?, "todo", ?)',
            [title, description, user_id, taskPriority]
        );

        res.status(201).json({
            mesaj: "Görev başarıyla oluşturuldu!",
            task_id: result.insertId
        });

    } catch (error) {
        console.error("Görev ekleme hatası:", error);
        res.status(500).json({ hata: "Sunucu hatası, görev eklenemedi!" });
    }
});

// Görevleri Listeleme Rotası (GET isteği alacak)
app.get('/api/tasks', async (req, res) => {
    try {
        // Hangi kullanıcının görevlerini çekeceğimizi URL parametresinden (?user_id=1 gibi) alıyoruz
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(400).json({ hata: "Kullanıcı bilgisi (user_id) bulunamadı!" });
        }

        // Veritabanından sadece bu kullanıcıya ait görevleri getiriyoruz
        const [tasks] = await db.query('SELECT * FROM tasks WHERE user_id = ?', [user_id]);

        // Görev listesini JSON olarak dönüyoruz
        res.json(tasks);

    } catch (error) {
        console.error("Görevleri getirme hatası:", error);
        res.status(500).json({ hata: "Sunucu hatası, görevler alınamadı!" });
    }
});

// ==========================================================
// GÖREV GÜNCELLEME VE DÜZENLEME ROTASI (40. ADIM: DİNAMİK ASYNC PUT)
// ==========================================================
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params; 
        const { status, title, description, priority } = req.body;

        // Hem sürükle-bırak durumunu hem de modal düzenlemelerini tek endpoint'te çözen dinamik SQL motoru
        let sql = "UPDATE tasks SET ";
        let params = [];

        if (status) { 
            const gecerliDurumlar = ['todo', 'in_progress', 'done'];
            if (gecerliDurumlar.includes(status)) {
                sql += "status = ?, "; 
                params.push(status); 
            }
        }
        if (title) { sql += "title = ?, "; params.push(title); }
        if (description !== undefined) { sql += "description = ?, "; params.push(description); }
        if (priority) { sql += "priority = ?, "; params.push(priority); }

        // Eğer hiçbir veri gönderilmediyse işlemi durdur
        if (params.length === 0) {
            return res.status(400).json({ hata: "Güncellenecek veri gönderilmedi!" });
        }

        // Sondaki fazla virgül ve boşluğu temizleyip WHERE koşulunu bağlıyoruz
        sql = sql.slice(0, -2) + " WHERE id = ?";
        params.push(id);

        const [result] = await db.query(sql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ hata: "Güncellenecek görev bulunamadı!" });
        }

        res.json({ mesaj: "Görev başarıyla güncellendi!" });

    } catch (error) {
        console.error("Görev güncelleme hatası:", error);
        res.status(500).json({ hata: "Sunucu hatası, görev güncellenemedi!" });
    }
});

// ==========================================================
// GÖREV SİLME MOTORU (MODERN ASYNC/AWAIT SÜRÜMÜ)
// ==========================================================
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const taskId = req.params.id;

        // Kilitlenmeleri önlemek için ana projeyle uyumlu async/await yapısına geçirildi
        const [result] = await db.query("DELETE FROM tasks WHERE id = ?", [taskId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ hata: "Silinecek görev bulunamadı!" });
        }

        return res.status(200).json({ mesaj: "Görev başarıyla silindi." });
    } catch (error) {
        console.error("SQL Silme Hatası:", error);
        return res.status(500).json({ hata: "Sunucu hatası, silme işlemi başarısız." });
    }
});

app.listen(PORT, () => {
    console.log(`Sunucu şu adreste hazır: http://localhost:${PORT}`);
});