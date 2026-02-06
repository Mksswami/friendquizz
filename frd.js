if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require('express');
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const path = require('path');
const mongoose = require('mongoose');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, "public")));
const ejsmate = require('ejs-mate');
const Question=require('./models/que.js');
const quiz=require('./models/ans.js');
const session = require('express-session');
const MongoStore = require("connect-mongo").default;
const cookieParser = require('cookie-parser'); 
const ExpressError=require('./models/eer.js');
const secret = process.env.SECRET 
const dbUrl = process.env.ATLASABURL 
const PORT = process.env.PORT||7000
app.set("trust proxy", 1);

app.use(cookieParser());
function asyncwrap (fn){
    return function(req,res,next){
        console.log("inside the wrap");
        fn(req,res,next).catch((err)=>next(err))
    }
}
let store;
try {
    store = MongoStore.create({
        mongoUrl: dbUrl,
        touchAfter: 24 * 60 * 60,
        crypto: { secret:secret }
    });

    store.on("error", function(e){
        console.log("SESSION STORE ERROR", e)
    });
} catch(err) {
    console.log("MongoStore setup failed:", err);
}

  const sessionConfig = {
    store:store,
    secret:secret,
    resave: false,
    saveUninitialized: false,
cookie:{
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7
}}


app.use(session(sessionConfig));
app.engine('ejs', ejsmate);
async function main() {
    await mongoose.connect(dbUrl);
    console.log("Mongo connected");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

main().catch(err => {
    console.error("Mongo connection failed", err);
});

app.get('/', (req, res) => {
    res.render("frnd/home.ejs");
});
app.get("/select", asyncwrap(async(req,res)=>{
    const questions =await Question.find()
    res.render("frnd/show.ejs",{questions})
}))
app.post("/create-quiz" ,asyncwrap(async(req,res)=>{
    const creatorName=req.body.creatorName;
    const selectedQuestions= req.body.selectedQuestions;
    console.log (selectedQuestions)
    const answer={};
    if(Array.isArray(selectedQuestions)){

        for (let qpid of selectedQuestions){
            answer[qpid]=req.body[`answer_${qpid}`]
        }
    }
     else if (typeof selectedQuestions === "string") {
      answer[selectedQuestions] = req.body[`answer_${selectedQuestions}`];;
    }
     const newQuiz = new quiz({
        creatorName,
        questions: Array.isArray(selectedQuestions) ? selectedQuestions : [selectedQuestions],
        currectAns:answer
    });

    await newQuiz.save();
    const quizLink = `/quiz/${newQuiz._id}/attempt`;
res.render("frnd/share.ejs", { quizLink });
;
})); 
app.get(`/quiz/:id/attempt`, asyncwrap(async(req,res)=>{
    const {id}= req.params;
    console.log(id);
    const foundquiz = await quiz.findById(id).populate("questions")
    if(!foundquiz){
        res.send("try later")
    }
    console.log(foundquiz)

res.render("frnd/text.ejs",{foundquiz, id:foundquiz._id})}))
app.post(`/quiz/:id/ans`,asyncwrap(async(req,res)=>{

    let {name}=req.body;
       const { id }=req.params;;
        
        
    
    const foundQuiz= await quiz.findById(id);
      const answer={}
      foundQuiz.questions.forEach(qid=>{
        const qidStr = qid.toString(); // ObjectId ko string me convert
        answer[qidStr] = req.body[`answer_${qidStr}`];
        
      })
      let score =0;

    for (let qid of foundQuiz.questions) {
        const qidStr = qid.toString();

        if (answer[qidStr] === foundQuiz.currectAns.get(qidStr)) {
            score += 1;
        }
    }
      foundQuiz.responses.push({
        friendName: name,
        answers: Object.values(answer),
        score
    });

   await foundQuiz.save();
   console.log("save");

  res.redirect(`/quiz/${id}/result?name=${name}&score=${score}`)}))
  app.get("/quiz/:id/result",  asyncwrap(async (req, res) => {
    const { id } = req.params;
    const { name, score } = req.query;

    const foundQuiz = await quiz.findById(id);

    res.render("frnd/result.ejs", {
        name,
        score,
        total: foundQuiz.questions.length,
        responses: foundQuiz.responses
    });
}));

   app.use((err,req,res,next)=>{
   let { status = 500, message = "ERROR" } = err;
res.status(status).send(message);
   })
     /* for (let qid of foundQuiz.questions) {
        if (answer[qid] === foundQuiz.currectAns[qid]) {
            score += 1; // +1 point for correct answer
        }
    }
 foundQuiz.responses.push({
        friendName: name,
        answers: Object.values(answer),
        score
    });

    await foundQuiz.save();
     res.send(`Thanks ${name}! You scored ${score} out of ${foundQuiz.questions.length}.`)*/