# BC Point Manager - Backend

This is the Node.js/Express backend for the BC Point Manager application.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (Local instance or Atlas URI)

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Create a `.env` file in the `backend-app` root directory:
    ```env
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/bc_point_db
    JWT_SECRET=your_super_secret_jwt_key
    ```

3.  **Run Locally**
    ```bash
    npm start
    ```
    The server will start on port 5000 (or the port specified in .env).

## default Credentials

On first run, the system seeds a default admin user:
- **Username:** `admin`
- **Password:** `admin`
