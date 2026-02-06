const mongoose = require('mongoose');
const question=require('./que');
const user=require('./user');
const { Schema } = mongoose;
const quizSchema = new Schema({
    creatorName: { type: String, required: true },
    questions: [
        { type: Schema.Types.ObjectId, ref: 'question', required: true }],
    currectAns:{
        type:Map,
        of:String,
    },
    responses: [{
        friendName:{ type:String, required: true },
        answers:[{ type: String, required: true }], 
        score:{ type:Number,default:0}
    }],
createdAt: {
    type: Date,
    default: Date.now,
    expires: 1800
  }
    
    
});
module.exports = mongoose.model('quiz', quizSchema);