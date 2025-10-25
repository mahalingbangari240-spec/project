<div align="center">
  
  ![GitHub repo size](https://img.shields.io/github/repo-size/codewithsadee/homeverse)
  ![GitHub stars](https://img.shields.io/github/stars/codewithsadee/homeverse?style=social)
  ![GitHub forks](https://img.shields.io/github/forks/codewithsadee/homeverse?style=social)
[![Twitter Follow](https://img.shields.io/twitter/follow/codewithsadee_?style=social)](https://twitter.com/intent/follow?screen_name=codewithsadee_)
  [![YouTube Video Views](https://img.shields.io/youtube/views/6HZ4nZmU_pE?style=social)](https://youtu.be/6HZ4nZmU_pE)

  <br />
  <br />
  
  <img src="./readme-images/project-logo.png" />

  <h2 align="center">Homeverse - Real estate website</h2>

  Homeverse is fully responsive Real estate website, <br />Responsive for all devices, built using HTML, CSS, and JavaScript.

  <a href="https://codewithsadee.github.io/homeverse/"><strong>➥ Live Demo</strong></a>

</div>

<br />

### Demo Screeshots

![homeverse Desktop Demo](./readme-images/desktop.png "Desktop Demo")
![homeverse Mobile Demo](./readme-images/mobile.png "Mobile Demo")

### Prerequisites

Before you begin, ensure you have met the following requirements:

* [Git](https://git-scm.com/downloads "Download Git") must be installed on your operating system.

### Run Locally

To run **Homeverse** locally, run this command on your git bash:

Linux and macOS:

```bash
sudo git clone https://github.com/codewithsadee/homeverse.git
```

Windows:

```bash
git clone https://github.com/codewithsadee/homeverse.git
```

### Contact

If you want to contact with me you can reach me at [Twitter](https://www.twitter.com/codewithsadee).

### License

This project is **free to use** and does not contains any license.

## Backend (local)

A minimal Node.js backend is included to accept enquiries and serve the static frontend.

Prerequisites: Node.js (14+) and npm installed.

Run locally (Windows PowerShell):

```powershell
cd <path-to-this-repo>
npm install
npm start
```

The server will start on http://localhost:3000 and expose:

- GET /api/properties — returns a small JSON array of featured properties
- POST /api/enquiry — accepts JSON { name, email, message, propertyId? } and saves to `data/enquiries.json`

Note: `npm install` will install Express and CORS. Use `npm run dev` to run with `nodemon` if installed.

## MySQL integration

This project can use a local MySQL database to persist users, enquiries and properties. The server will attempt to connect to MySQL using these environment variables (defaults shown):

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=homeverse_db
```

If a MySQL server is available, the backend will create the database and tables automatically and seed the sample properties. If MySQL is not available, the server will fall back to file-based JSON storage in the `data/` folder.

To run with MySQL:

1. Ensure MySQL is installed and running locally.
2. Create a user or use `root` and set `DB_PASSWORD` appropriately.
3. Start the server with environment variables set (PowerShell example):

```powershell
cd "C:\Users\Chinmayi\OneDrive\Desktop\homeverse-master"
$env:DB_PASSWORD = 'your_password'
npm start
```

Check the server logs to see which port the server bound to (it will try 3000, 3001, ...).
