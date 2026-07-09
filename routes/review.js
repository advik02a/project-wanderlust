const express = require("express");
const router = express.Router({ mergeParams: true });
const { listingSchema , reviewSchema } = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/reviews.js");
const Listing = require("../models/listing.js");
const {validateReviews, isLoggedIn, isReviewAuthor}= require("../middleware.js");




//Review 
// Post Review Route

router.post("/",validateReviews,isLoggedIn, wrapAsync( async(req,res)=>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    console.log(newReview);
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success","New Review Created");
   
    res.redirect(`/listings/${listing._id}`);
}));

//Delete Review Route
router.delete("/:reviewId/",isLoggedIn,isReviewAuthor, wrapAsync(async(req,res)=>{
let{id,reviewId} = req.params;
 await Listing.findByIdAndUpdate(id,{$pull:{reviews: reviewId}})
 await Review.findByIdAndDelete(reviewId);
req.flash("success"," Review deleted");
 res.redirect(`/listings/${id}`)
 console.log("successfully deleted");
}));


module.exports = router;