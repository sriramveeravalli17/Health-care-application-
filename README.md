# Healthcare Management System

A comprehensive healthcare management system built with Node.js and Express.js, featuring role-based authentication for doctors, patients, and administrators.

## Features

- **Multi-Role Authentication**: Separate login systems for doctors, patients, and admin users
- **Doctor Dashboard**: Manage appointments, view patient records, update medical information
- **Patient Portal**: Book appointments, view medical history, access prescriptions
- **Admin Panel**: Manage users, system settings, and overall healthcare facility operations
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Secure Authentication**: Password hashing and session management

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Templating**: EJS
- **Authentication**: Passport.js with bcrypt
- **Styling**: CSS3 with responsive design
- **Session Management**: Express-session with MongoDB store

## Project Structure

```
healthcare-management-system/
├── controllers/           # Business logic controllers
│   ├── doctor.js         # Doctor-related operations
│   ├── patient.js        # Patient-related operations
│   ├── admin.js          # Admin-related operations
│   └── auth.js           # Authentication logic
├── models/               # Database models
│   ├── Doctor.js         # Doctor schema
│   ├── Patient.js        # Patient schema
│   ├── Admin.js          # Admin schema
│   └── Appointment.js    # Appointment schema
├── routes/               # Route definitions
│   ├── doctor.js         # Doctor routes
│   ├── patient.js        # Patient routes
│   ├── admin.js          # Admin routes
│   └── auth.js           # Authentication routes
├── views/                # EJS templates
│   ├── layouts/          # Layout templates
│   ├── includes/         # Partial templates
│   ├── auth/             # Authentication pages
│   ├── doctor/           # Doctor dashboard pages
│   ├── patient/          # Patient portal pages
│   └── admin/            # Admin panel pages
├── public/               # Static assets
│   ├── css/              # Stylesheets
│   ├── js/               # Client-side JavaScript
│   └── images/           # Images and icons
├── middleware/           # Custom middleware
├── utils/                # Utility functions
├── config/               # Configuration files
├── app.js                # Main application file
└── .env                  # Environment variables
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. **Set up MongoDB:**
   
   **Option A: Install MongoDB locally (Recommended for development)**
   - Download and install MongoDB Community Server from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
   - Start the MongoDB service:
     ```bash
     # On Windows (as Administrator)
     net start MongoDB
     
     # Or start mongod directly
     mongod --dbpath "C:\data\db"
     ```
   
   **Option B: Use MongoDB Atlas (Cloud)**
   - Create a free account at [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create a cluster and get your connection string
   - Update the `MONGODB_URI` in your `.env` file with your Atlas connection string

4. Create a `.env` file with your environment variables:
   ```
   MONGODB_URI=mongodb://localhost:27017/healthcare
   SESSION_SECRET=your_session_secret_here
   PORT=3001
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open your browser and navigate to `http://localhost:3001`

## Usage

1. Navigate to `http://localhost:3001`
2. Choose your user type (Doctor, Patient, or Admin)
3. Register or login with your credentials
4. Access role-specific features and dashboards

**Note:** If you see a MongoDB connection error, make sure MongoDB is running on your system or update the `MONGODB_URI` in your `.env` file to point to your MongoDB instance.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.