# BookBuddy

**Submitted by:** Advay Choudhury (adgoch11)

**Group Members:** Advay Choudhury (adgoch11)

**App Description:** A book discovery + personal reading-shelf app. Users search the Open Library API for books, save favorites with a status (Want to Read / Reading / Finished), star rating, and notes, then view, edit, and delete entries from their shelf.

**YouTube Video Link:** https://youtu.be/oTe57CB4tB4

**APIs:** [Open Library Search API](https://openlibrary.org/dev/docs/api/search) and [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers)

**Contact Email:** adgoch11@umd.edu

**Deployed App Link:** https://bookbuddy-gif1.onrender.com

**AI Use:** 1. Claude (via Cursor)

---

## Tech Stack

- **Backend:** Node.js, Express 5, `express.Router()`
- **Database:** MongoDB Atlas with Mongoose
- **Frontend:** Vanilla HTML / CSS / JS served from `public/`
- **API:** Open Library (search + covers, no API key required)
- **Hosting:** Render.com (web service) + MongoDB Atlas (free M0)

## Features

- Search books by title / author / keyword using the Open Library API.
- Save any result to your personal shelf with status, rating, and notes.
- View all saved books on `/shelf`, filter by status, edit inline, or delete.
- Persistent storage in MongoDB via Mongoose.

## Project Structure

```
.
├── app.js                # Express entry, mounts routers, serves public/
├── models/
│   └── Book.js           # Mongoose schema
├── routes/
│   ├── search.js         # GET  /api/search        (Open Library proxy)
│   └── shelf.js          # CRUD /api/shelf         (MongoDB)
├── public/
│   ├── index.html        # Search page (form + results + save modal)
│   ├── shelf.html        # Saved books page
│   ├── css/styles.css
│   └── js/{search,shelf}.js
├── package.json
├── .env.example
└── README.md
```

## API Routes

All routes use `express.Router()`.

| Method | Path                | Description                                         |
| ------ | ------------------- | --------------------------------------------------- |
| GET    | `/api/search?q=...` | Search Open Library, returns normalized book list   |
| GET    | `/api/shelf`        | List all saved books                                |
| POST   | `/api/shelf`        | Save a book (title, author, coverUrl, status, etc.) |
| GET    | `/api/shelf/:id`    | Fetch one saved book                                |
| PUT    | `/api/shelf/:id`    | Update status / rating / notes                      |
| DELETE | `/api/shelf/:id`    | Remove from shelf                                   |
| GET    | `/healthz`          | Health check                                        |

## Run Locally

1. Install Node.js 18+.
2. Clone the repo and install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file (copy `.env.example`) and set your MongoDB connection string:

   ```
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bookbuddy?retryWrites=true&w=majority
   PORT=3000
   ```

4. Start the app:

   ```bash
   npm start
   ```

5. Open <http://localhost:3000>.

## MongoDB Atlas Setup

1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com/) and create a free **M0** cluster.
2. **Database Access:** create a brand-new database user dedicated to this project (per the assignment spec). Note the username/password.
3. **Network Access:** add `0.0.0.0/0` (allow from anywhere) so Render can connect.
4. Click **Connect → Drivers**, copy the connection string, and put it in `MONGODB_URI`. Append the database name (e.g. `/bookbuddy`) before the `?`.

## Deploying to Render

1. Push this repo to GitHub.
2. On [Render](https://render.com/), click **New → Web Service** and connect the GitHub repo.
3. Settings:
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Environment variables:**
   - `MONGODB_URI` — your Atlas connection string
   - `PORT` is provided by Render automatically (the app reads `process.env.PORT`)
5. Deploy. Render will give you a public URL — paste it into the `Deployed App Link` field above.

## Notes

- Removing `node_modules/` before zipping for submission is handled by `.gitignore`.
- The Open Library API does not require an API key.
