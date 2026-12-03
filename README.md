# Pustaka Cendikia

A library management website built with Laravel, Inertia.js, React, TypeScript, and MySQL. It provides separate member and administrator experiences for browsing books, reading private ebooks, borrowing physical books, managing library operations, and communicating through real-time chat.

## Features

- Role-based member and administrator accounts
- Book catalog, categories, favorites, ratings, and reviews
- Private PDF ebook reader with saved reading progress and daily reading statistics
- Physical-book requests, approvals, pickup and return tracking, renewals, and late fees
- Administrator dashboards, statistics, member management, and Excel exports
- Real-time administrator chat with database notifications
- Optional OpenAI-compatible library assistant
- Published announcements, configurable borrowing rules, and administrator activity logs
- User profiles, password changes, password reset by email, and due-date reminders

## Requirements

- PHP 8.3 or later and Composer
- Node.js and npm
- MySQL 8.0 or a compatible MySQL server

## Local setup

1. Install PHP and JavaScript dependencies:

   ```sh
   composer install
   npm ci
   ```

2. Create the environment file and application key:

   ```sh
   cp .env.example .env
   php artisan key:generate
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

3. Create a MySQL database (the example name is `pustaka_cendikia`) and set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `.env`.

   To use the repository's SQLite file for local development instead, configure `DB_CONNECTION=sqlite` and set `DB_DATABASE` to the absolute path of `database/database.sqlite`. In Windows PowerShell, you can temporarily set it for the current terminal with:

   ```powershell
   $env:DB_CONNECTION = 'sqlite'
   $env:DB_DATABASE = (Resolve-Path .\database\database.sqlite).Path
   ```

4. Run migrations and seed the initial administrator, sample catalog, and library rules:

   ```sh
   php artisan migrate --seed
   ```

   The initial administrator is `admin@gmail.com` with password `admin123`. Sign in and change this password immediately from **Profil**. Do not use the example credentials in a deployed environment.

5. Link public book-cover storage and build the frontend:

   ```sh
   php artisan storage:link
   npm run build
   ```

6. Start the Laravel development server:

   ```sh
   php artisan serve
   ```

   When using the temporary SQLite environment above, keep the same terminal open so Laravel can use that database setting.

   For frontend hot reload during development, use `npm run dev` in a separate terminal instead of relying on the production build.

## Realtime chat, queue, and scheduler

The local environment template uses Reverb for websocket chat and the database queue driver. Run each long-lived process in a separate terminal during development:

```sh
php artisan reverb:start
php artisan queue:work
php artisan schedule:work
```

Set the `REVERB_APP_ID`, `REVERB_APP_KEY`, and `REVERB_APP_SECRET` consistently for the Laravel server and browser. Replace the example secret, configure `REVERB_HOST`, `REVERB_PORT`, `REVERB_SCHEME`, and `REVERB_ALLOWED_ORIGINS` for the deployment hostname, and keep the Reverb server bound to an appropriate interface.

The scheduler runs the expired-pickup cancellation every minute and creates due-date reminders daily at 08:00. In production, configure one system cron entry to run `php artisan schedule:run` every minute. Keep queue workers running under a process manager and restart them after deployments.

## Email and password recovery

Password reset links are sent using Laravel's configured mail transport. The example environment uses the `log` mailer, which writes messages to the application log instead of delivering email. Configure a production SMTP or other supported mail transport in `.env` before relying on password recovery.

## Optional AI assistant

The AI chat feature is disabled until an API key is configured. Set `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` in `.env` to credentials and an endpoint for an OpenAI-compatible service. Keep the key server-side; do not add it to frontend variables or commit it. The application limits AI chat requests and scopes library tools to the signed-in member.

## Production deployment

1. Configure production database, mail, filesystem, Reverb, queue, and (if enabled) AI environment values. Use a unique `APP_KEY`, set `APP_ENV=production`, `APP_DEBUG=false`, and the HTTPS `APP_URL`.
2. Install dependencies and build assets:

   ```sh
   composer install --no-dev --optimize-autoloader
   npm ci
   npm run build
   ```

3. Apply migrations and prepare Laravel:

   ```sh
   php artisan migrate --force
   php artisan storage:link
   php artisan optimize
   ```

4. Keep `storage/app/private` available to the application and protected from public web access; ebook PDFs are served through authenticated routes. Back up uploaded ebook and cover files along with the database.
5. Run the queue worker and Reverb under a process supervisor, and configure the scheduler cron entry described above.
6. Create and protect an administrator account. The sample seeder creates `admin@gmail.com` with `admin123` only if that email does not already exist. Avoid seeding production with demo data unless that behavior is intended.

## Verification

Run the backend tests, TypeScript check, and production frontend build with:

```sh
php artisan test
npm run typecheck
npm run build
```
