# Foundation Final Semester Project Repository

A website that collects student projects so the same topic is not done twice. Students search for an idea, reserve a free topic and submit their work. Lecturers post project tasks and grade submissions. An admin creates every account and course, so nobody can register from outside.

- **Front end:** plain HTML, CSS and JavaScript, without frameworks
- **Back end:** Node.js with Express
- **Database:** PostgreSQL, managed with pgAdmin

## Group members

Yusuf's group, Albukhary International University

| Name | Student ID | Task |
| --- | --- | --- |
| Shamsidinov Najmiddin | AIU25101145 | UX/UI design |
| Hikmatov Abdukholik | AIU25101144 | Front end: home page and admin pages |
| Sirojiddinov Yusuf | AIU25101154 | Back end and database |
| Nematov Shohzodjon | AIU25101142 | Front end: student and lecturer pages |

## Links

- Live website: add the link after deployment
- FCC134 documentation: [docs/fcc134-database.pdf](docs/fcc134-database.pdf)
- FCC135 documentation: [docs/fcc135-web.pdf](docs/fcc135-web.pdf)
- Code guide in Uzbek: [docs/kod-qollanma.md](docs/kod-qollanma.md)

## Run the website

You need [Node.js](https://nodejs.org) 22 or newer and [PostgreSQL](https://www.postgresql.org/download/) 14 or newer. The Windows installer of PostgreSQL includes pgAdmin.

1. Copy `.env.example`, name the copy `.env` and write your PostgreSQL user and password in it.
2. Install the packages:

```bash
npm install
```

3. Create the database with sample records:

```bash
npm run setup
```

4. Start the website and open `http://localhost:3000`:

```bash
npm start
```

## See the data in pgAdmin

1. Open pgAdmin, right-click Servers and choose Register, then Server.
2. General tab: any name. Connection tab: host `localhost`, port `5432`, and the user and password from `.env`.
3. Open Databases, `foundation_project_repository`, Schemas, public, Tables.
4. Right-click a table and choose View/Edit Data, then All Rows.

Right-click the database and choose ERD For Database to see the relationships.

## Login details for testing

| Role | ID | Password |
| --- | --- | --- |
| Admin | `admin` | `1234` |
| Student | `S001` to `S010` | `1234` |
| Lecturer | `L001` to `L005` | `1234` |

## Folders

| Path | Contents |
| --- | --- |
| `server.js` | Starts the website and connects all parts |
| `config.js`, `.env` | Settings and private values |
| `db.js` | Connection to PostgreSQL |
| `routes/` | One file per area: `public`, `student`, `lecturer`, `admin`, `notifications` |
| `lib/` | Shared functions: passwords, topic check, uploads, notifications |
| `database/` | `schema.sql` (tables), `sample-data.sql`, `setup.js` |
| `public/` | HTML, CSS and JavaScript of every page |
| `uploads/` | Submitted files, closed to direct access |
| `docs/` | Documentation and screenshots |

## Before putting it online

- The hosting service must support Node.js and PostgreSQL, and must keep uploaded files after a restart.
- In `.env` set `SESSION_SECRET` to a long random text, `HTTPS=true` and `APPROVE_FORGOTTEN_PASSWORDS=true`.
- Log in as admin and change the admin password.
