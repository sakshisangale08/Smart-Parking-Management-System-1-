const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

/* =========================
   REGISTER
========================= */
app.post("/api/register", async (req, res) => {
    const { name, email, vehicle, password } = req.body;

    if (!name || !email || !vehicle || !password) {
        return res.status(400).json({ message: "All fields required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "INSERT INTO users (name, email, vehicle, password) VALUES (?, ?, ?, ?)";
        db.query(sql, [name, email, vehicle, hashedPassword], (err) => {
            if (err) {
                return res.status(500).json({ message: "User already exists or DB error" });
            }
            res.json({ message: "Registered successfully" });
        });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================
   LOGIN
========================= */
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).json({ message: "DB error" });

        if (results.length === 0) {
            return res.status(401).json({ message: "User not found" });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        res.json({
            message: "Login successful",
            user: {
                name: user.name,
                email: user.email,
                vehicle: user.vehicle
            }
        });
    });
});


/* =========================
   ADMIN REPORTS
========================= */
app.get("/api/admin/reports", (req, res) => {
    const sql = `
        SELECT COUNT(*) AS totalBookings
        FROM bookings
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Reports DB error:", err);
            return res.status(500).json({
                message: "Failed to fetch reports"
            });
        }

        const totalBookings = results[0].totalBookings;
        const totalRevenue = totalBookings * 100; // ₹100 per booking

        res.json({
            totalBookings,
            totalRevenue
        });
    });
});


/* =========================
   RECENT ACTIVITY
========================= */
app.get("/api/admin/recent-activity", (req, res) => {
    const sql = `
        SELECT 
            u.vehicle,
            b.slotId,
            b.bookingDate
        FROM bookings b
        JOIN users u ON b.email = u.email
        ORDER BY b.bookingDate DESC
        LIMIT 10
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Recent activity DB error:", err);
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        res.json(results);
    });
});
/* =========================
   ADMIN LOGIN
========================= */
app.post("/api/admin/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password required"
        });
    }

    const sql = "SELECT * FROM admin WHERE email = ?";

    db.query(sql, [email], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: "Admin not found"
            });
        }

        const admin = results[0];

        if (admin.password !== password) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        res.status(200).json({
            message: "Admin login successful",
            admin: {
                id: admin.id,
                email: admin.email
            }
        });
    });
});

/* =========================
   GET SLOTS
========================= */

app.post("/api/admin/slot/update", (req, res) => {
    const { slotId, isOccupied } = req.body;

    db.query(
        "UPDATE slots SET isOccupied = ? WHERE id = ?",
        [isOccupied, slotId],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Slot update failed"
                });
            }

            res.json({
                message: "Slot updated successfully"
            });
        }
    );
});

app.post("/api/admin/reset-slots", (req, res) => {
    db.query(
        "UPDATE slots SET isOccupied = FALSE",
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Reset failed"
                });
            }

            res.json({
                message: "All slots reset successfully"
            });
        }
    );
});

app.get("/api/slots", (req, res) => {
    db.query("SELECT * FROM slots", (err, results) => {
        if (err) return res.status(500).json({ message: "DB error" });
        res.json(results);
    });
});


/* =========================
   FETCH ALL USERS (ADMIN)
========================= */
app.get("/api/admin/users", (req, res) => {
    const sql = "SELECT id, name, email, vehicle FROM users";

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Fetch users error:", err);
            return res.status(500).json({
                message: "Failed to fetch users"
            });
        }

        res.json(results);
    });
});

/* =========================
   BOOK SLOT
========================= */
app.post("/api/book", (req, res) => {
    const { slotId, email } = req.body;

    db.query("INSERT INTO bookings (slotId, email) VALUES (?, ?)", 
    [slotId, email], (err) => {
        if (err) return res.status(500).json({ message: "Booking failed" });

        db.query("UPDATE slots SET isOccupied = TRUE WHERE id = ?", [slotId]);

        res.json({ message: "Slot booked successfully" });
    });
});

/* =========================
   MY BOOKINGS
========================= */
app.get("/api/bookings/:email", (req, res) => {
    const { email } = req.params;

    db.query("SELECT * FROM bookings WHERE email = ?", [email], (err, results) => {
        if (err) return res.status(500).json({ message: "DB error" });
        res.json(results);
    });
});

/* =========================
   PAYMENT (MOCK)
========================= */
app.post("/api/payment/status", (req, res) => {
    // always success (simulation)
    res.json({ success: true, message: "Payment verified" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});