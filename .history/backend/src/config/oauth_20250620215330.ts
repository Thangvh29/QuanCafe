// src/config/oauth.ts
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import User from "../models/User";
import { config } from "./env";

// Check if we have valid OAuth credentials
const hasGoogleCredentials = !!(
  config.google.clientId && 
  config.google.clientSecret &&
  config.google.clientId !== 'your_google_client_id' &&
  config.google.clientSecret !== 'your_google_client_secret'
);

const hasFacebookCredentials = !!(
  config.facebook.appId && 
  config.facebook.appSecret &&
  config.facebook.appId !== 'your_facebook_app_id' &&
  config.facebook.appSecret !== 'your_facebook_app_secret'
);

console.log(`🔐 OAuth Status:
   - Google: ${hasGoogleCredentials ? '✅ Configured' : '❌ Not configured'}
   - Facebook: ${hasFacebookCredentials ? '✅ Configured' : '❌ Not configured'}`);

// Only configure strategies if we have real credentials
if (hasGoogleCredentials) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId!,
        clientSecret: config.google.clientSecret!,
        callbackURL: `${config.apiUrl}/api/auth/google/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: "google" 
          });

          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = "google";
            await existingUser.save();
            return done(null, existingUser);
          }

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
}

if (hasFacebookCredentials) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: config.facebook.appId!,
        clientSecret: config.facebook.appSecret!,
        callbackURL: `${config.apiUrl}/api/auth/facebook/callback`,
        profileFields: ["id", "displayName", "photos", "email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: "facebook" 
          });

          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = "facebook";
            await existingUser.save();
            return done(null, existingUser);
          }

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
}

// Serialize/Deserialize user
passport.serializeUser((user: any, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Export the credential status for use in routes
export { hasGoogleCredentials, hasFacebookCredentials };
export default passport;