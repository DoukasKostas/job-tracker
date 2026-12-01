# Job Tracker

A full-stack web app for keeping track of job applications and interviews during a job search. Built with Java Spring Boot, PostgreSQL and React.

I built it to replace the spreadsheet I was using while looking for work, and to practice designing a REST API and a React frontend end to end.

## What it does

- Keep a list of applications with company, position, salary range, link, notes and where you found the job (LinkedIn, referral, company site...)
- Every status change is saved, so each application has a history you can edit, including adding past states you forgot to log
- A `/stats` page with a Sankey chart that shows how your applications flow from source to interviews, rejections and no replies

![Applications page](docs/applications.png)

![Stats page](docs/stats.png)

## Running it

You need Java 21, Node.js and Docker (for the database).

**1. Database**

```
docker compose up -d
```

**2. Backend** (runs on http://localhost:8080)

```
cd backend
./mvnw spring-boot:run
```

The tables are created automatically on the first start, and the default statuses are added for you.

**3. Frontend** (runs on http://localhost:5173)

```
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The stats chart is at http://localhost:5173/stats.

## Notes

- The "No reply" count on the stats page is an application that is still on "Applied" after 30 days. You can change the number on the page.
- Swagger UI for the API is at http://localhost:8080/swagger-ui.html
