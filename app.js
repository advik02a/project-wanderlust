const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { error } = require("console");
const { listingSchema , reviewSchema } = require("./schema.js");
const Review = require("./models/reviews.js");
const { read } = require("fs");
const reviews = require("./models/reviews.js");

const listings = require("./routes/listing.js");



const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main().then((res)=>{
  console.log("connected to DB")
}).catch((err)=>{
  console.log(err);
})
async function main(){
    await mongoose.connect(MONGO_URL);
}

app.set("view engine" ,"ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true})); 
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


app.get("/",(req,res)=>{
  res.send("route is working");
})




const validateReviews = (req,res,next)=>{
  let {error} = reviewSchema.validate(req.body);
 if(error){
  let errMsg = error.details.map((el)=> el.message).join(",");
  throw new ExpressError(400, error)
 }else{
  next();
 }
}

app.use("/listings",listings);


//Review 
// Post Review Route

app.post("/listings/:id/reviews",validateReviews, wrapAsync( async(req,res)=>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
   
    res.redirect(`/listing/${listing._id}`);
}));

//Delete Review Route
app.delete("/listings/:id/reviews/:reviewId/", wrapAsync(async(req,res)=>{
let{id,reviewId} = req.params;
 await Listing.findByIdAndUpdate(id,{$pull:{reviews: reviewId}})
 await Review.findByIdAndDelete(reviewId);

 res.redirect(`/listing/${id}`)
 console.log("successfully deleted");
}))


// app.get("/testListing", async (req,res)=>{
//   // let sampleListing = new Listing({
//   //   title:"My New Villa",
//   //   description : "villa by beach",
//   //   price :2000,
//   //   location: "nawada, Bihar",
//   //   country: "India",
//   // });
//   // await sampleListing.save();
//   // console.log("sample is saved");
//   res.send("succesfull");
// })

app.use((req, res, next) => {
  next(new ExpressError(404, "page not found!"));
});

app.use((err, req, res, next) => {
  let { statusCode=500, message="something went wrong"} = err;
  res.status(statusCode).render("error.ejs",{err});
// res.status(statusCode).send(message);
});

app.listen(8080,()=>{
  console.log("app is listening on port 8080 ");
});

