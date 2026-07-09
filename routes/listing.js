const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn}= require("../middleware.js");
const {isOwner,validateListing} = require("../middleware.js");





//index route
router.get("/", wrapAsync(async (req,res)=>{
const allListing = await Listing.find({});
res.render("./listings/index.ejs",{allListing});
}));

//new route
router.get("/new", isLoggedIn ,(req,res)=>{
  res.render("./listings/new.ejs");
})


//show route
router.get("/:id", wrapAsync(async (req,res)=>{
  let {id} = req.params;
   const listing= await Listing.findById(id)
   .populate({path: "reviews",
    populate:{
    path:"author",
   },
  }).populate("owner");
   if(!listing){
      req.flash("error","listing you requested does not exist");
      res.redirect("/listings");
   }
   res.render("./listings/show.ejs",{listing});
}));



//create route
router.post("/",
  isLoggedIn ,
   validateListing,
   wrapAsync(async(req, res,next) => {

//  let result = listingSchema.validate(req.body);
//  if(result.error){
//   throw new ExpressError(400, result.error)
//  }
 if (!req.body.listing.image.url) {
    req.body.listing.image.url =
      "https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=800";
  }
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  await newListing.save();
  req.flash("success","New Listing Created");

  res.redirect("/listings");
}));
// app.post("/listings", async (req,res)=>{
  
// const newListing = new Listing(req.body.listing);
//   await newListing.save();
//   res.redirect("/listings");
  
  
// })

//Edit route
router.get("/:id/edit",isLoggedIn, isOwner, wrapAsync(async(req,res)=>{
  let {id} = req.params;
  const listing= await Listing.findById(id);
  if(!listing){
      req.flash("error","listing you requested does not exist");
      res.redirect("/listings");
   }
  res.render("./listings/edit.ejs",{listing});
}));

//Update route
router.put("/:id", 
  isLoggedIn ,
  isOwner,
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  // remove image from request body if present
  
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

 

//Delete route
router.delete("/:id",isLoggedIn,isOwner , wrapAsync(async (req,res)=>{
   let {id} = req.params;
   const deletedListing = await Listing.findByIdAndDelete(id);
   console.log(deletedListing);
   req.flash("success","Listing deleted");
   res.redirect("/listings");
}));

module.exports = router;