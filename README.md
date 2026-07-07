# TaskHub | Full-Stack Real-Time Kanban & Team Management Panel 🚀

TaskHub, modern yazılım geliştirme süreçlerinde kullanılan **Linear, Jira ve Trello** gibi endüstri standardı platformlardan ilham alınarak geliştirilmiş, tam teşekküllü ve yüksek kullanıcı deneyimli (UX) bir **Full-Stack Kanban Yönetim Paneli** projesidir. 

Proje, istemci tarafında saf, pürüzsüz ve optimize edilmiş mikro etkileşimler barındırırken; arka planda ilişkisel bir veritabanı mimarisi (MySQL) ve asenkron güvenli bir API (Node.js/Express) ile haberleşmektedir.

---

## ✨ Öne Çıkan Premium Özellikler

* **Güvenli Kimlik Doğrulama (Auth System):** Kullanıcı şifreleri `bcryptjs` kütüphanesi kullanılarak salt+hash işleminden geçirilir ve veritabanına asla yalın halde kaydedilmez. SQL Injection saldırılarına karşı tamamen korumalıdır.
* **Oturum ve Sayfa Koruması:** `localStorage` tabanlı oturum kontrolü sayesinde, sisteme giriş yapmamış kullanıcıların panel sayfasına erişmesi engellenir.
* **Gelişmiş Sürükle-Bırak Motoru (Drag & Drop UX):** Görevler sütunlar arasında pürüzsüzce sürüklenebilir. Sürükleme esnasında hedef sütunun sınırları parlayarak kullanıcıya görsel geri bildirim sağlar.
* **Optimistic & Synchronized UI updates:** Sürükleme, düzenleme ve silme işlemleri arka planda asenkron olarak (`async/await`) veritabanına işlenirken, ön yüzde takılma ve gecikme hissi yaratmayan kilit mekanizmaları içerir.
* **Dinamik Öncelik Etiketleri (Priority Badges):** Görevler eklenirken *Düşük, Orta, Yüksek* öncelik derecelerine göre mat neon kurumsal renklerle etiketlenir.
* **Inline Edit & Delete Interface:** Kartların üzerine gelindiğinde (hover) beliren şık butonlar sayesinde yerinde düzenleme modalı açılır veya görevler tek tıkla kalıcı olarak silinebilir.
* **Empty State Tasarımı:** Sütunlarda görev kalmadığında çirkin boşluklar yerine minimalist "Henüz görev yok" alanları belirir.
* **Kurumsal Profil Avatarı:** Kullanıcının isminin baş harfini otomatik olarak çekerek yuvarlak, şık bir SaaS profil ikonu oluşturur.

---

## 🛠️ Kullanılan Teknolojiler

### Frontend (Ön Yüz)
* **HTML5 & CSS3:** CSS Değişkenleri (Variables), `backdrop-filter` (Aero cam efekti), Flexbox ve Grid mimarisi.
* **Vanilla JavaScript:** Saf JS ile asenkron `fetch` API yönetimi, DOM manipülasyonu ve HTML5 Drag and Drop API.

### Backend (Arka Yüz)
* **Node.js & Express.js:** RESTful API mimarisi, dinamik SQL sorgu oluşturucu endpoint'ler.
* **Bcrypt.js:** Endüstri standardı şifreleme ve güvenlik katmanı.

### Veritabanı
* **MySQL:** İlişkisel veritabanı yönetimi, `users` ve `tasks` tabloları arasında Foreign Key (Dış Anahtar) ilişkisi.

---

## 📐 Veritabanı Şeması (Database Schema)

### 1. `users` Tablosu
| Sütun Adı | Veri Tipi | Özellikler |
| :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `name` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL |
| `password` | VARCHAR(255) | NOT NULL (Hash'lenmiş) |

### 2. `tasks` Tablosu
| Sütun Adı | Veri Tipi | Özellikler |
| :--- | :--- | :--- |
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `user_id` | INT | FOREIGN KEY (users.id), ON DELETE CASCADE |
| `title` | VARCHAR(255) | NOT NULL |
| `description` | TEXT | DEFAULT NULL |
| `status` | ENUM | ('todo', 'in_progress', 'done') DEFAULT 'todo' |
| `priority` | VARCHAR(20) | ('low', 'medium', 'high') DEFAULT 'medium' |

---
