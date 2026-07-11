# Environment Variables Configuration

This project requires the following environment variables to run. You can configure them in a `.env` file in the root directory.

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port number the application server runs on | `3000` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` |
| `DB_TYPE` | Type of database to connect to (`sqlite` or `postgres`) | `sqlite` |
| `DB_DATABASE` | Name of the database (or filename if using SQLite) | `database.sqlite` |
| `DB_HOST` | Hostname of the PostgreSQL database | `localhost` |
| `DB_PORT` | Port of the PostgreSQL database | `5432` |
| `DB_USERNAME` | Username of the PostgreSQL database | `postgres` |
| `DB_PASSWORD` | Password of the PostgreSQL database | `postgres` |
| `DB_SSL` | Enable SSL for PostgreSQL connection (`true` or `false`) | `false` |
| `JWT_ACCESS_SECRET` | Secret key used to sign JWT Access tokens | *64-character random hex string* |
| `JWT_ACCESS_EXPIRATION` | Expiration time of access tokens | `15m` |
| `JWT_REFRESH_SECRET` | Secret key used to sign JWT Refresh tokens | *64-character random hex string* |
| `JWT_REFRESH_EXPIRATION` | Expiration time of refresh tokens | `7d` |
