# Smart Apply: resume autofill for job applications

Unofficial prototype built for a Full Stack Developer Intern assessment. Not affiliated with the live Cynbit site.

**Live demo:** _add your Render URL here_

## Run locally
Needs Node 22 or newer.

    npm install
    npm test
    npm run build
    npm start          # http://localhost:5000

To use MongoDB, set `MONGODB_URI` in the environment. Without it, submissions stay in memory.
Try it with `samples/sample-resume.pdf` (fictional data).

## Deploy on Render
1. Create a free MongoDB Atlas cluster, a database user, and allow access from `0.0.0.0/0` (demo only).
2. Render: New, Web Service, pick this repo.
3. Build command `npm install && npm run build`, start command `npm start`.
4. Environment variables: `MONGODB_URI`, `NODE_VERSION=22`.
