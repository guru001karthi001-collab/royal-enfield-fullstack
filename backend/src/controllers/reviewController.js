import Review from "../models/Review.js";
import Bike from "../models/Bike.js";
export async function getReviews(req, res, next) {
  try {
    res.json(
      await Review.find({ bike: req.params.bikeId })
        .populate("user", "name")
        .sort({ createdAt: -1 }),
    );
  } catch (error) {
    next(error);
  }
}
export async function addReview(req, res, next) {
  try {
    const { rating, comment } = req.body;
    if (!(await Bike.exists({ _id: req.params.bikeId })))
      return res.status(404).json({ message: "Motorcycle not found" });
    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5 ||
      !comment?.trim()
    )
      return res
        .status(400)
        .json({ message: "Give a rating from 1 to 5 and write a comment" });
    const review = await Review.findOneAndUpdate(
      { user: req.user._id, bike: req.params.bikeId },
      { rating: Number(rating), comment: comment.trim() },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).populate("user", "name");
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
}
