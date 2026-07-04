const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema , reviewSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");

const validateListing = (req,res,next)=>{
  let {error} = listingSchema.validate(req.body);
 if(error){
  let errMsg = error.details.map((el)=> el.message).join(",");
  throw new ExpressError(400, errMsg);
 }else{
  next();
 }
}



//index route
router.get("/", wrapAsync(async (req,res)=>{
const allListing = await Listing.find({});
res.render("./listings/index.ejs",{allListing});
}));

//new route
router.get("/new",(req,res)=>{
  res.render("./listings/new.ejs");
})

//show route
router.get("/:id", wrapAsync(async (req,res)=>{
  let {id} = req.params;
   const listing= await Listing.findById(id).populate("reviews");
   if(!listing){
      req.flash("error","listing you requested does not exist");
      res.redirect("/listings");
   }
   res.render("./listings/show.ejs",{listing});
}));



//create route
router.post("/",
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
router.get("/:id/edit", wrapAsync(async(req,res)=>{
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
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  // remove image from request body if present
  delete req.body.listing.image;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect("/listings");
}));

//Delete route
router.delete("/:id", wrapAsync(async (req,res)=>{
   let {id} = req.params;
   const deletedListing = await Listing.findByIdAndDelete(id);
   console.log(deletedListing);
   req.flash("success","Listing deleted");
   res.redirect("/listings");
}));

module.exports = router;