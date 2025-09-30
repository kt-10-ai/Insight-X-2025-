// SIMPLIFIED BACKEND SERVER CODE

// Load environment variables
require('dotenv').config();

// Import necessary packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Initialize the Express app
const app = express();
const PORT = process.env.PORT || 5001; // Using port 5001

// --- Middleware Setup ---
app.use(cors({
    origin: "https://ac-insight-x.vercel.app", 
    methods: ["GET", "POST"],
    credentials: true
}));
app.use(express.json());

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("MongoDB connected successfully!"))
    .catch(err => console.error("MongoDB connection error:", err));

// --- Database Schema and Model ---
const registrationSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    contactNumber: { type: String, required: true, unique: true },
    currentYear: { type: String, required: true },
    branch: { type: String, required: true },
    purpose: { type: String, required: false },
    registeredAt: { type: Date, default: Date.now },
});
const Registration = mongoose.model('Registration', registrationSchema);

// --- API Routes ---
app.get("/", (req, res) => {
    res.send("Insight-X Backend is running and ready!");
});

// This route now ONLY saves data to the database.
app.post('/api/register', async (req, res) => {
    console.log("POST /api/register endpoint hit");
    try {
        // Check for existing user first
        const { email, contactNumber } = req.body;
        const existingRegistration = await Registration.findOne({ $or: [{ email }, { contactNumber }] });
        if (existingRegistration) {
            return res.status(409).json({ message: "This email or contact number has already been registered." });
        }

        // Create and save new registration
        const newRegistration = new Registration(req.body);
        await newRegistration.save();
        
        console.log("Registration saved successfully to database:", newRegistration);
        res.status(201).json({ message: "Registration successful!" });

    } catch (error) {
        console.error("An error occurred during the registration process:", error);
        res.status(500).json({ message: "An unexpected server error occurred." });
    }
});

// --- Start the Server ---
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});