import mongoose  from "mongoose";

// 1- we need to  create a schema
// 2 - create model based of that schemas

 const noteSchemas  = new mongoose.Schema({
    title:{
        type: String,
        required: true,
    },
    content:{
        type: String,
        required: true,
    },
    isStarred:{
        type: Boolean,
        default: false,
    },
    starCount:{
        type: Number,
        default: 0,
        min: 0,
    },
 }, 
  {timestamps: true} // createAt , updateAt
);

const Note = mongoose.model("Note", noteSchemas)

export default Note