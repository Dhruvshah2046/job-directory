# HireNGO job directory

A responsive job directory built with plain HTML, CSS and JavaScript, Express and MongoDB. Roboto and Material Symbols are loaded from Google Fonts, with a system font fallback.

## Setup

Install Node.js 20+ and have a MongoDB instance available locally or through a hosted service.

1. Run `npm install` in this folder.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string.
3. Run `npm run seed` to insert fictional sample jobs. Re-running the seed leaves existing matching listings unchanged.
4. Run `npm run dev` and open http://localhost:3000.

Use `npm start` to run without file watching. Set `PORT` in `.env` to change the port.

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/jobs` | List jobs. Optional query parameters are `cause`, `city`, `jobType`, `page` and `limit` (maximum 50). |
| `GET /api/jobs/filters` | Return available causes, cities and job types. |
| `GET /api/jobs/:id` | Return one job or a 404 response. |

The list response contains `jobs`, `page`, `limit`, `total` and `pages`. For example, `/api/jobs?city=London&page=1&limit=6`.

## Listings

The schema lives in `src/Job.js`. The seed data is fictional. Apply Now opens a demo form with a local confirmation. The form does not send or save personal information. The schema retains `applyUrl` for future use with real listings. Share uses the device share menu where available, otherwise it copies the page link.

## Structure

- `public/` contains the directory and job details interface.
- `src/server.js` serves the interface and API routes.
- `src/db.js` connects to MongoDB.
- `src/seed.js` inserts sample listings.
