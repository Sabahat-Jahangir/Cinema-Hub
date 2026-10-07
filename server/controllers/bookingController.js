import { inngest } from "../inngest/index.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import stripe from "stripe";
import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

// Make sure the logged-in Clerk user exists in MongoDB
// (the Clerk -> Inngest user-sync webhook cannot reach localhost)
const ensureUser = async (userId) => {
  if (await User.exists({ _id: userId })) return;
  const u = await clerkClient.users.getUser(userId);
  await User.create({
    _id: u.id,
    name: `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || "User",
    email: u.emailAddresses[0]?.emailAddress,
    image: u.imageUrl,
  });
};

// Function to check availability of selected seats for a movie
const checkSeatsAvailability = async (showId, selectedSeats) => {
  try {
    const showData = await Show.findById(showId);
    if (!showData) return false;

    const occupiedSeats = showData.occupiedSeats;

    const isAnySeatTaken = selectedSeats.some((seat) => occupiedSeats[seat]);

    return !isAnySeatTaken;
  } catch (error) {
    console.log(error.message);
    return false;
  }
};

export const createBooking = async (req, res) => {
  try {
    const { userId } = req.auth();
    if (!userId) {
      return res.json({ success: false, message: "Please login to book." });
    }
    await ensureUser(userId);
    const { showId, selectedSeats } = req.body;
    // Website address for redirects ("" = same site, which works on Netlify)
    const origin = req.headers.origin || process.env.CLIENT_URL || "";

    // Check if the seat is available for the selected show
    const isAvailable = await checkSeatsAvailability(showId, selectedSeats);

    if (!isAvailable) {
      return res.json({
        success: false,
        message: "Selected Seats are not available.",
      });
    }

    // Get the show details
    const showData = await Show.findById(showId).populate("movie");

    // Create a new booking
    const booking = await Booking.create({
      user: userId,
      show: showId,
      amount: showData.showPrice * selectedSeats.length,
      bookedSeats: selectedSeats,
    });

    selectedSeats.map((seat) => {
      showData.occupiedSeats[seat] = userId;
    });

    showData.markModified("occupiedSeats");

    await showData.save();

    // ---------- DEMO PAYMENT MODE ----------
    // Used when PAYMENT_MODE=demo or no Stripe key is set (e.g. Stripe is not
    // available in your country). The booking is confirmed as paid instantly.
    const demoPayments =
      process.env.PAYMENT_MODE === "demo" || !process.env.STRIPE_SECRET_KEY;

    if (demoPayments) {
      booking.isPaid = true;
      booking.paymentLink = "";
      await booking.save();

      // Confirmation email (needs Inngest Dev Server + Brevo; skipped if not running)
      try {
        await inngest.send({
          name: "app/show.booked",
          data: { bookingId: booking._id.toString() },
        });
      } catch (err) {
        console.warn("Inngest not reachable - confirmation email skipped:", err.message);
      }

      return res.json({ success: true, url: `${origin}/loading/my-bookings` });
    }

    // Stripe Gateway Initialize
    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

    // Creating line items for Stripe
    const line_items = [
      {
        price_data: {
          currency: "pkr",
          product_data: {
            name: showData.movie.title,
          },
          unit_amount: Math.floor(booking.amount) * 100,
        },
        quantity: 1,
      },
    ];

    const session = await stripeInstance.checkout.sessions.create({
      success_url: `${origin}/loading/my-bookings`,
      cancel_url: `${origin}/my-bookings`,
      line_items: line_items,
      mode: "payment",
      metadata: {
        bookingId: booking._id.toString(),
      },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // Expires in 30 minutes
    });

    booking.paymentLink = session.url;
    await booking.save();

    // Run Inngest Scheduler Function to check payment status after 10 minutes
    try {
      await inngest.send({
        name: "app/checkpayment",
        data: { bookingId: booking._id.toString() },
      });
    } catch (err) {
      console.warn("Inngest not reachable - seat auto-release skipped:", err.message);
    }

    res.json({ success: true, url: session.url });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const getOccupiedSeats = async (req, res) => {
  try {
    const { showId } = req.params;
    const showData = await Show.findById(showId);

    const occupiedSeats = Object.keys(showData.occupiedSeats);

    res.json({ success: true, occupiedSeats });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
