// src/config/oauth.ts
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User from '../models/User';
import { config } from './env';
import { isUri } from 'valid-url';

// Check if we have valid OAuth credentials
const hasGoogleCredentials = !!(config.google.clientId && config.google.clientSecret);
const hasFacebookCredentials = !!(config.facebook.appId && config.facebook.appSecret);

console.log(`🔐 Trạng thái OAuth:
   - Google: ${hasGoogleCredentials ? '✅ Đã cấu hình' : '❌ Chưa cấu hình'}
   - Facebook: ${hasFacebookCredentials ? '✅ Đã cấu hình' : '❌ Chưa cấu hình'}`);

// Cấu hình Google OAuth
if (hasGoogleCredentials) {
  const googleCallbackUrl = process.env.CALLBACK_URL || `${config.apiUrl}/api/auth/google/callback`;
  if (typeof isUri !== 'function' || !isUri(googleCallbackUrl)) {
    console.error(`❌ URL gọi lại Google không hợp lệ: ${googleCallbackUrl}`);
    process.exit(1);
  }
  console.log(`✅ URL gọi lại Google: ${googleCallbackUrl}`);

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId!,
        clientSecret: config.google.clientSecret!,
        callbackURL: googleCallbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: 'google' 
          });

          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = 'google';
            await existingUser.save();
            return done(null, existingUser);
          }

          user = new User({
            oauthId: profile.id,
            oauthProvider: 'google',
            name: profile.displayName,
            email: profile.emails?.[0]?.value,
            avatar: profile.photos?.[0]?.value,
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          console.error('Lỗi Google OAuth:', error);
          return done(error, false);
        }
      }
    )
  );
}

// Cấu hình Facebook OAuth
if (hasFacebookCredentials) {
  const facebookCallbackUrl = process.env.FACEBOOK_CALLBACK_URL || `${config.apiUrl}/api/auth/facebook/callback`;
  if (typeof isUri !== 'function' || !isUri(facebookCallbackUrl)) {
    console.error(`❌ URL gọi lại Facebook không hợp lệ: ${facebookCallbackUrl}`);
    process.exit(1);
  }
  console.log(`✅ URL gọi lại Facebook: ${facebookCallbackUrl}`);

  passport.use(
    new FacebookStrategy(
      {
        clientID: config.facebook.appId,
        clientSecret: config.appSecret,
        callbackURL: facebookCallbackUrl,
        profileFields: ['id', 'displayName', 'photos', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ 
            oauthId: profile.id, 
            oauthProvider: 'facebook' 
          });

          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ 
            email: profile.emails?.[0]?.value 
          });

          if (existingUser) {
            existingUser.oauthId = profile.id;
            existingUser.oauthProvider = 'facebook';
            await existingUser.save();
            return done(null, existingUser);
          }

          user = new User({
            oauthId: profile.id,
            oauthProvider: 'facebook',
            name: profile.displayName,
            email: profile.emails?.[0]?.value,
            avatar: profile.photos?.[0]?.value,
          });

          await user.save();
          return done(null, user);
        }
        catch (error) {
          console.error('Lỗi Facebook OAuth:', error);
          return done(error, false);
        }
      }
    )
  );
};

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