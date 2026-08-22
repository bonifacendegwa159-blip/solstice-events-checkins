const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());

const PORT = 3000;

function getAttendees() {
    const data = fs.readFileSync(
        "./data/attendees.json",
        "utf8"
    );

    return JSON.parse(data);
}

function saveAttendees(attendees) {
    fs.writeFileSync(
        "./data/attendees.json",
        JSON.stringify(attendees, null, 2)
    );
}

app.get("/", (req, res) => {
    res.send("Solstice Events is working!");
});

app.get("/attendees/:id", (req, res) => {

    const attendees = getAttendees();

    const attendee = attendees.find(
        person => person.id === req.params.id
    );

    if (!attendee) {
        return res.status(404).json({
            error: "Attendee not found"
        });
    }

    res.json(attendee);
});
app.post("/checkin", (req, res) => {

    const { attendeeId } = req.body;

    const attendees = getAttendees();

    const attendee = attendees.find(
        person => person.id === attendeeId
    );

    if (!attendee) {
        return res.status(404).json({
            error: "Attendee not found"
        });
    }

    if (
        attendee.status === "CHECKED_IN" ||
        attendee.status === "PRINTING"
    ) {
        return res.status(409).json({
            message: "Attendee already has an active or completed check-in"
        });
    }

    attendee.status = "PRINTING";

    saveAttendees(attendees);

    res.json({
        message: "Attendee accepted for check-in",
        attendee
    });
    
});

app.listen(PORT, () => {
    console.log(
        `Server running on http://localhost:${PORT}`
    );
});
