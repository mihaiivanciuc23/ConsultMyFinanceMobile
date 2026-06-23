# 🚀 Ghid de Configurare și Lansare Perfectă - GoalFlow

Pentru ca aplicația să funcționeze perfect după lansare, trebuie să trecem prin următoarele etape de configurare. Acest ghid acoperă baza de date, serviciile de știri și setările pentru App Store/Play Store.

---

## 1. 🗄️ Baza de Date (Supabase)

Supabase este "motorul" aplicației tale. Fără o configurare corectă, utilizatorii nu se vor putea loga sau salva date.

### Obținere API Keys
- [ ] Creează un proiect pe [Supabase.com](https://supabase.com/).
- [ ] Mergi la **Settings -> API**.
- [ ] Copiază `Project URL` și `anon key`.
- [ ] Adaugă-le în fișierul `.env` (vom crea acest fișier în etapa următoare).

### Configurare Tabele (SQL)
Aplicația are nevoie de următoarele tabele pentru a salva progresul utilizatorilor:
- [ ] **profiles**: `id (uuid)`, `email (text)`, `nume (text)`.
- [ ] **user_data**: `user_id (uuid)`, `xp (int)`, `level (int)`, `virtual_savings (float)`, `streak (int)`.
- [ ] **notifications**: Pentru a salva alertele trimise.

### Securitate (Row Level Security - RLS)
> [!IMPORTANT]
> Fără RLS activat, orice utilizator poate citi datele altuia.
- [ ] Activează RLS pe toate tabelele.
- [ ] Creează o politică: `Users can only see their own data` (folosind `auth.uid()`).

---

## 2. 🔥 Firebase (Notificări și Auth)

Firebase este folosit pentru notificările push și, opțional, pentru autentificare socială.

- [ ] Creează un proiect în [Firebase Console](https://console.firebase.google.com/).
- [ ] Adaugă o aplicație Android și una iOS.
- [ ] Descarcă `google-services.json` (Android) și `GoogleService-Info.plist` (iOS).
- [ ] **Cloud Messaging**: Activează FCM și obține cheia pentru notificări push.

---

## 3. 📰 Știri și Date de Piață (News Service)

Serviciul de știri actualizează automat feed-ul financiar.

- [ ] **Surse RSS**: Verifică dacă sursele din `NewsService.ts` sunt active (ZF, Economica, etc.).
- [ ] **Proxy**: În prezent folosim `allorigins`. Pentru o aplicație cu mulți utilizatori, recomandăm un proxy propriu sau un API de știri (ex: NewsAPI) pentru stabilitate 100%.
- [ ] **Personalizare**: Algoritmul de personalizare folosește profilul utilizatorului (vârstă, venit). Asigură-te că datele profilului sunt salvate corect în Supabase.

---

## 4. 📱 Configurare Expo și Lansare (EAS)

Aici pregătim "ambalajul" aplicației pentru App Store și Play Store.

### app.json
- [ ] **bundleIdentifier**: Alege un nume unic (ex: `com.numetau.goalflow`).
- [ ] **version**: Setează `1.0.0`.
- [ ] **icons & splash**: Asigură-te că imaginile din `/assets` sunt la rezoluția corectă și nu au margini transparente nedorite.

### EAS (Expo Application Services)
- [ ] Instalează EAS CLI: `npm install -g eas-cli`.
- [ ] Autentifică-te: `eas login`.
- [ ] Configurează proiectul: `eas build:configure`.
- [ ] **Build**: Rulează `eas build --platform android` pentru a genera fișierul `.aab` (pentru Play Store).

---

## 5. ✅ Testare Finală (Pre-Launch)

Înainte de a apăsa butonul de "Publish":
- [ ] **Mod Producție**: Testează aplicația cu `npx expo start --no-dev`.
- [ ] **Stergerea Datelor de Test**: Curăță baza de date de utilizatorii "test123".
- [ ] **Legal**: Verifică pagina de `Terms and Conditions` și `Privacy Policy` (obligatorii pentru Apple/Google).

---

> [!TIP]
> **Sfat pentru Producție**: Folosește `Sentry` pentru a vedea erorile pe care le primesc utilizatorii în timp real.
