const express = require("express");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

function readJSON(file) {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file));
}

function writeJSON(file, data) {
    fs.writeFileSync(
        file,
        JSON.stringify(data, null, 2)
    );
}

app.get("/", (req, res) => {
    res.sendFile(
        __dirname + "/public/index.html"
    );
});

/* ==========================
   REGISTER
========================== */

app.post("/api/register", (req, res) => {

    const { name, email, password } = req.body;

    let users = readJSON("./users.json");

    const exists = users.find(
        user => user.email === email
    );

    if (exists) {
        return res.json({
            success: false,
            message: "Email already exists"
        });
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        testsTaken: 0,
        highestScore: 0,
        totalScore: 0
    };

    users.push(newUser);

    writeJSON("./users.json", users);

    res.json({
        success: true,
        user: newUser
    });

});

/* ==========================
   LOGIN
========================== */

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    const users =
    readJSON("./users.json");

    const user =
    users.find(
        u =>
        u.email === email &&
        u.password === password
    );

    if (!user) {

        return res.json({
            success: false,
            message: "Invalid credentials"
        });

    }

    res.json({
        success: true,
        user
    });

});

/* ==========================
   PROFILE
========================== */

app.get("/api/user/:email", (req, res) => {

    const users =
    readJSON("./users.json");

    const user =
    users.find(
        u =>
        u.email === req.params.email
    );

    if (!user) {

        return res.json({
            success: false
        });

    }

    res.json({
        success: true,
        user
    });

});

/* ==========================
   RANDOM TEST APIs
========================== */

function randomQuestions(file) {

    let questions =
    readJSON(file);

    questions =
    questions.sort(
        () => Math.random() - 0.5
    );

    return questions.slice(0, 20);

}

app.get(
"/api/aptitude-test",
(req,res)=>{

res.json(
randomQuestions(
"./data/aptitude.json"
)
);

});

app.get(
"/api/reasoning-test",
(req,res)=>{

res.json(
randomQuestions(
"./data/reasoning.json"
)
);

});

app.get(
"/api/verbal-test",
(req,res)=>{

res.json(
randomQuestions(
"./data/verbal.json"
)
);

});

app.get(
"/api/coding-test",
(req,res)=>{

res.json(
randomQuestions(
"./data/coding.json"
)
);

});

/* ==========================
   SAVE SCORE
========================== */

app.post(
"/api/save-score",
(req,res)=>{

const {
email,
score
} = req.body;

let users =
readJSON("./users.json");

const index =
users.findIndex(
u =>
u.email === email
);

if(index === -1){

return res.json({
success:false
});

}

users[index].testsTaken =
(users[index].testsTaken || 0)
+ 1;

users[index].highestScore =
Math.max(
users[index].highestScore || 0,
score
);

users[index].totalScore =
(users[index].totalScore || 0)
+ score;

users[index].averageScore =
(
users[index].totalScore /
users[index].testsTaken
).toFixed(1);

writeJSON(
"./users.json",
users
);

res.json({
success:true
});

});

/* ==========================
   LEADERBOARD
========================== */

app.get(
"/api/leaderboard",
(req,res)=>{

let users =
readJSON(
"./users.json"
);

users.sort((a,b)=>{

if(
(b.highestScore||0)!==
(a.highestScore||0)
){
return (
(b.highestScore||0)-
(a.highestScore||0)
);
}

return (
(b.averageScore||0)-
(a.averageScore||0)
);

});

res.json(users);

});

/* ==========================
   INTERVIEW QUESTIONS
========================== */

app.get(
"/api/interview",
(req,res)=>{

res.json(
readJSON(
"./data/hr_interview.json"
)
);

});

app.listen(PORT, () => {

console.log(
`Server running on http://localhost:${PORT}`
);

});