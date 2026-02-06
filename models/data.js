require("dotenv").config({ path: "../.env" });
const mongoose = require('mongoose');
const express = require("express");
const app = express();
const { Schema } = mongoose;
const Question=require('./que.js');

const dbUrl = process.env.ATLASABURL 


async function main() {
  await mongoose.connect(dbUrl);
  console.log("✅ Mongo connected");

  await Question.deleteMany({});

  const questions = [
    { questionText: "Favourite colour?", options: ["Black", "Blue", "Red", "None"] },
    { questionText: "Favourite game?", options: ["Cricket", "Football", "BGMI", "Free Fire"] },
    { questionText: "Favourite activity?", options: ["Travel", "Sleep", "Coding", "Movies"] },
    { questionText: "Lucky number?", options: ["3", "7", "9", "10"] },
    { questionText: "Movie type?", options: ["Action", "Comedy", "Horror", "Romance"] },
    { questionText: "Favourite season?", options: ["Summer", "Winter", "Rainy", "Spring"] },
    { questionText: "Drink choice?", options: ["Chai", "Coffee", "Both", "None"] },
    { questionText: "Favourite subject?", options: ["Maths", "Science", "English", "Computer"] },
    { questionText: "Free time?", options: ["Gaming", "Sleeping", "Scrolling", "Study"] },
    { questionText: "Music type?", options: ["Pop", "Rock", "Sad", "Punjabi"] },
    { questionText: "Mood type?", options: ["Happy", "Calm", "Emotional", "Angry"] },
    { questionText: "Favourite pet?", options: ["Dog", "Cat", "Bird", "None"] },
    { questionText: "Travel type?", options: ["Mountains", "Beach", "City", "Home"] },
    { questionText: "Sleep time?", options: ["Early night", "Late night", "Anytime", "No sleep"] },
    { questionText: "Friend circle?", options: ["Small", "Medium", "Large", "Solo"] },
    { questionText: "Phone use?", options: ["Gaming", "Social media", "Study", "Movies"] }
  ];

  await Question.insertMany(questions);

  console.log("🎉 Questions seeded successfully");
  await mongoose.connection.close();
}

main().catch(err => {
  console.error("❌ Mongo connection failed", err);
});
