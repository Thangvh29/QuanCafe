import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import { config } from "./env";
import { UserModel } from "../models/User";

passport.use(
  new GoogleStrategy(
    {
      clientID: config.googleClientId,
      clientSecret: config.googleClientSecret,
      callbackURL: "/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await UserModel.findOne({ oauthId: profile.id, oauthProvider: "google" });
        if (!user) {
          user = new UserModel({
            name: profile.displayName,
            email: profile.emails?.[0].value || "",
            oauthId: profile.id,
            oauthProvider: "google",
            role: "user",
          });
          await user.save();
        }
        done(null, user);
      } catch (error) {
        done(error as Error, undefined);
      }
    }
  )
);

passport.use(
  new FacebookStrategy(
    {
      clientID: config.facebookClientId,
      clientSecret: config.facebookClientSecret,
      callbackURL: "/api/auth/facebook/callback",
      profileFields: ["id", "displayName", "emails"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await UserModel.findOne({ oauthId: profile.id, oauthProvider: "facebook" });
        if (!user) {
          user = new UserModel({
            name: profile.displayName,
            email: profile.emails?.[0].value || "",
            oauthId: profile.id,
            oauthProvider: "facebook",
            role: "user",
          });
          await user.save();
        }
        done(null, user);
      } catch (error) {
        done(error as Error, undefined);
      }
    }
  )
);

passport.serializeUser((user: any, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await UserModel.findById(id);
    done(null, user || undefined);
  } catch (error) {
    done(error, undefined);
  }
});

export default passport;