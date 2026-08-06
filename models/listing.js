const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./reviews.js");

const listingSchema = new Schema({
      title: {
       type: String,
       required: true,
      },
      description: {
       type: String,
      },
     image: {
  type: {
    filename: String,
    url: String
  },
  default: {
    filename: "",
    url: "https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
  }
},
      price: {
       type: Number,
       required : true,
      },
      location: {
       type: String,
      },
       country: {
       type: String,
      },

      reviews:[
        {
          type:Schema.Types.ObjectId,
          ref: "Review",
        }
      ],
      owner :{
        type:Schema.Types.ObjectId,
          ref: "User",
      },
      geometry:{
         type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    },
      } ,
    category: {
    type: String,
    enum: [
        "Trending",
        "Bed",
        "Iconic Cities",
        "Mountains",
        "Castles",
        "Amazing Pools",
        "Camping",
        "Farm",
        "Arctic",
        "Domes",
        "Boats"
    ],
    required: true
},
});

listingSchema.post("findOneAndDelete", async(listing)=>{
  if(listing){
     await Review.deleteMany({_id: {$in: listing.reviews}});
  }
});


const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;