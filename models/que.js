const mongoose = require('mongoose');
const { Schema } = mongoose;

const queSchema = new Schema({
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
});

module.exports = mongoose.model('question', queSchema);