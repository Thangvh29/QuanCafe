// src/config/oauth.ts
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User from '../models/User';
import { config } from './env';

// Log toàn bộ cấu hình OAuth để kiểm tra
console.log('🔍 Cấu hình OAuth:');
console.log(`   - Google Client ID: ${config.google.clientId || 'Không cấu hình'}`);
console.log(`   - Google Client Secret: ${config.google.clientSecret ? '****' : 'Không cấu hình'}`);
console.log(`   - Google Callback URL: ${config.google.callbackUrl || 'Không cấu hình'}`);
console.log(`   - Facebook App ID: ${config.facebook.appId || 'Không cấu hình'}`);
console.log(`   - Facebook App Secret: ${config.facebook.appSecret ? '****' : 'Không cấu hình'}`);
console.log(`   - Facebook Callback URL: ${config.facebook.callbackUrl || 'Không cấu hình'}`);

// Cấu hình Google OAuth
if (config.google.clientId && config.google.clientSecret && config.google.callbackUrl) {
  console.log(`✅ Google OAuth đã cấu hình với callback: ${config.google.callbackUrl}`);
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        console.log('🔍 Google OAuth Profile:', {
          id: profile.id,
          email: profile.emails?.[0]?.value,
          displayName: profile.displayName,
        });
        try {
          let user = await User.findOne({ oauthId: profile.id, oauthProvider: 'google' });
          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ email: profile.emails?.[0]?.value });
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
} else {
  console.log('❌ Google OAuth chưa được cấu hình đầy đủ');
}

// Cấu hình Facebook OAuth
if (config.facebook.appId && config.facebook.appSecret && config.facebook.callbackUrl) {
  console.log(`✅ Facebook OAuth đã cấu hình với callback: ${config.facebook.callbackUrl}`);
  passport.use(
    new FacebookStrategy(
      {
        clientID: config.facebook.appId,
        clientSecret: config.facebook.appSecret,
        callbackURL: config.facebook.callbackUrl,
        profileFields: ['id', 'displayName', 'photos', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        console.log('🔍 Facebook OAuth Profile:', {
          id: profile.id,
          email: profile.emails?.[0]?.value,
          displayName: profile.displayName,
        });
        try {
          let user = await User.findOne({ oauthId: profile.id, oauthProvider: 'facebook' });
          if (user) {
            return done(null, user);
          }

          const existingUser = await User.findOne({ email: profile.emails?.[0]?.value });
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
        } catch (error) {
          console.error('Lỗi Facebook OAuth:', error);
          return done(error, false);
        }
      }
    )
  );
} else {
  console.log('❌ Facebook OAuth chưa được cấu hình đầy đủ');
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

export default passport;