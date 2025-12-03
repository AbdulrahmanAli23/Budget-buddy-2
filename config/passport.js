const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Serialize user for the session
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user from the session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

// Google OAuth Strategy
passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: '/auth/google/callback',
            scope: ['profile', 'email']
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                // Check if user already exists
                let user = await User.findOne({ googleId: profile.id });

                if (user) {
                    // User exists, return user
                    return done(null, user);
                }

                // Check if user exists with same email but different login method
                user = await User.findOne({ email: profile.emails[0].value });

                if (user) {
                    // User exists with email but no Google ID, link accounts
                    user.googleId = profile.id;
                    user.profilePicture = profile.photos[0]?.value || null;
                    user.isVerified = true; // Google users are automatically verified
                    await user.save();
                    return done(null, user);
                }

                // Create new user
                user = new User({
                    googleId: profile.id,
                    firstName: profile.name.givenName,
                    lastName: profile.name.familyName,
                    email: profile.emails[0].value,
                    profilePicture: profile.photos[0]?.value || null,
                    isVerified: true, // Google users are automatically verified
                    visaNumber: 'Not provided' // Default for Google users
                });

                await user.save();
                return done(null, user);
            } catch (error) {
                console.error('Google OAuth error:', error);
                return done(error, null);
            }
        }
    )
);

module.exports = passport; 