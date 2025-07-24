# Moje Badania 🏥

## Aplikacja zdrowotna do zarządzania wynikami badań medycznych

Nowoczesna aplikacja webowa umożliwiająca użytkownikom przechowywanie, analizę i wizualizację wyników badań medycznych z funkcjonalnością OCR do automatycznego odczytu dokumentów.

## 📋 Funkcjonalności MVP

- ✅ **Rejestracja i logowanie** użytkowników
- ✅ **Dodawanie badań** ręcznie (nazwa, wartość, jednostka, data)
- ✅ **Upload plików** z wynikami badań
- ✅ **OCR** - automatyczny odczyt tekstu z uploadowanych dokumentów
- ✅ **Wizualizacja danych** - wykresy zmian parametrów w czasie
- ✅ **Historia badań** z sortowaniem i filtrowaniem
- ✅ **Przypomnienia zdrowotne** bazujące na wieku i płci
- ✅ **Dashboard** z przeglądem najważniejszych informacji

## 🗓️ Plan rozwoju MVP (6 tygodni)

### Tydzień 1 – Setup fullstack i baza danych

**Cel**: Podstawowa infrastruktura aplikacji

**✅ Zrealizowane zadania:**

- [ ] Inicjalizacja monorepo (frontend + backend)
- [ ] Setup React z Tailwind CSS
- [ ] Setup Fastify backend z routingiem
- [ ] Konfiguracja PostgreSQL + Drizzle ORM
- [ ] Komunikacja front ↔ backend
- [ ] Middleware: CORS, logger, error handler

**⛔ Pomijamy**: UI/UX, autoryzacja, OCR

---

### 🗓️ Tydzień 2 – Użytkownik i autoryzacja

**Cel**: System użytkowników i bezpieczeństwo

**✅ Zrealizowane zadania:**

- [ ] Endpointy: `/auth/register`, `/auth/login`, `/me`
- [ ] Hashowanie haseł (bcrypt)
- [ ] Generowanie i weryfikacja JWT
- [ ] Middleware `verifyToken`
- [ ] Frontend: formularze logowania i rejestracji
- [ ] Zarządzanie sesją JWT

**⛔ Pomijamy**: Potwierdzanie email, reset hasła

---

### 🗓️ Tydzień 3 – Dodawanie i przechowywanie badań

**Cel**: Podstawowe zarządzanie danymi medycznymi

**✅ Zrealizowane zadania:**

- [ ] Formularz dodawania badania (nazwa, wartość, jednostka, data)
- [ ] Endpoint `POST /tests` z walidacją
- [ ] Endpoint `GET /tests` – lista badań użytkownika
- [ ] UI: dashboard z tabelą badań
- [ ] Przypisanie badań do użytkownika

**⛔ Pomijamy**: Filtrowanie zaawansowane, tagowanie, typy badań

---

### 🗓️ Tydzień 4 – Upload plików i OCR

**Cel**: Automatyzacja wprowadzania danych

**✅ Zrealizowane zadania:**

- [ ] Upload plików (`POST /files`)
- [ ] Przechowywanie plików (lokalne/AWS S3)
- [ ] Integracja z Tesseract.js (OCR frontend)
- [ ] Auto-wypełnianie formularza z OCR
- [ ] Lista uploadowanych plików

**⛔ Pomijamy**: OCR server-side, klasyfikacja treści

---

### 🗓️ Tydzień 5 – Wizualizacja i przypomnienia

**Cel**: Analiza danych i wartość dodana

**✅ Zrealizowane zadania:**

- [ ] Wykresy zmian parametrów (Recharts)
- [ ] Historia badań (sortowanie chronologiczne)
- [ ] System przypomnień zdrowotnych
- [ ] Endpoint `GET /reminders`
- [ ] Sekcja "Czas na badanie" w dashboardzie

**⛔ Pomijamy**: Integracja z kalendarzem, push notifications

---

### 🗓️ Tydzień 6 – Refaktoring i stabilizacja

**Cel**: Przygotowanie do produkcji

**✅ Zrealizowane zadania:**

- [ ] Obsługa błędów (upload, OCR, auth)
- [ ] Stany ładowania i loadery
- [ ] Refaktoring kodu frontend + backend
- [ ] Zgodność z RODO (checkbox)
- [ ] Testy funkcjonalne MVP

**⛔ Pomijamy**: Eksport danych, pełne RODO, Terms & Conditions

---

## 🎯 Roadmap poza MVP

### 🚀 Wersja 1.0 (Post-MVP)

**� Rozszerzona autoryzacja:**

- [ ] Potwierdzanie konta email
- [ ] Reset hasła
- [ ] Dwuskładnikowa autoryzacja (2FA)

**📊 Zaawansowana analiza:**

- [ ] AI do interpretacji wyników
- [ ] Normy referencyjne wg wieku/płci
- [ ] Trendy i anomalie w danych
- [ ] Porównanie z populacją

**🔔 Powiadomienia:**

- [ ] Email notifications
- [ ] Push notifications
- [ ] Integracja z kalendarzem

**📄 Eksport i współdzielenie:**

- [ ] Eksport PDF, CSV
- [ ] Udostępnianie lekarzowi
- [ ] Raporty dla placówek medycznych

**🛡️ Zgodność z regulacjami:**

- [ ] Pełna zgodność z RODO
- [ ] Możliwość usunięcia konta
- [ ] Logi audytowe
- [ ] Terms & Conditions
