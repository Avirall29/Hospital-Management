const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"root",
    database:"hospital"
});

db.connect(err=>{
    if(err){
        console.log(err);
        return;
    }
    console.log("MySQL Connected");
});

/* ================= COUNT ================= */
app.get("/countPatients",(req,res)=>{
    db.query("SELECT COUNT(*) AS total FROM patients",
    (err,result)=>{
        if(err) return res.json({total:0});
        res.json(result[0]);
    });
});

/* ================= ADD PATIENT ================= */
app.post("/addPatient",(req,res)=>{
    const {name,age,disease} = req.body;

    db.query(
        "INSERT INTO patients (name,age,disease) VALUES (?,?,?)",
        [name,age,disease],
        err=>{
            if(err) return res.send("DB Error");
            res.send("Patient Added");
        }
    );
});

/* ================= SEARCH ================= */
app.get("/search/:name",(req,res)=>{
    db.query(
        "SELECT * FROM patients WHERE name LIKE ?",
        [`%${req.params.name}%`],
        (err,result)=>{
            if(err) return res.json([]);
            res.json(result);
        }
    );
});

/* ================= DELETE ================= */
app.delete("/deletePatient/:id",(req,res)=>{
    db.query(
        "DELETE FROM patients WHERE id=?",
        [req.params.id],
        ()=>res.send("Deleted")
    );
});

/* ================= UPDATE ================= */
app.put("/updatePatient/:id",(req,res)=>{
    const {name,age,disease} = req.body;

    db.query(
        "UPDATE patients SET name=?,age=?,disease=? WHERE id=?",
        [name,age,disease,req.params.id],
        ()=>res.send("Updated")
    );
});

/* ================= ADD DOCTOR ================= */
app.post("/addDoctor",(req,res)=>{
    const {name,specialization,experience} = req.body;

    db.query(
        "INSERT INTO doctors (name,specialization,experience) VALUES (?,?,?)",
        [name,specialization,experience],
        ()=>res.send("Doctor Added")
    );
});

/* ================= ADD APPOINTMENT ================= */
app.post("/addAppointment",(req,res)=>{
    const {patient_name,doctor_name,date} = req.body;

    const today = new Date().toISOString().split("T")[0];

    if(date < today){
        return res.send("Past dates not allowed");
    }

    db.query(
        "INSERT INTO appointments (patient_name,doctor_name,date) VALUES (?,?,?)",
        [patient_name,doctor_name,date],
        ()=>res.send("Appointment Booked")
    );
});

app.listen(5000,()=>console.log("Server running on port 5000"));
