// src/config/oauth.ts
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import User from "../models/User";
import { config } from "./env";

// Only configure Google OAuth if credentials are provided
if (config.google.clientId && config.google.clientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: "/api/auth/google/callback",
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists with this Google ID
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: "google" 
          });

          if (user) {
            return done(null, user);
          }

          // Check if user exists with this email
          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            // Link Google account to existing user
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = "google";
            await existingUser.save();
            return done(null, existingUser);
          }

          // Create new user
          user = new User({
            oauthId: profile.id,
            oauthProvider: "google",
            name: profile.displayName,
            email: profile.emails?.[0]?.value,
            avatar: profile.photos?.[0]?.value,
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          console.error("Google OAuth error:", error);
          return done(error, false);
        }
      }
    )
  );
} else {
  console.log("ℹ️  Google OAuth not configured (missing credentials)");
}

// Only configure Facebook OAuth if credentials are provided
if (config.facebook.appId && config.facebook.appSecret) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: config.facebook.appId,
        clientSecret: config.facebook.appSecret,
        callbackURL: "/api/auth/facebook/callback",
        profileFields: ["id", "displayName", "photos", "email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists with this Facebook ID
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: "facebook" 
          });

          if (user) {
            return done(null, user);
          }

          // Check if user exists with this email
          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            // Link Facebook account to existing user
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = "facebook";
            await existingUser.save();
            return done(null, existingUser);
          }

          // Create new user
          user = new User({
            oauthId: profile.id,
            oauthProvider: "facebook",
            name: profile.displayName,
            email: profile.emails?.[0]?.value,
            avatar: profile.photos?.[0]?.value,
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          console.error("Facebook OAuth error:", error);
          return done(error, false);
        }
      }
    )
  );
} else {
  console.log("ℹ️  Facebook OAuth not configured (missing credentials)");
}

// Serialize user
passport.serializeUser((user: any, done) => {
  done(null, user._id);
});

// Deserialize user
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;