<p align="center"><img src="web/public/icons/icon-512.svg" width="96" height="96" alt="WeTrack logo"></p>

# WeTrack

[![CI](https://github.com/nikhil-amin/wetrack-app/actions/workflows/ci.yml/badge.svg)](https://github.com/nikhil-amin/wetrack-app/actions/workflows/ci.yml)
[![Deploy](https://github.com/nikhil-amin/wetrack-app/actions/workflows/deploy.yml/badge.svg)](https://github.com/nikhil-amin/wetrack-app/actions/workflows/deploy.yml)

Shared expenses for two people in one household. Both partners add what they spend, and WeTrack shows this month's total, where the money went and who owes whom.

**Live site: [wetrack.nikhilamin.com](https://wetrack.nikhilamin.com)**

## Features
* **Households for two:** make a household and share its 6-character invite code; your partner joins with it. A household holds two people at most.
* **Expenses:** add, edit and delete expenses with amount (in rupees), category, note, date and who paid.
* **Categories:** a built-in set with icons, plus your household's own.
* **This month at a glance:** summary cards, a spending-by-category chart and a "who owes whom" card that splits the month 50/50.
* **Stays in sync:** each partner's changes show up on the other's screen within about 10 seconds.
* **Members and profiles:** pick a name and avatar; the owner can remove a member, and a member can leave.
* **Installable:** add it to your phone's home screen.

## Tech stack
| Layer | Technology |
| --- | --- |
| Web app | React 19, React Router 7, Vite 8, Tailwind CSS 3, Recharts |
| API | Node.js 22, Express 5, JSON Web Token sign-in, bcrypt password hashing |
| Database | MongoDB with Mongoose 9 (MongoDB Atlas free M0 in production) |
| Hosting | AWS Amplify Hosting (site), AWS Lambda and API Gateway (API), Systems Manager Parameter Store (secrets) |
| Infrastructure as code | AWS CDK in TypeScript |
| CI/CD | GitHub Actions, deploying to AWS with OIDC (no stored AWS keys) |

## Architecture
```
browser ──https──▶ AWS Amplify Hosting           React site
   │
   └─────https──▶ API Gateway HTTP API ──▶ AWS Lambda (Node.js 22)   Express API
                                              │   secrets from Parameter Store at cold start
                                              └──▶ MongoDB Atlas
```
The same Express app runs as a normal server locally and on Lambda through `serverless-http`.

## Security
* The API decides which household you belong to from its own records, never from the request, so nobody can read or change another household's data.
* Passwords are hashed with bcrypt, and sign-in, sign-up and invite-code attempts are rate limited.
* Request data can't be read as MongoDB query operators.
* `helmet` sets secure HTTP headers, and secrets live in `api/.env` locally or Parameter Store on AWS, never in the code.

## Run it on your computer
You need Node.js 22 and a MongoDB, for example `docker run -d -p 27017:27017 mongo:8`.

```bash
# The API, on http://localhost:3000
cd api
cp .env.example .env        # then put a long random JWT_SECRET in it
npm install
npm run dev

# The web app, in a second terminal, on http://localhost:5173
cd web
npm install
npm run dev
```

In development the web app sends `/api` requests to the API on port 3000 (see `web/vite.config.js`).

## Tests
```bash
cd api && npm test              # API tests, need the MongoDB above
cd web && npm test && npm run build
cd infra && npm test            # the AWS setup
bash deploy/test/run-tests.sh   # the deploy scripts, against a pretend AWS
```

## Deployment
The live site runs on AWS in Sydney (`ap-southeast-2`) and costs close to nothing at this size.
Every merge to `master` deploys by itself: once CI passes, the Deploy workflow signs in to AWS with
OIDC, updates the API with the CDK, builds the site with the API's address and uploads it to Amplify.

The first-time setup (MongoDB Atlas, the AWS project, `./setup.sh` and the DNS record) and the other
scripts (`status.sh`, `deploy.sh`, `access.sh`, `teardown.sh`) are explained step by step in
[deploy/README.md](deploy/README.md).

## Not done yet
* There's no "forgot password" yet, so a forgotten password can't be reset from the app.
* Accounts and expenses from the earlier Firebase version weren't moved over, so everyone signs up again.

## Folders
| Folder | What's in it |
| --- | --- |
| `web/` | The React app |
| `api/` | The Express API, with `src/lambda.js` as the AWS Lambda entry point |
| `infra/` | The AWS CDK setup |
| `deploy/` | The scripts that set up and deploy to AWS, and their guide |

## License
[MIT](LICENSE)
